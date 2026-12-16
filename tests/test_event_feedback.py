import contextlib
import importlib.util
import io
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]


class EventFeedbackTests(unittest.TestCase):
    def setUp(self):
        self.tmpdir = tempfile.TemporaryDirectory()
        self.prev_cwd = os.getcwd()
        os.chdir(self.tmpdir.name)
        self.env_patch = patch.dict(os.environ, {
            'TURSO_DATABASE_URL': '',
            'TURSO_AUTH_TOKEN': '',
            'DB_FILE': 'asm.db',
            'TURNSTILE_BYPASS': 'true',
        })
        self.env_patch.start()
        with contextlib.redirect_stdout(io.StringIO()):
            spec = importlib.util.spec_from_file_location('feedback_test_server', ROOT / 'asm-admin' / 'server.py')
            self.server = importlib.util.module_from_spec(spec)
            spec.loader.exec_module(self.server)
        self.server.app.config['TESTING'] = True
        self.server.app.template_folder = str(ROOT / 'asm-admin' / 'templates')
        self.server.limiter.enabled = False
        self.client = self.server.app.test_client()

        self.server.db.execute(
            "INSERT INTO events (id, title, date, time, location, registration_status, max_capacity) VALUES (901, 'Feedback Test Event', 'Dec 20, 2026', '18:00', 'Bovisa', 'open', 50)"
        )
        self.admin_user = {'id': 1, 'username': 'ASMKT', 'role': 'superadmin', 'allowed_pages': 'all', 'can_delete': True}
        self.auth_patch = patch.object(self.server, 'get_user_data', return_value=self.admin_user)
        self.auth_patch.start()
        self.admin_headers = {'Authorization': 'Bearer test-admin-token'}

    def tearDown(self):
        self.auth_patch.stop()
        self.env_patch.stop()
        os.chdir(self.prev_cwd)
        self.tmpdir.cleanup()

    def _register_and_checkin(self, email='student@polimi.it', name='Sara Rossi'):
        with patch.object(self.server, 'send_email_async'):
            res = self.client.post('/api/event-applications', json={
                'event_id': 901,
                'event_title': 'Feedback Test Event',
                'full_name': name,
                'email': email,
                'phone': '+39000111222',
                'matricola': '123456'
            })
        self.assertEqual(res.status_code, 200)
        tok = res.get_json()['ticket_token']
        scan = self.client.post('/api/checkin/scan', json={'token': tok}, headers=self.admin_headers)
        self.assertEqual(scan.status_code, 200)
        return tok

    def test_open_link_submission_and_device_dedup(self):
        info = self.client.get('/api/event-feedback/info?event=901&device_id=dev-abc')
        self.assertEqual(info.status_code, 200)
        self.assertFalse(info.get_json()['verified_attendee'])
        self.assertFalse(info.get_json()['already_submitted'])

        sub = self.client.post('/api/event-feedback/submit', json={
            'event_id': 901,
            'device_id': 'dev-abc',
            'overall_rating': 5,
            'org_rating': 4,
            'would_recommend': True,
            'is_polimi_student': True,
            'comment': 'Great event!'
        })
        self.assertEqual(sub.status_code, 201)
        self.assertFalse(sub.get_json()['verified_attendee'])

        # Duplicate from same device is blocked
        dup = self.client.post('/api/event-feedback/submit', json={
            'event_id': 901,
            'device_id': 'dev-abc',
            'overall_rating': 4,
            'org_rating': 4
        })
        self.assertEqual(dup.status_code, 409)
        self.assertTrue(dup.get_json()['already_submitted'])

    def test_verified_ticket_feedback_and_ticket_status(self):
        tok = self._register_and_checkin()

        t1 = self.client.get(f'/api/tickets/{tok}').get_json()['ticket']
        self.assertTrue(t1['feedback_open'])
        self.assertFalse(t1['has_feedback'])

        sub = self.client.post('/api/event-feedback/submit', json={
            'event_id': 901,
            'ticket': tok,
            'overall_rating': 5,
            'org_rating': 5,
            'would_recommend': True,
            'is_polimi_student': True,
            'comment': 'Loved the organization!'
        })
        self.assertEqual(sub.status_code, 201)
        self.assertTrue(sub.get_json()['verified_attendee'])

        t2 = self.client.get(f'/api/tickets/{tok}').get_json()['ticket']
        self.assertTrue(t2['has_feedback'])
        dup = self.client.post('/api/event-feedback/submit', json={
            'event_id': 901,
            'ticket': tok,
            'overall_rating': 3,
            'org_rating': 3
        })
        self.assertEqual(dup.status_code, 409)

    def test_admin_summary_qr_excel_report_and_email_blast(self):
        tok = self._register_and_checkin('a@polimi.it', 'Ali Khan')
        self.client.post('/api/event-feedback/submit', json={
            'event_id': 901, 'ticket': tok,
            'overall_rating': 5, 'org_rating': 5,
            'would_recommend': True, 'is_polimi_student': True,
            'comment': 'Super welcoming!'
        })
        self.client.post('/api/event-feedback/submit', json={
            'event_id': 901, 'device_id': 'dev-guest',
            'overall_rating': 3, 'org_rating': 4,
            'would_recommend': False, 'is_polimi_student': False,
            'comment': 'More snacks next time'
        })

        adm = self.client.get('/api/admin/event-feedback?event_id=901', headers=self.admin_headers)
        self.assertEqual(adm.status_code, 200)
        summary = adm.get_json()['summary']
        self.assertEqual(summary['total_responses'], 2)
        self.assertEqual(summary['verified_responses'], 1)
        self.assertEqual(summary['avg_overall'], 4.0)
        self.assertEqual(summary['avg_org'], 4.5)
        self.assertEqual(summary['recommend_pct'], 50.0)
        self.assertEqual(summary['polimi_pct'], 50.0)

        qr = self.client.get('/api/admin/event-feedback/qr.png?event_id=901&token=test-admin-token')
        self.assertEqual(qr.status_code, 200)
        self.assertTrue(qr.data.startswith(b'\x89PNG'))

        xlsx = self.client.get('/api/admin/event-feedback/export?event_id=901&token=test-admin-token')
        self.assertEqual(xlsx.status_code, 200)
        self.assertIn('spreadsheetml', xlsx.content_type)

        rep = self.client.get('/admin_event_report/901?token=test-admin-token')
        self.assertEqual(rep.status_code, 200)
        html_text = rep.data.decode('utf-8')
        self.assertIn('Feedback Test Event', html_text)
        self.assertIn('Super welcoming!', html_text)

        with patch.object(self.server, 'send_email_async') as mock_mail:
            blast1 = self.client.post('/api/admin/event-feedback/send-emails', json={
                'event_id': 901, 'audience': 'checked_in'
            }, headers=self.admin_headers)
            self.assertEqual(blast1.status_code, 200)
            self.assertEqual(blast1.get_json()['sent_count'], 1)
            self.assertEqual(mock_mail.call_count, 1)

            blast2 = self.client.post('/api/admin/event-feedback/send-emails', json={
                'event_id': 901, 'audience': 'checked_in'
            }, headers=self.admin_headers)
            self.assertEqual(blast2.status_code, 200)
            self.assertEqual(blast2.get_json()['sent_count'], 0)
            self.assertEqual(blast2.get_json()['already_sent_count'], 1)
            self.assertEqual(mock_mail.call_count, 1)


if __name__ == '__main__':
    unittest.main()
