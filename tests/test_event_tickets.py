import contextlib
import importlib.util
import io
import os
from pathlib import Path
import tempfile
import time
import unittest
from unittest.mock import patch

import openpyxl


ROOT = Path(__file__).resolve().parents[1]
PNG_SIGNATURE = b'\x89PNG\r\n\x1a\n'
DOOR_USER = {'id': 7, 'username': 'door1', 'role': 'member', 'allowed_pages': ['dashboard'], 'can_delete': False}


class EventTicketTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.previous_cwd = os.getcwd()
        os.chdir(self.directory.name)
        environment = {
            'TURSO_DATABASE_URL': '', 'TURSO_AUTH_TOKEN': '', 'DB_FILE': 'asm.db',
            'PUBLIC_SITE_URL': 'https://site.example', 'TURNSTILE_BYPASS': 'true',
        }
        self.env_patch = patch.dict(os.environ, environment)
        self.env_patch.start()
        with contextlib.redirect_stdout(io.StringIO()):
            spec = importlib.util.spec_from_file_location('ticket_test_server', ROOT / 'asm-admin' / 'server.py')
            self.server = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(self.server)
        self.server.app.config['TESTING'] = True
        self.server.limiter.enabled = False
        self.client = self.server.app.test_client()
        self.emails = []
        self.email_patch = patch.object(self.server, 'send_email_async', side_effect=lambda *a, **k: self.emails.append((a, k)))
        self.email_patch.start()
        self.server.db.execute("INSERT INTO events (title, date, time, location) VALUES ('Networking', 'Fri 20 Dec', '18:00', 'Aula 1')")
        self.server.db.execute("INSERT INTO events (title, date, time, location) VALUES ('Iftar', 'Sat 21 Dec', '19:00', 'Aula 2')")
        self.event_id = self.server.db.query_one("SELECT id FROM events WHERE title = 'Networking'")['id']
        self.other_event_id = self.server.db.query_one("SELECT id FROM events WHERE title = 'Iftar'")['id']

    def tearDown(self):
        self.email_patch.stop()
        self.env_patch.stop()
        os.chdir(self.previous_cwd)
        self.directory.cleanup()

    def register(self, **overrides):
        payload = {
            'event_id': self.event_id, 'event_title': 'Networking', 'full_name': 'Fatima Zahra',
            'email': 'fatima@example.com', 'phone': '+39 340 1234567', 'is_member': 1,
            'price_applied': 'Free', 'payment_method': 'Free',
        }
        payload.update(overrides)
        return self.client.post('/api/event-applications', json=payload)

    def as_door_staff(self):
        return patch.object(self.server, 'get_user_data', return_value=DOOR_USER)

    def confirmation_emails(self):
        return [call for call in self.emails if call[1].get('to_emails')]

    def test_registration_returns_token_and_emails_qr_attachment(self):
        response = self.register()
        self.assertEqual(response.status_code, 200, response.json)
        token = response.json['ticket_token']
        self.assertRegex(token, r'^[A-Za-z0-9_-]{24}$')
        self.assertEqual(response.json['ticket_url'], f'https://site.example/ticket?t={token}')

        sent = self.confirmation_emails()
        self.assertEqual(len(sent), 1)
        kwargs = sent[0][1]
        self.assertEqual(kwargs['to_emails'], ['fatima@example.com'])
        attachment = kwargs['attachments'][0]
        self.assertEqual(attachment['filename'], 'asm-ticket-qr.png')
        self.assertTrue(attachment['content'].startswith(PNG_SIGNATURE))
        html_body = sent[0][0][1]
        self.assertIn(f'https://site.example/ticket?t={token}', html_body)
        self.assertIn(token, html_body)

    def test_public_ticket_exposes_only_first_name_and_event_details(self):
        token = self.register().json['ticket_token']
        ticket = self.client.get(f'/api/tickets/{token}').json['ticket']
        self.assertEqual(ticket['first_name'], 'Fatima')
        self.assertEqual(ticket['event_title'], 'Networking')
        self.assertEqual(ticket['event_location'], 'Aula 1')
        self.assertEqual(ticket['payment_status'], 'FREE')
        self.assertFalse(ticket['checked_in'])
        serialized = str(ticket)
        for secret in ('fatima@example.com', '340', 'Zahra'):
            self.assertNotIn(secret, serialized)

        qr = self.client.get(f'/api/tickets/{token}/qr.png')
        self.assertEqual(qr.status_code, 200)
        self.assertEqual(qr.mimetype, 'image/png')
        self.assertTrue(qr.data.startswith(PNG_SIGNATURE))

        self.assertEqual(self.client.get('/api/tickets/' + 'x' * 24).status_code, 404)
        self.assertEqual(self.client.get('/api/tickets/short').status_code, 404)
        self.assertEqual(self.client.get('/api/tickets/' + 'x' * 24 + '/qr.png').status_code, 404)

    def test_duplicate_registration_resends_ticket_without_leaking_it(self):
        first = self.register()
        token = first.json['ticket_token']
        self.emails.clear()

        repeat = self.register(email='  FATIMA@example.com ')
        self.assertEqual(repeat.status_code, 200)
        self.assertTrue(repeat.json['already_registered'])
        self.assertTrue(repeat.json['email_sent'])
        self.assertNotIn('ticket_token', repeat.json)
        self.assertNotIn(token, str(repeat.json))
        resent = self.confirmation_emails()
        self.assertEqual(len(resent), 1)
        self.assertIn(token, resent[0][0][1])
        self.assertIn('already registered', resent[0][0][1])
        count = self.server.db.query_one("SELECT COUNT(*) AS n FROM event_applications")['n']
        self.assertEqual(count, 1)

        # A rapid third attempt is throttled so the attendee's inbox cannot be spammed.
        self.emails.clear()
        third = self.register()
        self.assertTrue(third.json['already_registered'])
        self.assertFalse(third.json['email_sent'])
        self.assertEqual(self.confirmation_emails(), [])

        # The same email can still register for a different event.
        other = self.register(event_id=self.other_event_id, event_title='Iftar')
        self.assertNotIn('already_registered', other.json)
        self.assertIn('ticket_token', other.json)

    def test_cancelled_registration_does_not_block_a_new_one(self):
        self.register()
        self.server.db.execute("UPDATE event_applications SET status = 'cancelled'")
        again = self.register()
        self.assertNotIn('already_registered', again.json)
        self.assertIn('ticket_token', again.json)

    def test_scan_checks_in_once_then_reports_already_checked_in(self):
        token = self.register(price_applied='EUR 10', payment_method='EUR 10', is_member=0).json['ticket_token']

        self.assertEqual(self.client.post('/api/checkin/scan', json={'token': token}).status_code, 401)
        with self.as_door_staff():
            first = self.client.post('/api/checkin/scan', json={'token': token, 'event_id': self.event_id}).json
            self.assertEqual(first['result'], 'ok')
            self.assertEqual(first['attendee']['full_name'], 'Fatima Zahra')
            self.assertEqual(first['attendee']['payment_status'], 'PAYMENT PENDING')
            self.assertEqual(first['attendee']['ticket_type'], 'Guest')
            self.assertEqual(first['attendee']['checked_in_by'], 'door1')
            self.assertNotIn('ticket_token', first['attendee'])

            second = self.client.post('/api/checkin/scan', json={'token': token}).json
            self.assertEqual(second['result'], 'already')
            self.assertEqual(second['attendee']['checked_in_at'], first['attendee']['checked_in_at'])

            app_id = first['attendee']['id']
            self.server.db.execute("UPDATE event_applications SET paid = 1 WHERE id = ?", [app_id])
            self.assertEqual(self.client.post('/api/checkin/scan', json={'application_id': app_id}).json['result'], 'already')
            undone = self.client.post('/api/checkin/undo', json={'application_id': app_id}).json
            self.assertFalse(undone['attendee']['checked_in'])
            again = self.client.post('/api/checkin/scan', json={'token': f'https://site.example/ticket?t={token}'}).json
            self.assertEqual(again['result'], 'ok')
            self.assertEqual(again['attendee']['payment_status'], 'PAID')

    def test_scan_rejects_unknown_wrong_event_and_cancelled_tickets(self):
        token = self.register().json['ticket_token']
        with self.as_door_staff():
            invalid = self.client.post('/api/checkin/scan', json={'token': 'A' * 24})
            self.assertEqual(invalid.status_code, 404)
            self.assertEqual(invalid.json['result'], 'invalid')
            self.assertEqual(self.client.post('/api/checkin/scan', json={'token': 'not a ticket!'}).json['result'], 'invalid')

            wrong = self.client.post('/api/checkin/scan', json={'token': token, 'event_id': self.other_event_id}).json
            self.assertEqual(wrong['result'], 'wrong_event')
            self.assertFalse(wrong['attendee']['checked_in'])

            self.server.db.execute("UPDATE event_applications SET status = 'cancelled'")
            cancelled = self.client.post('/api/checkin/scan', json={'token': token}).json
            self.assertEqual(cancelled['result'], 'cancelled')
            self.assertFalse(cancelled['attendee']['checked_in'])

    def test_manual_search_and_live_counter(self):
        self.register(full_name='Aisha_Khan', email='aisha@example.com')
        self.register(full_name='Omar Ali', email='omar@example.com')
        self.register(full_name='Omar Ali', email='omar@example.com', event_id=self.other_event_id, event_title='Iftar')
        with self.as_door_staff():
            self.assertEqual(self.client.get('/api/checkin/search?q=a').json['results'], [])
            names = [r['full_name'] for r in self.client.get(f'/api/checkin/search?q=omar&event_id={self.event_id}').json['results']]
            self.assertEqual(names, ['Omar Ali'])
            # Underscore and percent are literal characters, not SQL wildcards.
            self.assertEqual(len(self.client.get('/api/checkin/search?q=aisha_k').json['results']), 1)
            self.assertEqual(self.client.get('/api/checkin/search?q=%25%25').json['results'], [])

            omar = self.client.get(f'/api/checkin/search?q=omar&event_id={self.event_id}').json['results'][0]
            self.client.post('/api/checkin/scan', json={'application_id': omar['id']})
            stats = self.client.get(f'/api/checkin/stats?event_id={self.event_id}').json
            self.assertEqual((stats['total'], stats['checked_in']), (2, 1))
            self.assertEqual(self.client.get('/api/checkin/stats').json['total'], 3)
        self.assertEqual(self.client.get('/api/checkin/stats').status_code, 401)

    def test_manual_check_in_works_for_registrations_without_a_ticket(self):
        self.register()
        self.server.db.execute("UPDATE event_applications SET ticket_token = NULL")
        with self.as_door_staff():
            app_id = self.client.get('/api/checkin/search?q=fatima').json['results'][0]['id']
            self.assertEqual(self.client.post('/api/checkin/scan', json={'application_id': app_id}).json['result'], 'ok')

    def test_admin_list_hides_tokens_and_export_has_check_in_columns(self):
        token = self.register().json['ticket_token']
        with self.as_door_staff():
            self.client.post('/api/checkin/scan', json={'token': token})
        with patch.object(self.server, 'get_user_role', return_value='admin'):
            listing = self.client.get('/api/event-applications')
            self.assertNotIn(token, listing.get_data(as_text=True))
            application = listing.json['applications'][0]
            self.assertTrue(application['has_ticket'])
            self.assertTrue(application['checked_in'])

            export = self.client.get('/api/event-applications/export')
            self.assertEqual(export.status_code, 200)
            sheet = openpyxl.load_workbook(io.BytesIO(export.data)).active
            headers = [cell.value for cell in sheet[1]]
            self.assertEqual(headers[-2:], ['Checked In', 'Checked In At (UTC)'])
            self.assertEqual(sheet[2][len(headers) - 2].value, 'Yes')
            self.assertTrue(sheet[2][len(headers) - 1].value)

    def test_full_capacity_puts_next_registrant_on_waitlist_and_promotion_sends_qr(self):
        self.server.db.execute("UPDATE events SET max_capacity = 1 WHERE id = ?", [self.event_id])

        first = self.register(full_name='First Spot', email='first@example.com')
        self.assertFalse(first.json['waitlisted'])
        self.assertIn('ticket_token', first.json)
        self.emails.clear()

        # Second registrant hits max_capacity -> placed on waitlist, no QR yet
        second = self.register(full_name='Second Waitlist', email='wait@example.com')
        self.assertEqual(second.status_code, 200)
        self.assertTrue(second.json['waitlisted'])
        self.assertEqual(second.json['status'], 'waitlist')
        self.assertNotIn('ticket_token', second.json)
        wait_emails = self.confirmation_emails()
        self.assertEqual(len(wait_emails), 1)
        self.assertIn('waiting list', wait_emails[0][0][1].lower())
        self.assertFalse(wait_emails[0][1].get('attachments'))

        # Duplicate waitlist submission does not create another row or issue a QR
        dup_wait = self.register(full_name='Second Waitlist', email='wait@example.com')
        self.assertTrue(dup_wait.json['already_registered'])
        self.assertTrue(dup_wait.json['waitlisted'])
        self.assertNotIn('ticket_token', dup_wait.json)

        # Availability shows 0 remaining and 1 waitlisted; door stats exclude waitlist
        avail = self.client.get(f'/api/events/{self.event_id}/availability').json
        self.assertEqual((avail['confirmed'], avail['spots_remaining'], avail['waitlisted']), (1, 0, 1))
        wait_row = self.server.db.query_one("SELECT id, status, ticket_token FROM event_applications WHERE email = 'wait@example.com'")
        self.assertEqual(wait_row['status'], 'waitlist')
        self.assertIsNone(wait_row['ticket_token'])

        with self.as_door_staff():
            stats = self.client.get(f'/api/checkin/stats?event_id={self.event_id}').json
            self.assertEqual(stats['total'], 1)
            blocked = self.client.post('/api/checkin/scan', json={'application_id': wait_row['id']}).json
            self.assertEqual(blocked['result'], 'waitlisted')

        # Admin promotes waitlisted attendee -> generates token & emails QR attachment
        self.emails.clear()
        with patch.object(self.server, 'get_user_role', return_value='admin'):
            promoted = self.client.post('/api/event-applications/toggle-status', json={'id': wait_row['id'], 'status': 'confirmed'}).json
            self.assertTrue(promoted['success'])
            self.assertTrue(promoted['ticket_sent'])
        promo_emails = self.confirmation_emails()
        self.assertEqual(len(promo_emails), 1)
        self.assertEqual(promo_emails[0][1]['attachments'][0]['filename'], 'asm-ticket-qr.png')


if __name__ == '__main__':
    unittest.main()
