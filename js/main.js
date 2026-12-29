// Clean URLs: automatically strip .html from browser address bar
if (window.location.protocol.startsWith('http') && window.location.pathname.endsWith('.html')) {
    const cleanPath = window.location.pathname.replace(/\.html$/, '');
    const finalPath = (cleanPath === '/index' || cleanPath === 'index') ? '/' : cleanPath;
    window.history.replaceState(null, '', finalPath + window.location.search + window.location.hash);
}

// Global Translation Dictionary
const ASM_I18N = {
    en: {
        nav_home: "Home",
        nav_events: "Events",
        nav_events_campus: "Campus Events",
        nav_sub_events_campus: "Halaqas, workshops & socials",
        nav_events_islamic: "Islamic Dates",
        nav_sub_events_islamic: "Ramadan, Eid & Arafah",
        nav_ticket: "My Ticket",
        nav_sub_ticket: "Saved QR passes & lookup",
        nav_prayer: "Prayer",
        nav_prayer_daily: "Daily Times",
        nav_sub_prayer_daily: "5 daily Milan prayers",
        nav_prayer_jumuah: "Jumu'ah Shifts",
        nav_sub_prayer_jumuah: "Bovisa & Leonardo times",
        nav_prayer_mosques: "Mosques Map",
        nav_sub_prayer_mosques: "Nearby prayer halls",
        nav_qibla: "Qibla Compass",
        nav_sub_qibla: "124° SE from Milan",
        nav_tools: "Tools",
        nav_community: "Community",
        nav_halal: "Halal Scanner",
        nav_sub_halal: "Barcode & ingredients",
        nav_support: "Ask an Imam",
        nav_sub_support: "Confidential student Q&A",
        nav_gallery: "Gallery",
        nav_sub_gallery: "Photos & memories",
        nav_sub_about: "Mission & board members",
        nav_sub_contact: "Email, socials & phone",
        nav_jumuah: "Prayer",
        nav_adhkar: "Adhkar",
        nav_sub_adhkar: "Hisn al-Muslim & duas",
        nav_quran: "Quran Irtaqi",
        nav_sub_quran: "Interactive Quran platform",
        nav_join: "Join Us",
        nav_admin: "Admin",
        home_view_all_prayers: "View all 5 Milan prayer times →",
        events_ticket_shortcut: "Have a ticket? View My Ticket",
        seg_events_campus: "Campus Events",
        seg_events_islamic: "Islamic Dates",
        seg_prayer_daily: "Daily",
        seg_prayer_jumuah: "Jumu'ah",
        seg_prayer_mosques: "Mosques",
        seg_ramadan_schedule: "Schedule",
        seg_ramadan_khatam: "Khitmah",
        seg_ramadan_checklist: "Checklist",
        seg_ramadan_guide: "Guide",
        contact_fab_email: "Email",
        contact_fab_phone: "Phone",
        footer_copyright: "&copy; 2026 Politecnico di Milano, Associazione Studenti Musulmani.<br> All rights reserved.",
        footer_privacy: "Privacy Policy",
        footer_terms: "Terms & Conditions",
        footer_cookies: "Cookie Policy",
        cookie_banner_title: "Salam! Halal Cookies Only 🍪",
        cookie_banner_desc: "We only serve halal cookies: essential storage to run the site and optional analytics to improve student services. Accept all or decline non-essential anytime in our",
        cookie_banner_link: "Cookie Policy",
        cookie_btn_accept: "Accept All",
        cookie_btn_decline: "Decline Non-Essential",
        pwa_install_btn: "Install App",
        pwa_banner_title: "Install ASM Polimi App",
        pwa_banner_desc: "Quick access to prayer times, Jumu'ah & Halal Scanner.",
        pwa_banner_cta: "Install",
        pwa_modal_title: "Install ASM Polimi App",
        pwa_modal_intro: "Add ASM Polimi to your home screen for fast, app-like access even offline:",
        pwa_modal_ios_step1: "Tap the <strong>Share</strong> button (<span style=\"font-weight:700;\">⎋</span>) in Safari's toolbar (or your browser menu <strong>⋮</strong>).",
        pwa_modal_ios_step2: "Scroll down and select <strong>Add to Home Screen</strong>.",
        pwa_modal_ios_step3: "Tap <strong>Add</strong> in the top-right corner to finish.",
        pwa_modal_android_note: "On Android Chrome / Edge, you can also tap the browser menu (⋮) and choose <strong>Install app</strong>.",
        pwa_modal_close: "Got it",
        pwa_installed_toast: "ASM Polimi App installed!",

        qibla_title: "Milan Qibla Compass",
        qibla_city_sub: "Milan, Italy &bull; 45.46° N, 9.19° E &bull; ~3,820 km",
        qibla_sensor_text: "Align phone until the 🕋 Kaaba points to the top.",
        qibla_close_btn: "Close Compass",
        qibla_recalibrate: "Reset / Calibrate",
        qibla_calib_hint: "💡 Hold phone flat or move in a <strong>figure-8</strong> motion if direction drifts.",

        hero_prayer_prefix: "Next in Milan:",
        hero_islamic_event_prefix: "",
        ramadan_bar_guide: "Ramadan Guide →",
        ramadan_suhoor_label: "Suhoor (Fajr):",
        ramadan_iftar_label: "Iftar (Maghrib):",
        ramadan_link_calendar: "📅 30-Day Calendar",
        ramadan_link_khatam: "📖 Khitmah Tracker",
        ramadan_link_duas: "🤲 Ramadan Duas",
        study_mode_off: "Study Mode",
        study_mode_on: "Study Mode: ON",
        study_panel_title: "Study Mode",
        study_settings: "Settings",
        study_fullscreen: "Full Screen",
        study_dua_btn: "Dua'a",
        study_dua_open_page: "Dua'a Page",
        study_clockonly_btn: "Clock-only",
        study_set_focus: "Focus (min)",
        study_set_break: "Break (min)",
        study_set_prayer_warn: "Pre-Prayer Alert",
        study_set_theme: "Desk Theme",
        study_set_chime_sound: "Chime Sound",
        study_set_chime: "Play soft chime at prayer & timer end",
        study_set_autobreak: "Auto-start break when focus ends",
        study_set_show_prayers: "Show Milan prayer timings bar",
        study_set_extra_dim: "Extra dim after 45s idle",
        study_set_extra_dim_level: "Extra dim amount",
        study_set_longbreak: "Long Break (min)",
        study_set_longevery: "Long Break After",
        study_set_font: "Clock Font",
        study_set_size: "Clock Size",
        study_set_progress: "Progress Style",
        study_set_clock_orient: "Clock-Only Orientation",
        study_set_accent: "Accent Colour",
        study_sec_timings: "⏱️ Timings & Focus",
        study_sec_style: "🎨 Theme, Sound & Clock Style",
        study_prayer_aware_note: "🕌 Gently alerts you before the next Milan prayer.",
        hero_title: "Welcome to your community.",
        hero_subtitle: "Fostering faith, brotherhood, sisterhood, and excellence at Politecnico di Milano.",
        dock_about: "About Us",
        dock_member: "Become a Member",
        dock_events: "Upcoming Events",
        dock_prayer: "Prayer",
        dock_hijri: "Islamic Events",
        dock_halal: "Halal Scanner",
        dock_support: "Ask an Imam",
        dock_quran: "Quran Irtaqi",
        dock_contact: "Get in touch",

        hijri_badge: "Upcoming Events",
        hijri_heading: "Major Islamic Events",
        hijri_subhead: "Major Islamic celebrations and spiritual milestones across the academic year.",
        hijri_today_label: "Current Hijri Date",
        hijri_phase_label: "Current Lunar Phase",
        hijri_scroll_hint: "👈 Swipe horizontally to view all upcoming events 👉",
        hijri_sighting_note: "🌙 Months follow confirmed moon sighting (Hilal). Dates may vary by &plusmn;1 day.",
        hijri_explorer_btn: "Explore the 12 Islamic Hijri Months",
        event_ramadan_badge: "Holy Month of Fasting",
        event_ramadan_title: "Ramadan",
        event_ramadan_desc: "The sacred month of fasting from dawn to sunset, daily Quran recitation, nightly Taraweeh prayers, and community Iftar dinners.",
        event_eid_fitr_badge: "Festival of Breaking the Fast",
        event_eid_fitr_title: "Eid al-Fitr",
        event_eid_fitr_desc: "The joyous celebration marking the end of Ramadan, celebrated with morning Eid congregational prayer, charity, and festive campus gatherings.",
        event_arafah_badge: "Pinnacle of Hajj",
        event_arafah_title: "Day of Arafah",
        event_arafah_desc: "The most sacred day of the Islamic year. Pilgrims gather on Mount Arafat in prayer. Fasting is highly recommended for non-pilgrims.",
        event_eid_adha_badge: "Feast of the Sacrifice",
        event_eid_adha_title: "Eid al-Adha",
        event_eid_adha_desc: "Commemorates Prophet Ibrahim’s (AS) devotion and sacrifice. Celebrated with morning Eid prayer, Qurbani charity, and community feasts.",
        event_learn_more: "Learn More →",

        ayah_shuffle_btn: "Shuffle Ayah",
        ayah_copy_btn: "Copy Ayah",
        ayah_loading: "Loading Ayah of the day...",
        ayah_surah_prefix: "Surah",
        ayah_copied_toast: "Ayah & translation copied to clipboard! 📋",
        ayah_copied_btn: "Copied!",
        dua_tab_ayah: "Daily Ayah",
        dua_tab_adhkar: "Daily Adhkar",
        dua_tab_exams: "Before Exams",
        adhkar_morning: "Morning",
        adhkar_evening: "Evening",
        adhkar_reset: "Reset Counters",
        adhkar_open_full: "Open Full Adhkar & Dua'as Page →",
        dua_exams_intro: "Authentic Dua'as from the Quran and Sunnah for beneficial knowledge, clarity, ease, and calm before studying or taking exams.",

        about_heading: "About Us",
        mission_heading: "Our Mission",
        mission_text: "The Muslim Student Association (ASM) strives to facilitate a welcoming and active community for Muslim students on campus. We aim to support our members in balancing their academic pursuits with their spiritual growth, while fostering an inclusive environment that promotes understanding and dialogue.",
        what_we_do_heading: "What We Do",
        what_we_do_spiritual: "<strong>Spiritual:</strong> Weekly Halaqas, daily prayers, and Jummah services.",
        what_we_do_social: "<strong>Social:</strong> Brotherhood/Sisterhood events, dinners, and game nights.",
        what_we_do_service: "<strong>Service:</strong> Community service projects and charity fundraisers.",
        what_we_do_education: "<strong>Education:</strong> Islam Awareness Week, guest speakers, and workshops.",
        about_community_photo: "Community Photo",

        events_heading: "Featured Events",
        events_subhead: "Stay updated with our latest halaqas, socials, and activities.",
        events_loading: "Loading events...",
        events_empty: "No upcoming events scheduled at the moment.",
        events_cta_all: "👉 See All Events &amp; Register",
        events_cta_gallery: "📸 Explore Photo Gallery",

        prayer_heading: "Daily Prayer Times",
        prayer_date_loading: "Loading date...",
        prayer_fajr: "Fajr",
        prayer_dhuhr: "Dhuhr",
        prayer_asr: "Asr",
        prayer_maghrib: "Maghrib",
        prayer_isha: "Isha",
        prayer_next_prefix: "Next Prayer:",
        prayer_time_now: "Now",
        prayer_time_soon: "Soon",
        prayer_time_in_prefix: "in",
        prayer_jumuah_btn: "Jumu'ah Info & Prayer Map",

        services_badge: "Student Services",
        services_heading: "Student Services & Guidance",
        services_subhead: "Essential services tailored to support your daily student life, faith, and well-being at Politecnico di Milano.",
        service_halal_category: "Food & Groceries",
        service_halal_title: "Halal Scanner",
        service_halal_desc: "Unsure about snacks, cafeteria food, or supermarket groceries in Milan? Our scanner checks barcodes against 500,000+ products using your camera, highlighting non-halal additives, pork gelatin, and alcohol in seconds.",
        service_halal_pt1: "📷 Live camera barcode scanner",
        service_halal_pt2: "🏷️ Search Italian & global databases",
        service_halal_pt3: "⚠️ Automatic E-number & additive detection",
        service_halal_btn: "Open Halal Scanner &rarr;",
        service_imam_category: "Religious & Student Support",
        service_imam_title: "Ask an Imam",
        service_imam_desc: "Have questions about daily prayers, fasting during exams, campus relationships, or personal struggles? Submit your inquiry confidentially to receive authentic guidance directly from our affiliated local scholar.",
        service_imam_pt1: "🔒 100% confidential and private",
        service_imam_pt2: "📖 Verified answers rooted in Islamic Fiqh",
        service_imam_pt3: "🎓 Attuned to university student life in Milan",
        service_imam_btn: "Ask an Imam &rarr;",

        board_heading: "Our Board members",
        role_president: "President",
        role_vicepresident: "Vice President",
        role_secretary: "Secretary",
        role_treasurer: "Treasurer",
        role_advisor: "Advisor",

        contact_heading: "Get in Touch",
        contact_info_title: "Contact Information",
        contact_info_sub: "Have questions? Want to collaborate? Reach out to us!",
        contact_email_label: "Email:",
        contact_email_send: "Send Email",
        contact_paypal_label: "PayPal Email:",
        contact_bank_label: "Bank Transfer:",
        contact_name_label: "Name:",
        contact_iban_label: "IBAN:",
        contact_follow_title: "Follow Us",
        contact_follow_sub: "Stay connected with announcements, student halaqas, and events across all platforms:",
        contact_send_email: "Send Email",
        summary_email: "Email",
        summary_phone: "Phone",

        form_join_title: "Join Our Mailing List",
        form_name_label: "Full Name",
        form_name_placeholder: "e.g. Huthayfah Samir",
        form_email_label: "University Email",
        form_email_placeholder: "name.surname@mail.polimi.it",
        form_year_label: "Graduation Year",
        form_year_placeholder: "Select Year...",
        form_year_grad: "Graduate Student",
        gdpr_notice_header: "Privacy &amp; Data Protection Notice",
        gdpr_notice_text: "<strong>ASM Politecnico di Milano</strong> processes your personal data (name, email, year) exclusively to send association newsletters, campus event updates, prayer schedules, and educational initiatives pursuant to <strong>EU Regulation 2016/679 (GDPR)</strong>. Your data is stored securely and never shared with third parties.",
        gdpr_details_btn: "Read Full Privacy Policy (Art. 13 GDPR) &rarr;",
        gdpr_consent_text: "I consent to ASM POLIMI processing my personal data to receive newsletter communications and event updates in accordance with the <a href=\"#privacy-notice-modal\" class=\"open-privacy-modal-btn\" style=\"color: var(--color-primary); text-decoration: underline; font-weight: 600;\">Privacy Notice</a>. <span class=\"required-star\">*</span>",
        form_subscribe_btn: "Subscribe",
        form_trust_badge: "Zero spam. Unsubscribe at any time with one click or email.",

        gdpr_modal_title: "Privacy Notice &amp; GDPR Information",
        gdpr_art1_title: "1. Data Controller",
        gdpr_art1_body: "The Data Controller is <strong>Associazione Studenti Musulmani - Politecnico di Milano (ASM POLIMI)</strong>, with registered activities at Politecnico di Milano (Piazza Leonardo da Vinci 32, 20133 Milano, Italy). For any inquiries regarding your personal data, you can reach the Data Protection contact at: <a href=\"mailto:info@asmpolimi.it\" style=\"color: var(--color-primary); font-weight: 600; text-decoration: underline;\">info@asmpolimi.it</a> or <a href=\"mailto:asm.polimi@gmail.com\" style=\"color: var(--color-primary); font-weight: 600; text-decoration: underline;\">asm.polimi@gmail.com</a>.",
        gdpr_art2_title: "2. Categories of Data Collected",
        gdpr_art2_body: "When subscribing to the mailing list, we collect: full name, university email address, and graduation year (optional).",
        gdpr_art3_title: "3. Purpose and Legal Basis of Processing",
        gdpr_art3_body: "Your personal data is collected and processed solely for the purpose of sending informational emails regarding ASM POLIMI initiatives, including Friday prayer (Jumu'ah) locations, academic guides, social events, workshops, Halal services updates, and general student welfare announcements. The legal basis for processing is your explicit, freely given consent in accordance with <strong>Article 6(1)(a) of the EU General Data Protection Regulation (GDPR - Regulation EU 2016/679)</strong>.",
        gdpr_art4_title: "4. Data Storage, Security &amp; Third Parties",
        gdpr_art4_body: "Your data is stored securely on protected servers and encrypted databases. We do not sell, rent, disclose, or transfer your personal data to commercial third parties or non-EU organizations. Only authorized board members of ASM POLIMI have administrative access for managing communication dispatches.",
        gdpr_art5_title: "5. Retention Period",
        gdpr_art5_body: "Your personal data will be kept for as long as you maintain your subscription to the mailing list, or until you exercise your right to withdraw consent. Upon receiving an unsubscription request, your data will be permanently removed from our active distribution lists within 7 days.",
        gdpr_art6_title: "6. Your Rights under GDPR",
        gdpr_art6_intro: "Under Articles 15 to 22 of the GDPR, you have the right to:",
        gdpr_right_access: "<strong>Access:</strong> Request confirmation of whether your data is being processed and obtain a copy.",
        gdpr_right_rect: "<strong>Rectification:</strong> Request correction of inaccurate or incomplete personal information.",
        gdpr_right_erase: "<strong>Erasure (\"Right to be Forgotten\"):</strong> Request total deletion of your personal data from our systems.",
        gdpr_right_withdraw: "<strong>Withdrawal of Consent:</strong> Withdraw your consent at any time without affecting prior lawful processing.",
        gdpr_right_complaint: "<strong>Lodge a Complaint:</strong> File a complaint with the competent supervisory authority (in Italy: <em>Garante per la protezione dei dati personali</em> - <a href=\"https://www.garanteprivacy.it\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color: var(--color-primary); text-decoration: underline;\">garanteprivacy.it</a>).",
        gdpr_modal_close: "Understood &amp; Close",

        // Events Page
        events_page_heading: "Featured Events",
        events_page_sub: "Stay updated with our latest halaqas, socials, and activities.",
        events_reg_heading: "Register for an Event",
        events_reg_sub: "Reserve your spot by filling out the form below.",
        events_open_tab_btn: "📋 Open Form in New Tab",
        events_empty_msg: "No upcoming events at this time. Check back later!",
        events_date_tbd: "Date TBD",
        events_untitled: "Untitled Event",

        // Halal Scanner Page
        halal_page_heading: "Halal Scanner",
        halal_page_sub: "Check groceries instantly via barcode camera scanning, packaging photo analysis (OCR), or ingredients list verification.",
        halal_header_badge: "AI Optical Scanner & Verified Halal Rules",
        halal_feat_barcode: "Barcode Lookup",
        halal_feat_ai: "AI Photo OCR",
        halal_feat_rules: "Verified Islamic Guidelines",
        halal_tab_cam: "📷 Live Camera Scan",
        halal_tab_barcode: "Barcode",
        halal_tab_visual: "📸 Photo / Label Scan",
        halal_tab_ingredients: "Ingredients",
        halal_barcode_camera: "Camera",
        halal_barcode_manual: "Manual",
        halal_ingredients_photo: "Photo",
        halal_ingredients_manual: "Paste text",
        halal_visual_instruction: "Snap a photo of the ingredients list on any product packaging or upload an image. AI is used solely to extract and read the ingredients, and then our system classifies them.",
        halal_visual_free_note: "100% Free Daily Allowance",
        halal_visual_active: "Free AI Scans Active",
        halal_visual_drag_title: "Take Photo or Upload Packaging Image",
        halal_visual_drag_sub: "Make sure the ingredients text is well-lit and in focus.",
        halal_btn_take_photo: "Take Photo",
        halal_btn_capture_now: "Capture Photo",
        halal_btn_cancel: "Cancel",
        halal_btn_choose_image: "Choose Image",
        halal_btn_analyze_photo: "Analyze Ingredients with AI",
        halal_btn_retake: "Retake / Change",
        halal_visual_analyzing: "Reading ingredients with AI...",
        halal_visual_analyzing_sub: "Extracting packaging text, additives, and E-numbers",
        halal_visual_quota_exceeded: "Daily free visual scan limit reached for today (resets at 00:00 UTC). You can paste the text manually in the Ingredients Analyzer.",
        halal_visual_no_text: "No clear ingredients text could be detected in this photo. Please retake the photo with better lighting or paste the text manually.",
        halal_cam_instruction: "Align the barcode inside the camera viewpoint to scan automatically.",
        halal_cam_start: "Start Camera Scanner",
        halal_cam_stop: "Stop Camera",
        halal_barcode_label: "Product Barcode (EAN/UPC Number)",
        halal_barcode_ph: "e.g. 20305062",
        halal_barcode_btn: "Look Up Product",
        halal_ing_instruction: "Paste the ingredients list of any product below. Our system will highlight any Haram or doubtful (Mashbuh) substances.",
        halal_ing_label: "Ingredients Text",
        halal_ing_ph: "Paste ingredients list here...",
        halal_ing_btn: "Analyze Ingredients",
        halal_querying: "Querying Database...",
        halal_auto_agree_prefix: "By using the Halal Food Scanner, you automatically agree to our",
        halal_auto_agree_link: "Halal Scanner Legal Terms & Disclaimer",
        halal_legal_title: "Legal Disclaimer & Privacy Notice",
        halal_legal_agree: "<strong>Automatic Agreement:</strong> By using the Halal Food Scanner, Live Camera Scan, or Ingredients Analyzer, you automatically agree to these legal terms, our <a href='/terms' style='color: #1e40af; text-decoration: underline; font-weight: 700;'>Terms & Conditions</a>, and our <a href='/privacy' style='color: #1e40af; text-decoration: underline; font-weight: 700;'>Privacy Policy</a>.",
        halal_legal_p1_title: "Informational Support Only:",
        halal_legal_p1_desc: "This tool is a volunteer-run student aid and does not constitute formal religious rulings (fatwas), laboratory testing, or official Halal certification.",
        halal_legal_p2_title: "Packaging Label Takes Precedence:",
        halal_legal_p2_desc: "Manufacturers frequently alter ingredients without changing barcodes. Always verify the printed ingredients list on the physical packaging.",
        halal_legal_p3_title: "Privacy & Camera Stream:",
        halal_legal_p3_desc: "Camera scanning is processed 100% locally in your browser. No photos, video feeds, or personal imagery are recorded, saved, or uploaded to any server.",
        halal_legal_p4_title: "Limitation of Liability:",
        halal_legal_p4_desc: "ASM POLIMI disclaims liability for any dietary, health, or religious discrepancies resulting from external database records (Open Food Facts) or manufacturer recipe updates.",

        halal_ask_imam_cta: "Ask an Imam",
        halal_whatsapp_group_cta: "Halal Scanner Group",

        // Halal Scanner FAQ
        halal_faq_title: "❓ Halal Scanner — Frequently Asked Questions (FAQ)",
        halal_faq_sub: "Everything you need to know about our food screening process, AI optical reading, and Halal classification standards.",
        halal_faq_cat1: "1. General & Purpose",
        halal_faq_q1: "What is the ASM Halal Food Scanner?",
        halal_faq_a1: "The ASM Halal Food Scanner is an automated screening tool developed for students and the community in Italy to quickly inspect food ingredients, detect prohibited (Haram) or doubtful (Mashbuh) additives, and verify Halal compliance against Italian and EU food labeling standards.",
        halal_faq_q2: "Is this scanner an official religious ruling (Fatwa)?",
        halal_faq_a2: "<strong>No.</strong> The scanner is an automated decision-support tool. It analyzes ingredient texts and known additives against established Islamic dietary guidelines. Manufacturers frequently change ingredient formulations, sourcing, and production lines. When in doubt, consult product packaging directly or ask a qualified scholar.",
        halal_faq_cat2: "2. How to Use the Scanner",
        halal_faq_q3: "What are the two main ways to check a product?",
        halal_faq_a3: "<p>The scanner offers two primary screening modes:</p><ul><li><strong>Barcode Mode:</strong><ul><li><strong>Camera:</strong> Uses your device camera to scan EAN-13 / UPC barcodes in real-time.</li><li><strong>Manual:</strong> Lets you type in the barcode numbers directly.</li></ul></li><li><strong>Ingredients Mode:</strong><ul><li><strong>Photo (AI Vision):</strong> Take a picture or upload a packaging photo of the ingredients list; <em>AI is used only to extract and read the ingredients, and then our system classifies it</em>.</li><li><strong>Paste Text:</strong> Paste or type the ingredients list manually in Italian, English, or French for instant cross-examination.</li></ul></li></ul>",
        halal_faq_q_ai: "Does AI decide whether a product is Halal or Haram?",
        halal_faq_a_ai: "<strong>No, AI does NOT decide the Halal/Haram status.</strong> Artificial intelligence is used <strong>only to extract and read the raw ingredients</strong> and E-numbers from your packaging photo (Optical Character Recognition / OCR). Once the text is extracted, <strong>our own verified rule-based system inspects and classifies each ingredient</strong> against scholarly Islamic dietary guidelines. This ensures deterministic, verified classification rather than AI hallucinations or guesses.",
        halal_faq_q4: "Does the scanner store my camera feed or personal data?",
        halal_faq_a4: "<strong>No.</strong> Camera access operates locally in your web browser via secure WebRTC/getUserMedia protocols to detect barcodes or capture single ingredient photos. No live video stream is transmitted or saved.",
        halal_faq_cat3: "3. Classification & Results",
        halal_faq_q5: "What do the different status badges mean?",
        halal_faq_a5: "<ul><li>🟢 <strong>Halal (Permissible / Certificato Halal):</strong> No prohibited or questionable ingredients were detected. If the product holds recognized Halal certification, this will also be highlighted.</li><li>🔴 <strong>Haram (Prohibited):</strong> Contains ingredients or derivatives strictly prohibited in Islam (e.g., pork derivatives, animal gelatin of non-Halal origin, carmine/cochineal dye, added alcohol).</li><li>🟡 <strong>Mashbuh (Doubtful / Needs Verification):</strong> Contains substances that could be of either animal or plant/synthetic origin (e.g., mono- and diglycerides of fatty acids E471, pepsin, enzymes, tallow derivatives) without specifying vegetable origin.</li><li>⚪ <strong>Not Listed / Needs Review (Non in Lista):</strong> The barcode is not currently in Open Food Facts or our database, or no ingredients list is available to analyze.</li></ul>",
        halal_faq_cat_mashbuh: "4. Understanding Mashbuh (Doubtful)",
        halal_faq_q_mashbuh1: "What does “Mashbuh” (Doubtful) mean, and what should I do?",
        halal_faq_a_mashbuh1: "<strong>Mashbuh</strong> means <em>doubtful</em> or <em>uncertain</em>. The scanner marks a product as Mashbuh when an ingredient could come from either a Halal or a Haram source (or requires Halal slaughter verification) and the label does not clarify its origin. When you see Mashbuh, check the packaging for a recognized Halal logo, verify whether an additive is specified as <em>100% vegetale</em>, or choose a clearly Halal alternative.",
        halal_faq_q_mashbuh2: "Why are chicken, beef, and other non-pork meats marked as Mashbuh in Italy?",
        halal_faq_a_mashbuh2: "In Italy, standard supermarket meat and poultry (such as chicken, turkey, beef, veal, lamb, bresaola, or meat broths/extracts) are not slaughtered according to Islamic guidelines (<em>Dhabihah</em>) by default. Therefore, our scanner flags non-pork meat and poultry as <strong>Mashbuh</strong> unless the product explicitly specifies <strong>Halal</strong> or carries a recognized Halal certification (e.g., <em>Halal Italia</em>). Pork and swine derivatives remain strictly flagged as <strong>Haram</strong>.",
        halal_faq_q_mashbuh3: "Which ingredients most commonly trigger a Mashbuh result?",
        halal_faq_a_mashbuh3: "<ul><li><strong>Uncertified meat &amp; poultry:</strong> Chicken (<em>pollo</em>), beef (<em>manzo/bovino</em>), turkey (<em>tacchino</em>), bresaola, meat extracts, and animal fats/tallow without Halal certification.</li><li><strong>Ambiguous emulsifiers &amp; fats:</strong> E471, E472, glycerin (E422), and unspecified lecithin (unless labeled soy or sunflower).</li><li><strong>Dairy enzymes &amp; whey:</strong> Animal rennet (<em>caglio</em>), pepsin, and whey (<em>siero di latte</em>) from cheeses made with non-microbial rennet.</li><li><strong>Unspecified gelatin &amp; bone additives:</strong> General gelatin (<em>gelatina</em> / E441) and bone phosphate (E542).</li><li><strong>Bakery surface alcohol:</strong> Packaged breads or piadine labeled <em>trattato in superficie con alcool etilico</em> (scholarly difference on residual preservative alcohol).</li></ul>",
        halal_faq_cat4: "5. Ingredients & Additives Explained",
        halal_faq_q6: "Why was my product flagged as Haram for &ldquo;Gelatin&rdquo; or &ldquo;E441&rdquo;?",
        halal_faq_a6: "Gelatin (<em>gelatina</em>, <em>gélatine</em>) in European products is predominantly derived from pork skin/bones unless explicitly certified as <strong>Halal beef gelatin</strong> (<em>gelatina bovina halal</em>) or <strong>fish gelatin</strong> (<em>gelatina di pesce</em>). Any general or porcine gelatin is flagged as Haram.",
        halal_faq_q7: "Why is E120 (Carmine / Cochineal) flagged as Haram?",
        halal_faq_a7: "E120 (Carminio, Cochineal, Acid Carminic) is a red food dye extracted from crushed insects (<em>Dactylopius coccus</em>). Under the majority scholarly consensus, insect-derived coloring is not permissible for consumption.",
        halal_faq_q8: "How does the scanner handle alcohol and vinegar?",
        halal_faq_a8: "<ul><li><strong>Flagged (Haram):</strong> Added drinking alcohols, ethyl alcohol (<em>alcol etilico</em>), wine, rum, liqueurs, brandy, and ethanol used as flavor carriers or preservatives in baked goods (e.g., <em>tramezzini</em>, bread, cakes).</li><li><strong>Allowed (Halal):</strong> Naturally fermented vinegars (<em>aceto di vino</em>, <em>aceto balsamico</em>, cider vinegar), sugar alcohols/polyols (such as sorbitol, maltitol, xylitol, erythritol), and non-food cetyl/stearyl alcohols.</li></ul>",
        halal_faq_q9: "What about E471 (Mono- and Diglycerides of Fatty Acids)?",
        halal_faq_a9: "E471 and related emulsifiers (E472a&ndash;f) can be synthesized from plant oils or animal fats. Unless the label specifies <strong>&ldquo;100% vegetale&rdquo;</strong> (vegetable origin), it will be marked as <strong>Mashbuh</strong> (doubtful).",
        halal_faq_cat5: "6. Troubleshooting & Limitations",
        halal_faq_q10: "Why does the scanner say &ldquo;Product Not Listed / Da Verificare&rdquo;?",
        halal_faq_a10: "The database relies on Open Food Facts and ASM's verified database. If a brand or generic store product has not been registered yet, switch to the <strong>Ingredients</strong> tab, snap a photo of the ingredients list, or paste the text directly.",
        halal_faq_q11: "What should I do if the AI misread an ingredient photo?",
        halal_faq_a11: "<ul><li>Ensure the packaging text is well-lit, flat, and in sharp focus without glare.</li><li>If text was missed, tap <strong>&ldquo;Paste text&rdquo;</strong> and copy the ingredients directly.</li><li>Use the <strong>🚩 &ldquo;Think result is incorrect? Flag for review&rdquo;</strong> button on the result card to submit a quick note to the ASM administration team.</li></ul>",
        halal_faq_q12: "Can I suggest new products or get help with complex ingredients?",
        halal_faq_a12: "Yes! You can:<ul><li>Flag any product directly within the scanner results for review.</li><li>Join the <strong>Halal Scanner WhatsApp Group</strong> via the button below the scanner.</li><li>Use the <strong>&ldquo;Ask an Imam&rdquo;</strong> link on the page to submit complex dietary inquiries to scholars.</li></ul>",
        halal_status_certified: "Certified Halal",
        halal_status_halal: "Halal (No Haram Ingredients Found)",
        halal_status_mashbuh: "Doubtful / Mashbuh",
        halal_status_haram: "Haram / Non-Halal",
        halal_brand_label: "Brand:",
        halal_ing_list_title: "Ingredients List:",

        // Student Support / Ask an Imam Page
        support_heading: "Student Support",
        support_sub: "We are here for you. Whether you need help or have a question.",
        support_card_title: "\"Ask an Imam\"",
        support_card_desc: "Have a question about Fiqh, personal struggles, or campus life? Submit it below, and our affiliated local scholar will answer it privately.",
        support_topic_label: "Topic",
        support_topic_placeholder: "Select Topic...",
        support_topic_prayer: "Prayer & Worship",
        support_topic_halal: "Halal & Haram",
        support_topic_relationships: "Relationships & Marriage",
        support_topic_mental: "Mental Health & Stress",
        support_topic_other: "Other",
        support_q_label: "Your Question",
        support_q_ph: "Describe your question in detail...",
        support_email_label: "Email (Required if Phone number is empty)",
        support_phone_label: "Phone Number (Required if Email is empty)",
        support_submit_btn: "Submit Question",
        support_success_msg: "Your question has been submitted successfully! The Imam will review it.",
        support_error_contact: "Please provide either an email or a phone number so the Imam can get back to you.",

        // Photo Gallery Page
        gallery_heading: "Media Gallery",
        gallery_sub: "Memories from our past events, halaqas, and community gatherings.",
        gallery_loading: "Loading gallery...",
        gallery_recordings_heading: "Halaqa Recordings",
        gallery_recordings_sub: "Would like to see more pictures? Visit our Google Drive archive.",
        gallery_onedrive_btn: "Visit our Google Drive",

        // Jumu'ah Page
        jumuah_heading: "Jumu'ah Prayers",
        jumuah_map_cta_btn: "🗺️ Prayer &amp; Mosque Map &darr;",
        jumuah_ayah_trans: "O you who have believed, when [the adhan] is called for the prayer on the day of Jumu'ah (Friday), then proceed to the remembrance of Allah and leave trade. That is better for you, if you only knew. (Quran 62:9)",
        jumuah_details_prefix: "Prayer Details for",
        jumuah_bovisa_title: "Bovisa Campus",
        jumuah_bovisa_loc: "Building 24 level -1, Bovisa Campus",
        jumuah_arrive_early: "Please arrive early to secure a spot.",
        jumuah_unimi_title: "Unimi Building",
        jumuah_unimi_loc: "Room 300 Unimi Building",
        jumuah_sunnah_heading: "Sunnahs of Friday",
        jumuah_sunnah_ghusl: "<strong>Ghusl (غسل):</strong> Performing the ritual bath before heading to the prayer.",
        jumuah_sunnah_clothes: "<strong>Clean Clothes:</strong> Wearing your best and cleanest clothes.",
        jumuah_sunnah_perfume: "<strong>Perfume:</strong> Applying perfume (for men).",
        jumuah_sunnah_siwak: "<strong>Siwak (سواك):</strong> Using the miswak to clean your teeth.",
        jumuah_sunnah_kahf: "<strong>Surah Al-Kahf (سورة الكهف):</strong> Reciting Surah Al-Kahf during the day or the night before.",
        jumuah_sunnah_salawat: "<strong>Prayer on the Prophet (الصلاة على النبي ﷺ):</strong> Sending abundant blessings upon the Prophet Muhammad (PBUH).",
        jumuah_sunnah_dua: "<strong>Dua'a (الدعاء):</strong> Making earnest supplications, especially during the 'hour of acceptance'.",

        // Map Section on Jumu'ah Page
        map_badge: "Campus & Milan Guide",
        map_heading: "Locations & Mosques Map",
        map_sub: "Interactive guide to all university prayer spaces and prominent mosques in Milan. Click any location card or pin to see room video guides, Jumu'ah availability, or open 1-click GPS navigation in Google Maps.",
        map_filter_all: "📍 All",
        map_filter_campus: "🎓 Campus",
        map_filter_mosque: "🕌 Mosques",
        map_legend_campus: "Campus Room",
        map_legend_mosque: "Milan Mosque",
        map_btn_video: "▶ Video Guide",
        map_badge_jumuah: "Jumu'ah Available",
        map_badge_mosque: "Mosque & Jumu'ah",
        map_badge_daily: "Daily Prayers Only",

        // Event Registration Form
        events_reg_heading: "Event Registration & Application",
        events_reg_sub: "Reserve your spot by filling out your attendee details below.",
        events_selected_label: "Selected Event",
        events_step1_title: "Choose Event",
        events_select_label: "Which event are you attending? *",
        events_step2_title: "Attendee Information",
        events_name_label: "Full Name *",
        events_email_label: "Email Address *",
        events_phone_label: "Phone Number / WhatsApp *",
        events_phone_hint: "Used for WhatsApp group coordination and day-of reminders.",
        events_matricola_label: "Polimi Matricola (Student ID)",
        events_guest_checkbox: "I am not a Polimi student (External Guest / Friend)",
        events_step3_title: "Event Details & Dietary Preferences",
        events_dietary_label: "Dietary Requirements & Allergies (for meals/Iftar)",
        dietary_opt_none: "No special dietary restrictions (Halal standard)",
        dietary_opt_veg: "Vegetarian",
        dietary_opt_vegan: "Vegan",
        dietary_opt_celiac: "Gluten-Free / Celiac",
        dietary_opt_nut: "Nut / Peanut Allergy",
        dietary_opt_other: "Other (please specify in notes below)",
        events_emergency_label: "Emergency Contact (for hikes & outdoor sports)",
        events_notes_label: "Special Notes, Questions, or Carpooling Offers",
        events_free_title: "100% Free Event Registration!",
        events_free_desc: "This event is organized with free entry for all students and community members. Reserve your place below.",
        events_submit_btn: "🎟️ Confirm & Reserve My Spot",
        events_success_title: "Registration Confirmed!",
        events_success_sub: "Alhamdulillah! We have secured your spot for the event.",
        events_summary_event: "Event",
        events_register_another: "Register Another Person",
        events_back_btn: "Back to All Events",

        // Event Registration Wizard (Separate Page)
        event_reg_badge: "Official Event Application",
        event_reg_title: "Event Application & Registration",
        event_reg_subtitle: "Step-by-step registration for upcoming ASM campus halaqas, Iftars, hikes, and workshops.",
        event_step1_label: "Select Event",
        event_step2_label: "Attendee Info",
        event_step3_label: "Membership & Pricing",
        event_step4_label: "Logistics",
        event_step5_label: "Review & Submit",
        event_step1_heading: "Step 1: Choose Your Event",
        event_step1_desc: "Select which event, hike, or gathering you would like to attend.",
        event_select_prompt: "Select an Event to Register: *",
        event_back_to_list: "← Back to Events",
        event_btn_continue: "Continue to Attendee Info →",
        event_step2_heading: "Step 2: Attendee Information",
        event_step2_desc: "Tell us who is attending this event.",
        event_name_label: "Full Name *",
        event_email_label: "Email Address *",
        event_email_hint: "We will send your event confirmation and pass here.",
        event_phone_label: "Phone Number / WhatsApp *",
        event_phone_hint: "Used for day-of reminders and joining the event WhatsApp group.",
        event_origin_country_label: "Country of Origin *",
        event_origin_country_hint: "Where are you from? (helps us celebrate our community's diversity)",
        event_btn_prev: "← Back",
        event_btn_continue_pricing: "Next: Membership & Pricing →",
        event_step3_heading: "Step 3: Membership Status & Price",
        event_step3_desc: "ASM members enjoy discounted or free entry to our campus activities.",
        event_member_question: "Are you an official ASM Member for the 2025/2026 academic year? *",
        event_tier_member_title: "Yes, I am an ASM Member",
        event_tier_member_desc: "You registered for student membership and hold an active membership.",
        event_tier_non_title: "Non-Member / External Guest",
        event_tier_non_desc: "Open to all Politecnico students, friends, and community guests.",
        event_matricola_label: "Polimi Matricola (Student ID) *",
        event_guest_toggle: "I am not a Polimi student (External Guest / Non-Student)",
        event_btn_continue_logistics: "Next: Logistics & Dietary →",
        event_step4_heading: "Step 4: Dietary Needs & Emergency Logistics",
        event_step4_desc: "Help us prepare food portions, safety measures, and logistics.",
        event_dietary_label: "Dietary Requirements & Allergies (for meals/Iftar)",
        event_emergency_label: "Emergency Contact Name & Phone (recommended for hikes & sports)",
        event_notes_label: "Special Notes, Questions, or Carpooling Offers",
        event_btn_continue_review: "Review & Confirm →",
        event_step5_heading: "Step 5: Review Before Submitting",
        event_step5_desc: "Your registration is not complete yet — check your details below and press Submit to finish.",
        summary_event: "Event",
        summary_datetime: "Date & Time",
        summary_location: "Location",
        summary_attendee: "Attendee",
        summary_origin_country: "Country of Origin",
        summary_contact: "Contact",
        summary_membership: "Membership Tier",
        summary_price_due: "Total Contribution Due",
        event_free_banner_title: "100% Free Event Registration!",
        event_free_banner_desc: "This event has zero entry fee for you. Click Confirm below to lock in your attendee reservation.",
        event_btn_submit: "🎟️ Confirm & Complete Registration",
        event_consent_text: "I accept the <strong>ASM Statute</strong> and give my consent to the processing of personal data for association activities in accordance with European GDPR & Italian privacy regulations. *",
        event_err_consent: "Please accept the Statute and GDPR privacy consent to complete your application.",
        event_success_title: "Registration Confirmed!",
        event_success_sub: "Alhamdulillah! Your spot has been secured. We look forward to seeing you.",
        ticket_title: "Your Entry Ticket",
        ticket_hint: "Show this QR code at the entrance to check in. We have also emailed it to you.",
        ticket_open_btn: "Open ticket page",
        ticket_save_gallery_btn: "Save to Gallery",
        ticket_saved_toast: "Ticket picture saved!",
        ticket_already_note: "You are already registered for this event. We have re-sent your ticket to your email.",
        ticket_page_title: "Your Event Ticket",
        ticket_page_hint: "Show this QR code at the entrance. Increase your screen brightness for faster scanning.",
        ticket_save_btn: "Save QR image",
        ticket_loading: "Loading your ticket...",
        ticket_not_found: "Ticket not found. Please use the link from your confirmation email.",
        ticket_checked_in: "Checked in. Enjoy the event!",
        ticket_cancelled: "This registration was cancelled.",
        ticket_personal_note: "This ticket is personal. Please do not share it.",
        ticket_label_event: "Event",
        ticket_label_when: "When",
        ticket_label_where: "Where",
        ticket_label_type: "Ticket",
        ticket_label_payment: "Payment",
        event_register_another: "Register Another Person",
        event_back_to_events: "Back to All Events",
        events_portal_cta_title: "Ready to Join an Event?",
        events_portal_cta_desc: "Registration is completed through our dedicated step-by-step application portal. Browse all upcoming sessions, check membership tier discounts, and secure your spot online.",
        events_open_portal_btn: "Open Event Application Portal →"
    },
    it: {
        nav_home: "Home",
        nav_events: "Eventi",
        nav_events_campus: "Eventi Campus",
        nav_sub_events_campus: "Halaqa, workshop e incontri",
        nav_events_islamic: "Date Islamiche",
        nav_sub_events_islamic: "Ramadan, Eid e Arafah",
        nav_ticket: "Il Mio Biglietto",
        nav_sub_ticket: "QR salvati e ricerca",
        nav_prayer: "Preghiera",
        nav_prayer_daily: "Orari Quotidiani",
        nav_sub_prayer_daily: "5 preghiere a Milano",
        nav_prayer_jumuah: "Turni Jumu'ah",
        nav_sub_prayer_jumuah: "Orari Bovisa e Leonardo",
        nav_prayer_mosques: "Mappa Moschee",
        nav_sub_prayer_mosques: "Sale di preghiera vicine",
        nav_qibla: "Bussola Qibla",
        nav_sub_qibla: "124° SE da Milano",
        nav_tools: "Strumenti",
        nav_community: "Comunità",
        nav_halal: "Scanner Halal",
        nav_sub_halal: "Barcode e ingredienti",
        nav_support: "Chiedi all'Imam",
        nav_sub_support: "Domande riservate",
        nav_gallery: "Galleria",
        nav_sub_gallery: "Foto e ricordi",
        nav_sub_about: "Missione e direttivo",
        nav_sub_contact: "Email, social e telefono",
        nav_jumuah: "Preghiera",
        nav_adhkar: "Adhkar",
        nav_sub_adhkar: "Hisn al-Muslim e dua",
        nav_quran: "Corano Irtaqi",
        nav_sub_quran: "Piattaforma interattiva",
        nav_join: "Unisciti a noi",
        nav_admin: "Amministrazione",
        home_view_all_prayers: "Vedi tutti i 5 orari di Milano →",
        events_ticket_shortcut: "Hai già un biglietto? Apri Il Mio Biglietto",
        seg_events_campus: "Eventi Campus",
        seg_events_islamic: "Date Islamiche",
        seg_prayer_daily: "Quotidiano",
        seg_prayer_jumuah: "Jumu'ah",
        seg_prayer_mosques: "Moschee",
        seg_ramadan_schedule: "Orari",
        seg_ramadan_khatam: "Khitmah",
        seg_ramadan_checklist: "Checklist",
        seg_ramadan_guide: "Guida",
        contact_fab_email: "Email",
        contact_fab_phone: "Telefono",
        footer_copyright: "&copy; 2026 Politecnico di Milano, Associazione Studenti Musulmani.<br> Tutti i diritti riservati.",
        footer_privacy: "Informativa sulla Privacy",
        footer_terms: "Termini e Condizioni",
        footer_cookies: "Informativa sui Cookie",
        cookie_banner_title: "Salam! Solo Biscotti Halal 🍪",
        cookie_banner_desc: "Serviamo solo biscotti halal: memoria tecnica essenziale per il sito e analisi facoltative per migliorare i servizi agli studenti. Accetta o rifiuta quando vuoi nella nostra",
        cookie_banner_link: "Informativa sui Cookie",
        cookie_btn_accept: "Accetta Tutti",
        cookie_btn_decline: "Rifiuta Non Essenziali",
        pwa_install_btn: "Installa App",
        pwa_banner_title: "Installa l'App ASM Polimi",
        pwa_banner_desc: "Accesso rapido a orari di preghiera, Jumu'ah e Halal Scanner.",
        pwa_banner_cta: "Installa",
        pwa_modal_title: "Installa l'App ASM Polimi",
        pwa_modal_intro: "Aggiungi ASM Polimi alla schermata Home per un accesso rapido anche offline:",
        pwa_modal_ios_step1: "Tocca il pulsante <strong>Condividi</strong> (<span style=\"font-weight:700;\">⎋</span>) nella barra di Safari (o il menu del browser <strong>⋮</strong>).",
        pwa_modal_ios_step2: "Scorri verso il basso e seleziona <strong>Aggiungi alla schermata Home</strong>.",
        pwa_modal_ios_step3: "Tocca <strong>Aggiungi</strong> in alto a destra per completare.",
        pwa_modal_android_note: "Su Android Chrome / Edge puoi anche aprire il menu del browser (⋮) e scegliere <strong>Installa app</strong>.",
        pwa_modal_close: "Ho capito",
        pwa_installed_toast: "App ASM Polimi installata!",

        qibla_title: "Bussola Direzione Qibla (Milano)",
        qibla_city_sub: "Milano, Italia &bull; 45.46° N, 9.19° E &bull; ~3.820 km",
        qibla_sensor_text: "Allinea il telefono finché la Kaaba 🕋 non punta in alto.",
        qibla_close_btn: "Chiudi Bussola",
        qibla_recalibrate: "Reimposta / Calibra",
        qibla_calib_hint: "💡 Tieni il telefono piatto o muovilo a forma di <strong>8</strong> se la direzione devia.",

        hero_prayer_prefix: "Prossima a Milano:",
        hero_islamic_event_prefix: "",
        ramadan_bar_guide: "Guida al Ramadan →",
        ramadan_suhoor_label: "Suhoor (Fajr):",
        ramadan_iftar_label: "Iftar (Maghrib):",
        ramadan_link_calendar: "📅 Calendario 30 Giorni",
        ramadan_link_khatam: "📖 Tracker Khitmah",
        ramadan_link_duas: "🤲 Dua del Ramadan",
        study_mode_off: "Modalità Studio",
        study_mode_on: "Modalità Studio: ON",
        study_panel_title: "Modalità Studio",
        study_settings: "Impostazioni",
        study_fullscreen: "Schermo Intero",
        study_dua_btn: "Dua'a",
        study_dua_open_page: "Dua'a Page",
        study_clockonly_btn: "Solo orologio",
        study_set_focus: "Studio (min)",
        study_set_break: "Pausa (min)",
        study_set_prayer_warn: "Avviso Preghiera",
        study_set_theme: "Tema",
        study_set_chime_sound: "Suono Avviso",
        study_set_chime: "Suono dolce alla preghiera e fine timer",
        study_set_autobreak: "Avvia automaticamente la pausa a fine studio",
        study_set_show_prayers: "Mostra barra orari preghiere di Milano",
        study_set_extra_dim: "Attenua dopo 45 s di inattivitÃ ",
        study_set_extra_dim_level: "Livello di attenuazione",
        study_set_longbreak: "Pausa Lunga (min)",
        study_set_longevery: "Pausa Lunga Dopo",
        study_set_font: "Carattere Orologio",
        study_set_size: "Dimensione Orologio",
        study_set_progress: "Stile Progresso",
        study_set_clock_orient: "Orientamento Orologio",
        study_set_accent: "Colore Principale",
        study_sec_timings: "⏱️ Tempi e Studio",
        study_sec_style: "🎨 Tema, Suono e Orologio",
        study_prayer_aware_note: "🕌 Ti avvisa delicatamente prima della prossima preghiera a Milano.",
        hero_title: "Benvenuto nella tua comunità.",
        hero_subtitle: "Promuoviamo la fede, la fratellanza e l'eccellenza al Politecnico di Milano.",
        dock_about: "Chi Siamo",
        dock_member: "Diventa Socio",
        dock_events: "Prossimi Eventi",
        dock_prayer: "Preghiera",
        dock_hijri: "Eventi Islamici",
        dock_halal: "Scanner Halal",
        dock_support: "Chiedi all'Imam",
        dock_quran: "Corano Irtaqi",
        dock_contact: "Contattaci",

        hijri_badge: "Prossimi Eventi",
        hijri_heading: "Principali Eventi Islamici",
        hijri_subhead: "Le principali celebrazioni e festività islamiche dell'anno accademico.",
        hijri_today_label: "Data Hijri di Oggi",
        hijri_phase_label: "Fase Lunare Attuale",
        hijri_scroll_hint: "👈 Scorri orizzontalmente per vedere tutti gli eventi 👉",
        hijri_sighting_note: "🌙 I mesi seguono l'avvistamento della luna crescente (Hilal). Le date possono variare di &plusmn;1 giorno.",
        hijri_explorer_btn: "Esplora i 12 Mesi del Calendario Islamico",
        event_ramadan_badge: "Mese Sacro del Digiuno",
        event_ramadan_title: "Ramadan",
        event_ramadan_desc: "Il mese sacro del digiuno dall'alba al tramonto, lettura del Corano, preghiere notturne di Taraweeh e cene comunitarie di Iftar.",
        event_eid_fitr_badge: "Festa della Fine del Digiuno",
        event_eid_fitr_title: "Eid al-Fitr",
        event_eid_fitr_desc: "La gioiosa festa che celebra il completamento del Ramadan con la preghiera mattutina comunitaria, la carità (Zakat) e momenti conviviali.",
        event_arafah_badge: "Culmine del Pellegrinaggio",
        event_arafah_title: "Giorno di Arafah",
        event_arafah_desc: "Il giorno più sacro dell'anno islamico. I pellegrini si raccolgono sul monte Arafat. Il digiuno è fortemente raccomandato per chi non è in Hajj.",
        event_eid_adha_badge: "Festa del Sacrificio",
        event_eid_adha_title: "Eid al-Adha",
        event_eid_adha_desc: "Celebra la devozione e il sacrificio del Profeta Abramo (Ibrahim AS). Si festeggia con la preghiera dell'Eid, carità e banchetti comunitari.",
        event_learn_more: "Scopri di più →",

        ayah_shuffle_btn: "Altra Ayah",
        ayah_copy_btn: "Copia Ayah",
        ayah_loading: "Caricamento del versetto del giorno...",
        ayah_surah_prefix: "Sura",
        ayah_copied_toast: "Versetto e traduzione copiati negli appunti! 📋",
        ayah_copied_btn: "Copiato!",
        dua_tab_ayah: "Ayah del Giorno",
        dua_tab_adhkar: "Adhkar Quotidiani",
        dua_tab_exams: "Prima degli Esami",
        adhkar_morning: "Mattina",
        adhkar_evening: "Sera",
        adhkar_reset: "Azzera Contatori",
        adhkar_open_full: "Apri la Pagina Completa degli Adhkar →",
        dua_exams_intro: "Dua'a autentiche dal Corano e dalla Sunnah per conoscenza utile, chiarezza, facilità e serenità prima di studiare o sostenere un esame.",

        about_heading: "Chi Siamo",
        mission_heading: "La Nostra Missione",
        mission_text: "L'Associazione Studenti Musulmani (ASM) si impegna a promuovere una comunità accogliente e attiva per gli studenti musulmani dell'ateneo. Il nostro obiettivo è supportare i membri nel conciliare il percorso accademico con la crescita spirituale, favorendo un ambiente inclusivo aperto al dialogo e alla comprensione reciproca.",
        what_we_do_heading: "Cosa Facciamo",
        what_we_do_spiritual: "<strong>Spiritualità:</strong> Halaqa settimanali, preghiere quotidiane e preghiera comunitaria del Venerdì (Jumu'ah).",
        what_we_do_social: "<strong>Socialità:</strong> Incontri di fratellanza, cene comunitarie e serate ricreative.",
        what_we_do_service: "<strong>Volontariato:</strong> Progetti di utilità sociale e raccolte fondi di beneficenza.",
        what_we_do_education: "<strong>Cultura:</strong> Settimana di Consapevolezza Islamica, conferenze con ospiti e workshop formativi.",
        about_community_photo: "Foto della Comunità",

        events_heading: "Eventi in Evidenza",
        events_subhead: "Rimani aggiornato su conferenze, incontri e attività della nostra associazione.",
        events_loading: "Caricamento eventi in corso...",
        events_empty: "Nessun evento programmato al momento.",
        events_cta_all: "👉 Vedi Tutti gli Eventi e Iscriviti",
        events_cta_gallery: "📸 Esplora la Galleria Fotografica",

        prayer_heading: "Orari delle Preghiere Quotidiane",
        prayer_date_loading: "Caricamento data...",
        prayer_fajr: "Fajr",
        prayer_dhuhr: "Dhuhr",
        prayer_asr: "Asr",
        prayer_maghrib: "Maghrib",
        prayer_isha: "Isha",
        prayer_next_prefix: "Prossima Preghiera:",
        prayer_time_now: "Adesso",
        prayer_time_soon: "A breve",
        prayer_time_in_prefix: "tra",
        prayer_jumuah_btn: "Info Jumu'ah & Mappa Preghiere",

        services_badge: "Servizi per gli Studenti",
        services_heading: "Servizi per Studenti e Supporto",
        services_subhead: "Servizi essenziali pensati per supportare la tua vita universitaria, la fede e il benessere al Politecnico di Milano.",
        service_halal_category: "Alimentazione e Spesa",
        service_halal_title: "Scanner Prodotti Halal",
        service_halal_desc: "Hai dubbi su snack, cibi della mensa o prodotti del supermercato a Milano? Il nostro scanner verifica i codici a barre su oltre 500.000 prodotti con la fotocamera, evidenziando additivi non halal, gelatina di maiale e alcol in pochi secondi.",
        service_halal_pt1: "📷 Scansione rapida codici a barre da fotocamera",
        service_halal_pt2: "🏷️ Ricerca nei database italiani e globali",
        service_halal_pt3: "⚠️ Rilevamento automatico di additivi e codici E",
        service_halal_btn: "Apri Scanner Halal &rarr;",
        service_imam_category: "Supporto Religioso e Personale",
        service_imam_title: "Chiedi all'Imam",
        service_imam_desc: "Hai domande sulle preghiere quotidiane, il digiuno durante la sessione d'esami, le relazioni o questioni personali? Invia la tua richiesta in totale riservatezza per ricevere una guida autentica da studiosi locali qualificati.",
        service_imam_pt1: "🔒 Riservato e privato al 100%",
        service_imam_pt2: "📖 Risposte verificate basate sul Fiqh islamico",
        service_imam_pt3: "🎓 Adattato alla realtà degli studenti a Milano",
        service_imam_btn: "Chiedi all'Imam &rarr;",

        board_heading: "Il Consiglio Direttivo",
        role_president: "Presidente",
        role_vicepresident: "Vice Presidente",
        role_secretary: "Segretario",
        role_treasurer: "Tesoriere",
        role_advisor: "Consigliere",

        contact_heading: "Mettiti in Contatto",
        contact_info_title: "Informazioni di Contatto",
        contact_info_sub: "Hai domande o vuoi collaborare con noi? Scrivici!",
        contact_email_label: "Email:",
        contact_email_send: "Invia Email",
        contact_paypal_label: "Email PayPal:",
        contact_bank_label: "Bonifico Bancario:",
        contact_name_label: "Intestatario:",
        contact_iban_label: "IBAN:",
        contact_follow_title: "Seguici sui Social",
        contact_follow_sub: "Resta connesso con annunci, incontri e iniziative su tutti i nostri canali:",
        contact_send_email: "Invia Email",
        summary_email: "Email",
        summary_phone: "Telefono",

        form_join_title: "Iscriviti alla Mailing List",
        form_name_label: "Nome e Cognome",
        form_name_placeholder: "es. Huthayfah Samir",
        form_email_label: "Email Universitaria",
        form_email_placeholder: "nome.cognome@mail.polimi.it",
        form_year_label: "Anno Previsto di Laurea",
        form_year_placeholder: "Seleziona Anno...",
        form_year_grad: "Studente Laureato / Master",
        gdpr_notice_header: "Informativa sulla Privacy e Protezione Dati",
        gdpr_notice_text: "<strong>ASM Politecnico di Milano</strong> tratta i tuoi dati personali (nome, email, anno) esclusivamente per inviare newsletter associative, aggiornamenti sugli eventi, orari di preghiera e iniziative formative ai sensi del <strong>Regolamento UE 2016/679 (GDPR)</strong>. I tuoi dati sono conservati in sicurezza e non ceduti a terzi.",
        gdpr_details_btn: "Leggi l'Informativa Privacy Completa (Art. 13 GDPR) &rarr;",
        gdpr_consent_text: "Acconsento al trattamento dei miei dati personali da parte di ASM POLIMI per ricevere comunicazioni e aggiornamenti sulle iniziative associative secondo l'<a href=\"#privacy-notice-modal\" class=\"open-privacy-modal-btn\" style=\"color: var(--color-primary); text-decoration: underline; font-weight: 600;\">Informativa Privacy</a>. <span class=\"required-star\">*</span>",
        form_subscribe_btn: "Iscriviti",
        form_trust_badge: "Nessuno spam. Cancellati in qualsiasi momento con un clic o via email.",

        gdpr_modal_title: "Informativa Privacy e Diritti GDPR",
        gdpr_art1_title: "1. Titolare del Trattamento",
        gdpr_art1_body: "Il Titolare del Trattamento è l'<strong>Associazione Studenti Musulmani - Politecnico di Milano (ASM POLIMI)</strong>, con sede e attività presso il Politecnico di Milano (Piazza Leonardo da Vinci 32, 20133 Milano, Italia). Per qualsiasi domanda o esercizio dei diritti sui dati personali, puoi contattare il responsabile privacy all'indirizzo: <a href=\"mailto:info@asmpolimi.it\" style=\"color: var(--color-primary); font-weight: 600; text-decoration: underline;\">info@asmpolimi.it</a> oppure <a href=\"mailto:asm.polimi@gmail.com\" style=\"color: var(--color-primary); font-weight: 600; text-decoration: underline;\">asm.polimi@gmail.com</a>.",
        gdpr_art2_title: "2. Categorie di Dati Raccolti",
        gdpr_art2_body: "In occasione dell'iscrizione alla mailing list, raccogliamo: nome e cognome, indirizzo email universitario e anno previsto di laurea (facoltativo).",
        gdpr_art3_title: "3. Finalità e Base Giuridica del Trattamento",
        gdpr_art3_body: "I tuoi dati personali sono raccolti e trattati unicamente al fine di inviare comunicazioni informative riguardanti le attività di ASM POLIMI, inclusi i luoghi e gli orari della preghiera comunitaria del Venerdì (Jumu'ah), guide accademiche, eventi culturali, workshop, aggiornamenti sui servizi Halal e avvisi per il benessere studentesco. La base giuridica del trattamento è il tuo consenso esplicito e liberamente prestato ai sensi dell'<strong>Articolo 6, paragrafo 1, lettera a) del Regolamento Generale sulla Protezione dei Dati (GDPR - Regolamento UE 2016/679)</strong>.",
        gdpr_art4_title: "4. Archiviazione, Sicurezza e Terze Parti",
        gdpr_art4_body: "I dati sono archiviati in modo sicuro su server protetti e database crittografati. Non vendiamo, cediamo, diffondiamo né trasferiamo i tuoi dati a soggetti terzi con finalità commerciali o extra-UE. L'accesso è riservato esclusivamente ai membri autorizzati del Consiglio Direttivo di ASM POLIMI per la gestione delle comunicazioni.",
        gdpr_art5_title: "5. Periodo di Conservazione",
        gdpr_art5_body: "I dati saranno conservati per l'intera durata della tua iscrizione alla mailing list, ovvero fino all'eventuale revoca del consenso. A seguito della richiesta di cancellazione, i dati saranno eliminati definitivamente dai registri attivi entro 7 giorni.",
        gdpr_art6_title: "6. I Tuoi Diritti ai sensi del GDPR",
        gdpr_art6_intro: "Ai sensi degli Articoli da 15 a 22 del GDPR, hai il diritto di:",
        gdpr_right_access: "<strong>Accesso:</strong> Ottenere la conferma del trattamento dei tuoi dati e richiederne copia.",
        gdpr_right_rect: "<strong>Rettifica:</strong> Richiedere la correzione tempestiva di dati inesatti o incompleti.",
        gdpr_right_erase: "<strong>Cancellazione (\"Diritto all'Oblio\"):</strong> Chiedere l'eliminazione totale dei tuoi dati dai nostri sistemi.",
        gdpr_right_withdraw: "<strong>Revoca del Consenso:</strong> Revocare il consenso prestato in qualsiasi momento senza pregiudicare la liceità del trattamento precedente.",
        gdpr_right_complaint: "<strong>Reclamo all'Autorità:</strong> Proporre reclamo all'autorità di controllo competente (in Italia: <em>Garante per la protezione dei dati personali</em> - <a href=\"https://www.garanteprivacy.it\" target=\"_blank\" rel=\"noopener noreferrer\" style=\"color: var(--color-primary); text-decoration: underline;\">garanteprivacy.it</a>).",
        gdpr_modal_close: "Ho Capito e Chiudi",

        // Events Page
        events_page_heading: "Eventi in Evidenza",
        events_page_sub: "Rimani aggiornato su halaqat, incontri e attività della nostra associazione.",
        events_reg_heading: "Iscriviti a un Evento",
        events_reg_sub: "Prenota il tuo posto compilando il modulo sottostante.",
        events_open_tab_btn: "📋 Apri Modulo in una Nuova Scheda",
        events_empty_msg: "Nessun evento in programma al momento. Torna a trovarci presto!",
        events_date_tbd: "Data da definire",
        events_untitled: "Evento Senza Titolo",

        // Halal Scanner Page
        halal_page_heading: "Scanner Prodotti Halal",
        halal_page_sub: "Verifica istantaneamente i prodotti tramite scansione codice a barre, analisi foto etichetta (OCR) o controllo ingredienti.",
        halal_header_badge: "Lettura Ottica IA e Regole Halal Verificate",
        halal_feat_barcode: "Ricerca Barcode",
        halal_feat_ai: "OCR Foto con IA",
        halal_feat_rules: "Linee Guida Islamiche Verificate",
        halal_tab_cam: "📷 Scansione Fotocamera",
        halal_tab_barcode: "Codice a Barre",
        halal_tab_visual: "📸 Scansiona Etichetta",
        halal_tab_ingredients: "Ingredienti",
        halal_barcode_camera: "Fotocamera",
        halal_barcode_manual: "Manuale",
        halal_ingredients_photo: "Foto Etichetta",
        halal_ingredients_manual: "Incolla Testo",
        halal_visual_instruction: "Scatta una foto della lista ingredienti sulla confezione o carica un'immagine. L'IA viene utilizzata esclusivamente per leggere ed estrarre gli ingredienti, che vengono poi verificati e classificati dal nostro sistema.",
        halal_visual_free_note: "Quota giornaliera gratuita al 100%",
        halal_visual_active: "Scansioni IA Gratuite Attive",
        halal_visual_drag_title: "Scatta una foto o carica l'immagine",
        halal_visual_drag_sub: "Assicurati che il testo degli ingredienti sia ben illuminato e a fuoco.",
        halal_btn_take_photo: "Scatta Foto",
        halal_btn_capture_now: "Scatta Ora",
        halal_btn_cancel: "Annulla",
        halal_btn_choose_image: "Scegli Immagine",
        halal_btn_analyze_photo: "Analizza Ingredienti con IA",
        halal_btn_retake: "Riscatta / Cambia",
        halal_visual_analyzing: "Lettura ingredienti con l'IA...",
        halal_visual_analyzing_sub: "Estrazione del testo della confezione, additivi e codici E",
        halal_visual_quota_exceeded: "Limite giornaliero gratuito per le scansioni visive raggiunto (si azzera alle 00:00 UTC). Puoi incollare il testo manualmente nell'Analisi Ingredienti.",
        halal_visual_no_text: "Nessun testo degli ingredienti leggibile rilevato in questa foto. Riprova con un'illuminazione migliore o incolla il testo manualmente.",
        halal_cam_instruction: "Inquadra il codice a barre con la fotocamera per eseguire la scansione automatica.",
        halal_cam_start: "Avvia Fotocamera",
        halal_cam_stop: "Ferma Fotocamera",
        halal_barcode_label: "Codice a Barre Prodotto (Numero EAN/UPC)",
        halal_barcode_ph: "es. 20305062",
        halal_barcode_btn: "Cerca Prodotto",
        halal_ing_instruction: "Incolla la lista degli ingredienti di qualsiasi prodotto qui sotto. Il nostro sistema evidenzierà eventuali sostanze Haram o dubbie (Mashbuh).",
        halal_ing_label: "Testo Ingredienti",
        halal_ing_ph: "Incolla qui l'elenco degli ingredienti...",
        halal_ing_btn: "Analizza Ingredienti",
        halal_querying: "Interrogazione del database in corso...",
        halal_auto_agree_prefix: "Utilizzando lo Scanner Halal, accetti automaticamente i nostri",
        halal_auto_agree_link: "Termini Legali e Disclaimer dello Scanner Halal",
        halal_legal_title: "Informativa Legale e Privacy",
        halal_legal_agree: "<strong>Accettazione Automatica:</strong> Utilizzando lo Scanner Halal, la Scansione Fotocamera o l'Analisi Ingredienti, accetti automaticamente questi termini, i nostri <a href='/terms' style='color: #1e40af; text-decoration: underline; font-weight: 700;'>Termini e Condizioni</a> e l'<a href='/privacy' style='color: #1e40af; text-decoration: underline; font-weight: 700;'>Informativa sulla Privacy</a>.",
        halal_legal_p1_title: "Solo Supporto Informativo:",
        halal_legal_p1_desc: "Questo strumento è un supporto informativo gestito da volontari e non costituisce parere religioso formale (fatwa), analisi di laboratorio o certificazione Halal ufficiale.",
        halal_legal_p2_title: "Prevalenza dell'Etichetta Fisica:",
        halal_legal_p2_desc: "I produttori modificano frequentemente le ricette senza variare il codice a barre. Verifica sempre l'elenco degli ingredienti stampato sulla confezione fisica.",
        halal_legal_p3_title: "Privacy e Flusso Fotocamera:",
        halal_legal_p3_desc: "La scansione tramite fotocamera avviene al 100% in locale nel browser. Nessuna foto, video o immagine viene registrata, salvata o inviata a server esterni.",
        halal_legal_p4_title: "Limitazione di Responsabilità:",
        halal_legal_p4_desc: "ASM POLIMI declina ogni responsabilità per eventuali discrepanze alimentari, religiose o sanitarie derivanti da banche dati esterne (Open Food Facts) o modifiche dei produttori.",

        halal_ask_imam_cta: "Chiedi all'Imam",
        halal_whatsapp_group_cta: "Gruppo Halal Scanner",

        // Halal Scanner FAQ
        halal_faq_title: "❓ Scanner Prodotti Halal — Domande Frequenti (FAQ)",
        halal_faq_sub: "Tutto ciò che devi sapere sul processo di verifica, la lettura ottica tramite IA e i criteri di classificazione Halal.",
        halal_faq_cat1: "1. Generale e Scopo",
        halal_faq_q1: "Che cos'è l'ASM Halal Food Scanner?",
        halal_faq_a1: "L'ASM Halal Food Scanner è uno strumento di screening automatico sviluppato per studenti e membri della comunità in Italia per ispezionare rapidamente gli ingredienti, individuare additivi proibiti (Haram) o dubbi (Mashbuh) e verificare la conformità Halal secondo gli standard di etichettatura italiani ed europei.",
        halal_faq_q2: "Questo scanner costituisce un parere religioso ufficiale (Fatwa)?",
        halal_faq_a2: "<strong>No.</strong> Lo scanner è un supporto informativo automatizzato. Analizza i testi degli ingredienti e gli additivi noti in base a criteri alimentari islamici consolidati. I produttori modificano frequentemente ricette, fornitori e linee di produzione. In caso di dubbio, consulta direttamente la confezione o un sapiente qualificato.",
        halal_faq_cat2: "2. Come Usare lo Scanner",
        halal_faq_q3: "Quali sono i due modi principali per controllare un prodotto?",
        halal_faq_a3: "<p>Lo scanner offre due modalità principali:</p><ul><li><strong>Modalità Codice a Barre:</strong><ul><li><strong>Fotocamera:</strong> Usa la fotocamera del tuo dispositivo per scansionare codici EAN-13 / UPC in tempo reale.</li><li><strong>Manuale:</strong> Permette di inserire i numeri del codice a barre a mano.</li></ul></li><li><strong>Modalità Ingredienti:</strong><ul><li><strong>Foto (IA Vision):</strong> Scatta o carica una foto della lista ingredienti; <em>l'IA viene usata esclusivamente per estrarre e leggere il testo, dopodiché il nostro sistema lo classifica</em>.</li><li><strong>Incolla Testo:</strong> Incolla o digita la lista ingredienti in italiano, inglese o francese per una verifica immediata.</li></ul></li></ul>",
        halal_faq_q_ai: "L'intelligenza artificiale decide se un prodotto è Halal o Haram?",
        halal_faq_a_ai: "<strong>No, l'IA NON decide lo stato Halal/Haram.</strong> L'intelligenza artificiale viene utilizzata <strong>esclusivamente per leggere ed estrarre il testo grezzo</strong> e i codici E dalla foto della confezione (OCR). Una volta estratto il testo, <strong>il nostro sistema deterministico basato su regole verifica e classifica ciascun ingrediente</strong> secondo i criteri della giurisprudenza islamica. Questo garantisce affidabilità ed evita allucinazioni o interpretazioni errate dell'IA.",
        halal_faq_q4: "Lo scanner memorizza le immagini della fotocamera o i miei dati personali?",
        halal_faq_a4: "<strong>No.</strong> L'accesso alla fotocamera avviene localmente nel browser tramite protocolli WebRTC/getUserMedia sicuri per riconoscere i codici o acquisire la foto. Nessun flusso video viene trasmesso o salvato.",
        halal_faq_cat3: "3. Classificazione e Risultati",
        halal_faq_q5: "Cosa significano i diversi badge di stato?",
        halal_faq_a5: "<ul><li>🟢 <strong>Halal (Permesso / Certificato Halal):</strong> Nessun ingrediente proibito o dubbio rilevato. Se il prodotto ha una certificazione riconosciuta, verrà evidenziata.</li><li>🔴 <strong>Haram (Proibito):</strong> Contiene ingredienti o derivati vietati (es. derivati suini, gelatina animale non Halal, colorante carminio/cocciniglia, alcol aggiunto).</li><li>🟡 <strong>Mashbuh (Dubbio / Da Verificare):</strong> Contiene sostanze che possono essere di origine animale o vegetale (es. mono- e digliceridi E471, enzimi, sego) senza indicazione di origine vegetale certificata.</li><li>⚪ <strong>Non in Lista / Da Verificare:</strong> Il prodotto non è ancora presente in Open Food Facts o nel nostro archivio, oppure manca l'elenco ingredienti.</li></ul>",
        halal_faq_cat_mashbuh: "4. Capire lo Stato Mashbuh (Dubbio)",
        halal_faq_q_mashbuh1: "Cosa significa “Mashbuh” (Dubbio) e cosa devo fare?",
        halal_faq_a_mashbuh1: "<strong>Mashbuh</strong> significa <em>dubbio</em> o <em>incerto</em>. Lo scanner contrassegna un prodotto come Mashbuh quando un ingrediente può derivare sia da fonte Halal che Haram (oppure richiede verifica della macellazione Halal) e l'etichetta non specifica l'origine. Quando vedi Mashbuh, controlla se sulla confezione è presente un logo Halal riconosciuto, verifica se l'additivo è indicato come <em>100% vegetale</em> oppure scegli un'alternativa chiaramente Halal.",
        halal_faq_q_mashbuh2: "Perché pollo, manzo e altre carni (non suine) sono segnati come Mashbuh in Italia?",
        halal_faq_a_mashbuh2: "In Italia, la carne e il pollame venduti normalmente nei supermercati (pollo, tacchino, manzo, bovino, vitello, agnello, bresaola, brodi o estratti di carne) non seguono per impostazione predefinita la macellazione rituale islamica (<em>Dhabihah</em>). Per questo lo scanner segnala carni e pollame non suini come <strong>Mashbuh</strong>, a meno che il prodotto non indichi espressamente <strong>Halal</strong> o una certificazione Halal riconosciuta (es. <em>Halal Italia</em>). La carne di maiale e i derivati suini restano sempre classificati come <strong>Haram</strong>.",
        halal_faq_q_mashbuh3: "Quali ingredienti causano più spesso uno stato Mashbuh?",
        halal_faq_a_mashbuh3: "<ul><li><strong>Carne e pollame non certificati:</strong> Pollo, manzo/bovino, tacchino, bresaola, estratti/brodi di carne e grassi animali privi di certificazione Halal.</li><li><strong>Emulsionanti e grassi ambigui:</strong> E471, E472, glicerina (E422) e lecitina generica (se non specificata di soia o girasole).</li><li><strong>Enzimi lattiero-caseari e siero:</strong> Caglio animale, pepsina e siero di latte derivati da formaggi con caglio non microbico.</li><li><strong>Gelatina generica e derivati ossei:</strong> Gelatina non specificata (E441) e fosfato di osso (E542).</li><li><strong>Alcol in superficie nei panificati:</strong> Pane in cassetta o piadine con la dicitura <em>trattato in superficie con alcool etilico</em> (divergenza giurisprudenziale sul residuo del conservante).</li></ul>",
        halal_faq_cat4: "5. Ingredienti e Additivi Spiegati",
        halal_faq_q6: "Perché il mio prodotto è stato segnalato Haram per &ldquo;Gelatina&rdquo; o &ldquo;E441&rdquo;?",
        halal_faq_a6: "Nei prodotti alimentari europei la gelatina (<em>gelatina</em>, <em>gélatine</em>) è prevalentemente di origine suina, a meno che non sia esplicitamente dichiarata <strong>gelatina bovina halal</strong> o <strong>gelatina di pesce</strong>. Qualsiasi gelatina generica o suina viene classificata come Haram.",
        halal_faq_q7: "Perché l'E120 (Carminio / Cocciniglia) è classificato come Haram?",
        halal_faq_a7: "L'E120 (Carminio, Cocciniglia, Acido Carminico) è un colorante rosso ricavato da insetti essiccati (<em>Dactylopius coccus</em>). Secondo la maggioranza dei giuristi islamici, il consumo di coloranti derivati da insetti non è consentito.",
        halal_faq_q8: "Come vengono gestiti alcol e aceto?",
        halal_faq_a8: "<ul><li><strong>Segnalati (Haram):</strong> Alcol etilico aggiunto (<em>alcol etilico</em>), vino, rum, liquori e aromi alcolici usati come conservanti nei prodotti da forno (es. <em>tramezzini</em>, pane in cassetta, merendine).</li><li><strong>Consentiti (Halal):</strong> Aceto di fermentazione naturale (<em>aceto di vino</em>, <em>aceto balsamico</em>, aceto di mele), salsa di soia senza alcol aggiunto e polioli/alcoli dello zucchero non intossicanti (sorbitolo, xilitolo).</li></ul>",
        halal_faq_q9: "Cosa dire riguardo a E471 (Mono- e Diglycerides degli Acidi Grassi)?",
        halal_faq_a9: "L'E471 e i relativi emulsionanti (E472a&ndash;f) possono derivare da grassi vegetali o animali. A meno che la confezione non specifichi <strong>&ldquo;100% vegetale&rdquo;</strong>, viene classificato come <strong>Mashbuh</strong> (dubbio).",
        halal_faq_cat5: "6. Risoluzione Problemi e Limitazioni",
        halal_faq_q10: "Perché compare &ldquo;Prodotto Non in Lista / Da Verificare&rdquo;?",
        halal_faq_a10: "Il database si appoggia a Open Food Facts e all'archivio locale ASM. Se un prodotto non è ancora registrato, passa alla scheda <strong>Ingredienti</strong>, scatta una foto dell'etichetta o incolla il testo direttamente.",
        halal_faq_q11: "Cosa devo fare se l'IA ha letto male una foto degli ingredienti?",
        halal_faq_a11: "<ul><li>Assicurati che la confezione sia ben illuminata, distesa e a fuoco senza riflessi.</li><li>Se mancano parti di testo, premi <strong>&ldquo;Incolla testo&rdquo;</strong> e copia direttamente gli ingredienti.</li><li>Usa il pulsante <strong>🚩 &ldquo;Risultato errato? Segnala per revisione&rdquo;</strong> sulla scheda risultato per avvisare gli amministratori ASM.</li></ul>",
        halal_faq_q12: "Posso suggerire nuovi prodotti o chiedere chiarimenti?",
        halal_faq_a12: "Certamente! Puoi:<ul><li>Segnalare qualsiasi prodotto direttamente dalla schermata del risultato.</li><li>Entrare nel <strong>Gruppo WhatsApp Halal Scanner</strong> tramite il pulsante sotto lo scanner.</li><li>Usare il link <strong>&ldquo;Chiedi all'Imam&rdquo;</strong> per quesiti religiosi o dubbi complessi.</li></ul>",
        halal_status_certified: "Certificato Halal",
        halal_status_halal: "Halal (Nessun ingrediente Haram rilevato)",
        halal_status_mashbuh: "Dubbio / Mashbuh",
        halal_status_haram: "Haram / Non Halal",
        halal_brand_label: "Marca:",
        halal_ing_list_title: "Elenco Ingredienti:",

        // Student Support / Ask an Imam Page
        support_heading: "Supporto per gli Studenti",
        support_sub: "Siamo qui per te. Sia che tu abbia bisogno di aiuto o di un consiglio.",
        support_card_title: "\"Chiedi all'Imam\"",
        support_card_desc: "Hai domande su Fiqh, difficoltà personali o vita universitaria? Inviala qui sotto: un nostro studioso locale affiliato ti risponderà in forma strettamente confidenziale.",
        support_topic_label: "Argomento",
        support_topic_placeholder: "Seleziona Argomento...",
        support_topic_prayer: "Preghiera e Culto",
        support_topic_halal: "Halal e Haram",
        support_topic_relationships: "Relazioni e Matrimonio",
        support_topic_mental: "Salute Mentale e Stress Universitario",
        support_topic_other: "Altro",
        support_q_label: "La Tua Domanda",
        support_q_ph: "Descrivi la tua domanda nel dettaglio...",
        support_email_label: "Email (Obbligatoria se il telefono è vuoto)",
        support_phone_label: "Numero di Telefono (Obbligatorio se l'email è vuota)",
        support_submit_btn: "Invia Domanda",
        support_success_msg: "La tua domanda è stata inviata con successo! L'Imam la esaminerà al più presto.",
        support_error_contact: "Per favore fornisci un'email o un numero di telefono affinché l'Imam possa ricontattarti.",

        // Photo Gallery Page
        gallery_heading: "Galleria Multimediale",
        gallery_sub: "I ricordi dei nostri eventi passati, halaqat e incontri comunitari.",
        gallery_loading: "Caricamento galleria in corso...",
        gallery_recordings_heading: "Registrazioni delle Halaqa",
        gallery_recordings_sub: "Vuoi vedere altre foto e registrazioni? Visita il nostro archivio Google Drive.",
        gallery_onedrive_btn: "Visita il nostro Google Drive",

        // Jumu'ah Page
        jumuah_heading: "Preghiera del Venerdì (Jumu'ah)",
        jumuah_map_cta_btn: "🗺️ Mappa Spazi di Preghiera e Moschee &darr;",
        jumuah_ayah_trans: "O voi che credete! Quando viene chiamato alla preghiera nel Giorno del Venerdì (Jumu'ah), accorrete al ricordo di Allah e lasciate ogni commercio. Ciò è meglio per voi, se solo lo sapeste. (Corano 62:9)",
        jumuah_details_prefix: "Dettagli Preghiera per",
        jumuah_bovisa_title: "Campus Bovisa",
        jumuah_bovisa_loc: "Edificio 24 piano -1, Campus Bovisa",
        jumuah_arrive_early: "Si consiglia di arrivare in anticipo per trovare posto.",
        jumuah_unimi_title: "Sede Unimi (Città Studi)",
        jumuah_unimi_loc: "Aula 300, Sede Unimi",
        jumuah_sunnah_heading: "Atti Consigliati (Sunan) del Venerdì",
        jumuah_sunnah_ghusl: "<strong>Ghusl (غسل):</strong> Compiere il lavaggio rituale prima di recarsi alla preghiera.",
        jumuah_sunnah_clothes: "<strong>Abiti Puliti:</strong> Indossare i propri vestiti migliori e puliti.",
        jumuah_sunnah_perfume: "<strong>Profumo:</strong> Mettersi del profumo (per gli uomini).",
        jumuah_sunnah_siwak: "<strong>Siwak (سواك):</strong> Usare il miswak o spazzolino per pulire i denti.",
        jumuah_sunnah_kahf: "<strong>Sura Al-Kahf (سورة الكهف):</strong> Recitare la Sura Al-Kahf durante il giorno o la notte precedente.",
        jumuah_sunnah_salawat: "<strong>Preghiera sul Profeta (الصلاة على النبي ﷺ):</strong> Inviare copiose benedizioni sul Profeta Muhammad (pace e benedizioni su di lui).",
        jumuah_sunnah_dua: "<strong>Dua'a (الدعاء):</strong> Invocare intensamente Allah, in particolare durante l'ora in cui le suppliche vengono esaudite.",

        // Map Section on Jumu'ah Page
        map_badge: "Guida Campus e Milano",
        map_heading: "Mappa Spazi di Preghiera e Moschee",
        map_sub: "Guida interattiva a tutti gli spazi di preghiera universitari e alle principali moschee di Milano. Clicca su qualsiasi scheda o marcatore per vedere video guide delle stanze, disponibilità di Jumu'ah o avviare la navigazione GPS con 1 clic in Google Maps.",
        map_filter_all: "📍 Tutte",
        map_filter_campus: "🎓 Atenei",
        map_filter_mosque: "🕌 Moschee",
        map_legend_campus: "Stanza di Campus",
        map_legend_mosque: "Moschea a Milano",
        map_btn_video: "▶ Video Guida",
        map_badge_jumuah: "Jumu'ah Disponibile",
        map_badge_mosque: "Moschea e Jumu'ah",
        map_badge_daily: "Solo Preghiere Quotidiane",

        // Modulo Iscrizione Eventi
        events_reg_heading: "Iscrizione e Prenotazione Eventi",
        events_reg_sub: "Prenota il tuo posto inserendo i tuoi dati di seguito.",
        events_selected_label: "Evento Selezionato",
        events_step1_title: "Scegli l'Evento",
        events_select_label: "A quale evento parteciperai? *",
        events_step2_title: "Dati Partecipante",
        events_name_label: "Nome Completo *",
        events_email_label: "Indirizzo Email *",
        events_phone_label: "Numero di Telefono / WhatsApp *",
        events_phone_hint: "Utilizzato per il coordinamento via WhatsApp e promemoria dell'evento.",
        events_matricola_label: "Matricola Polimi (Codice Studente)",
        events_guest_checkbox: "Non sono uno studente Polimi (Ospite Esterno / Amico)",
        events_step3_title: "Dettagli Evento ed Esigenze Alimentari",
        events_dietary_label: "Preferenze Alimentari e Allergie (per pasti/Iftar)",
        dietary_opt_none: "Nessuna restrizione particolare (standard Halal)",
        dietary_opt_veg: "Vegetariano",
        dietary_opt_vegan: "Vegano",
        dietary_opt_celiac: "Senza Glutine / Celiachia",
        dietary_opt_nut: "Allergia a frutta secca / arachidi",
        dietary_opt_other: "Altro (specificare nelle note in basso)",
        events_emergency_label: "Contatto di Emergenza (per escursioni e attività fisiche)",
        events_notes_label: "Note Speciali, Domande o Passaggi Auto",
        events_free_title: "Iscrizione all'Evento 100% Gratuita!",
        events_free_desc: "Questo evento è a ingresso gratuito per tutti gli studenti e membri della comunità. Prenota il tuo posto di seguito.",
        events_submit_btn: "🎟️ Conferma e Prenota il Mio Posto",
        events_success_title: "Iscrizione Confermata!",
        events_success_sub: "Alhamdulillah! Il tuo posto per l'evento è stato confermato.",
        events_summary_event: "Evento",
        events_register_another: "Iscrivi un'Altra Persona",
        events_back_btn: "Torna a Tutti gli Eventi",

        // Modulo Iscrizione Eventi Guidato (Pagina Dedicata)
        event_reg_badge: "Iscrizione Ufficiale Evento",
        event_reg_title: "Modulo Iscrizione Evento",
        event_reg_subtitle: "Registrazione guidata per halaqas, Iftar di Ramadiamo, escursioni e laboratori ASM.",
        event_step1_label: "Seleziona Evento",
        event_step2_label: "Dati Partecipante",
        event_step3_label: "Tessera & Quota",
        event_step4_label: "Logistica",
        event_step5_label: "Riepilogo & Invio",
        event_step1_heading: "Passo 1: Scegli l'Evento",
        event_step1_desc: "Seleziona a quale incontro, escursione o attività desideri partecipare.",
        event_select_prompt: "Seleziona un evento a cui iscriverti: *",
        event_back_to_list: "← Torna agli Eventi",
        event_btn_continue: "Continua con i Dati Personali →",
        event_step2_heading: "Passo 2: Informazioni Partecipante",
        event_step2_desc: "Indicaci chi parteciperà all'evento.",
        event_name_label: "Nome Completo *",
        event_email_label: "Indirizzo Email *",
        event_email_hint: "Invieremo qui la conferma e il pass di ingresso.",
        event_phone_label: "Numero di Telefono / WhatsApp *",
        event_phone_hint: "Utilizzato per promemoria e l'accesso al gruppo WhatsApp dell'evento.",
        event_origin_country_label: "Paese di Origine *",
        event_origin_country_hint: "Da dove vieni? (ci aiuta a valorizzare la diversità della nostra comunità)",
        event_btn_prev: "← Indietro",
        event_btn_continue_pricing: "Avanti: Quota & Tessera →",
        event_step3_heading: "Passo 3: Stato Membro ASM & Prezzo",
        event_step3_desc: "I soci ASM beneficiano di sconti o accesso gratuito a tutte le attività.",
        event_member_question: "Sei un socio ufficiale ASM per l'anno accademico 2025/2026? *",
        event_tier_member_title: "Sì, sono un Socio ASM",
        event_tier_member_desc: "Hai completato la registrazione socio e possiedi la tessera attiva.",
        event_tier_non_title: "Non Socio / Ospite Esterno",
        event_tier_non_desc: "Aperto a tutti gli studenti del Politecnico, amici e ospiti della comunità.",
        event_matricola_label: "Matricola Polimi (Codice Studente) *",
        event_guest_toggle: "Non sono uno studente Polimi (Ospite Esterno / Non Studente)",
        event_btn_continue_logistics: "Avanti: Esigenze Alimentari & Logistica →",
        event_step4_heading: "Passo 4: Esigenze Alimentari & Logistica",
        event_step4_desc: "Aiutaci a organizzare le porzioni dei pasti e le misure di sicurezza.",
        event_dietary_label: "Esigenze Alimentari e Allergie (per pasti/Iftar)",
        event_emergency_label: "Contatto di Emergenza Nome e Telefono (consigliato per escursioni e sport)",
        event_notes_label: "Note Speciali, Domande o Offerte di Passaggio Auto",
        event_btn_continue_review: "Riepilogo & Conferma →",
        event_step5_heading: "Passo 5: Controlla Prima di Inviare",
        event_step5_desc: "La tua iscrizione non è ancora completata — controlla i dettagli qui sotto e premi il pulsante in fondo per inviare.",
        summary_event: "Evento",
        summary_datetime: "Data e Ora",
        summary_location: "Luogo",
        summary_attendee: "Partecipante",
        summary_origin_country: "Paese di Origine",
        summary_contact: "Contatto",
        summary_membership: "Tipologia Iscrizione",
        summary_price_due: "Totale Quota da Versare",
        event_free_banner_title: "Iscrizione 100% Gratuita!",
        event_free_banner_desc: "Questo evento non prevede alcuna quota di partecipazione. Clicca Conferma per bloccare il tuo posto.",
        event_btn_submit: "🎟️ Conferma e Completa Iscrizione",
        event_consent_text: "Accetto lo <strong>Statuto di ASM</strong> e acconsento al trattamento dei dati personali per le attività associative in conformità al GDPR europeo e alla normativa italiana sulla privacy. *",
        event_err_consent: "È necessario accettare lo Statuto e il consenso privacy GDPR per completare l'iscrizione.",
        event_success_title: "Iscrizione Confermata!",
        event_success_sub: "Alhamdulillah! Il tuo posto è stato riservato. Non vediamo l'ora di accoglierti.",
        ticket_title: "Il Tuo Biglietto d'Ingresso",
        ticket_hint: "Mostra questo codice QR all'ingresso per fare il check-in. Te l'abbiamo inviato anche via email.",
        ticket_open_btn: "Apri la pagina del biglietto",
        ticket_save_gallery_btn: "Salva in Galleria",
        ticket_saved_toast: "Immagine biglietto salvata!",
        ticket_already_note: "Sei già iscritto a questo evento. Ti abbiamo rinviato il biglietto via email.",
        ticket_page_title: "Il Tuo Biglietto per l'Evento",
        ticket_page_hint: "Mostra questo codice QR all'ingresso. Aumenta la luminosità dello schermo per una scansione più rapida.",
        ticket_save_btn: "Salva immagine QR",
        ticket_loading: "Caricamento del biglietto...",
        ticket_not_found: "Biglietto non trovato. Usa il link presente nell'email di conferma.",
        ticket_checked_in: "Check-in effettuato. Buon evento!",
        ticket_cancelled: "Questa iscrizione è stata annullata.",
        ticket_personal_note: "Questo biglietto è personale. Non condividerlo.",
        ticket_label_event: "Evento",
        ticket_label_when: "Quando",
        ticket_label_where: "Dove",
        ticket_label_type: "Biglietto",
        ticket_label_payment: "Pagamento",
        event_register_another: "Iscrivi un'Altra Persona",
        event_back_to_events: "Torna a Tutti gli Eventi",
        events_portal_cta_title: "Pronto a Partecipare a un Evento?",
        events_portal_cta_desc: "La registrazione si effettua tramite il nostro portale guidato passo dopo passo. Scopri le tariffe riservate ai soci e agli ospiti.",
        events_open_portal_btn: "Apri il Portale Iscrizione Eventi →"
    }
};
window.ASM_I18N = ASM_I18N;

var currentLang = localStorage.getItem('site_lang') || 'en';

document.addEventListener('DOMContentLoaded', () => {

    // Dark Mode Toggle
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }

    // Dark Mode Toggle Helper to sync both buttons
    function updateThemeToggleButtons(darkEnabled) {
        const toggles = document.querySelectorAll('.theme-toggle-btn');
        toggles.forEach(toggle => {
            toggle.textContent = darkEnabled ? '☀️' : '🌙';
            toggle.setAttribute('aria-pressed', darkEnabled ? 'true' : 'false');
        });
    }

    function createThemeToggle(isMobile) {
        const themeToggle = document.createElement('button');
        themeToggle.type = 'button';
        themeToggle.className = 'theme-toggle-btn';
        themeToggle.setAttribute('aria-label', 'Toggle Dark Mode');
        themeToggle.setAttribute('aria-pressed', isDarkMode ? 'true' : 'false');
        if (isMobile) {
            themeToggle.style.cssText = 'background: none; border: none; font-size: 1.5rem; cursor: pointer; margin-top: 1.5rem; color: white; transition: color 0.2s; display: block; text-align: center; width: 100%;';
        } else {
            themeToggle.style.cssText = 'background: none; border: none; font-size: 1.25rem; cursor: pointer; margin-left: 0.65rem; color: var(--color-text-light); transition: color 0.2s;';
        }
        themeToggle.textContent = isDarkMode ? '☀️' : '🌙';

        themeToggle.addEventListener('click', () => {
            themeToggle.classList.add('clicked');
            setTimeout(() => themeToggle.classList.remove('clicked'), 600);
            document.body.classList.toggle('dark-mode');
            const darkEnabled = document.body.classList.contains('dark-mode');
            localStorage.setItem('darkMode', darkEnabled);
            updateThemeToggleButtons(darkEnabled);
        });

        return themeToggle;
    }

    // Language Switcher Helper Functions
    function updateLangSwitcherButtons(lang) {
        document.querySelectorAll('[data-lang-choice]').forEach(btn => {
            const isSelected = btn.getAttribute('data-lang-choice') === lang;
            btn.classList.toggle('active', isSelected);
            btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
        });
    }

    function createLangSwitcher() {
        const wrap = document.createElement('div');
        wrap.className = 'lang-switcher-pill';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Language Switcher');

        const btnEn = document.createElement('button');
        btnEn.type = 'button';
        btnEn.className = 'lang-pill-btn' + (currentLang === 'en' ? ' active' : '');
        btnEn.setAttribute('data-lang-choice', 'en');
        btnEn.setAttribute('aria-pressed', currentLang === 'en' ? 'true' : 'false');
        btnEn.textContent = 'EN';
        btnEn.title = 'Switch to English';
        btnEn.addEventListener('click', () => setSiteLanguage('en'));

        const divider = document.createElement('span');
        divider.className = 'lang-divider';
        divider.setAttribute('aria-hidden', 'true');
        divider.textContent = '/';

        const btnIt = document.createElement('button');
        btnIt.type = 'button';
        btnIt.className = 'lang-pill-btn' + (currentLang === 'it' ? ' active' : '');
        btnIt.setAttribute('data-lang-choice', 'it');
        btnIt.setAttribute('aria-pressed', currentLang === 'it' ? 'true' : 'false');
        btnIt.textContent = 'IT';
        btnIt.title = 'Passa all\'Italiano';
        btnIt.addEventListener('click', () => setSiteLanguage('it'));

        wrap.appendChild(btnEn);
        wrap.appendChild(divider);
        wrap.appendChild(btnIt);
        return wrap;
    }

    function createMobileLangSwitcher() {
        const wrap = document.createElement('div');
        wrap.className = 'mobile-lang-switcher';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Language Switcher');

        const btnEn = document.createElement('button');
        btnEn.type = 'button';
        btnEn.className = 'mobile-lang-btn' + (currentLang === 'en' ? ' active' : '');
        btnEn.setAttribute('data-lang-choice', 'en');
        btnEn.setAttribute('aria-pressed', currentLang === 'en' ? 'true' : 'false');
        btnEn.textContent = 'EN';
        btnEn.addEventListener('click', () => {
            setSiteLanguage('en');
        });

        const divider = document.createElement('span');
        divider.className = 'lang-divider';
        divider.setAttribute('aria-hidden', 'true');
        divider.style.cssText = 'color: rgba(255, 255, 255, 0.4); font-size: 1.2rem; font-weight: 600; padding: 0 0.5rem;';
        divider.textContent = '/';

        const btnIt = document.createElement('button');
        btnIt.type = 'button';
        btnIt.className = 'mobile-lang-btn' + (currentLang === 'it' ? ' active' : '');
        btnIt.setAttribute('data-lang-choice', 'it');
        btnIt.setAttribute('aria-pressed', currentLang === 'it' ? 'true' : 'false');
        btnIt.textContent = 'IT';
        btnIt.addEventListener('click', () => {
            setSiteLanguage('it');
        });

        wrap.appendChild(btnEn);
        wrap.appendChild(divider);
        wrap.appendChild(btnIt);
        return wrap;
    }

    // Set Global Language
    function setSiteLanguage(lang, persist = true) {
        currentLang = lang === 'it' ? 'it' : 'en';
        if (persist) {
            localStorage.setItem('site_lang', currentLang);
        }
        document.documentElement.lang = currentLang;

        updateLangSwitcherButtons(currentLang);

        const t = ASM_I18N[currentLang] || ASM_I18N.en;

        // Apply translations to all elements with data-i18n
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (t[key] !== undefined) {
                // If custom mission text exists and language is English, keep custom
                if (key === 'mission_text' && currentLang === 'en' && window._customMissionText) {
                    el.textContent = window._customMissionText;
                } else {
                    el.innerHTML = t[key];
                }
            }
        });

        // Apply translations to elements with data-i18n-placeholder
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (t[key] !== undefined) {
                el.placeholder = t[key];
            }
        });

        // Apply translations to elements with data-i18n-title
        document.querySelectorAll('[data-i18n-title]').forEach(el => {
            const key = el.getAttribute('data-i18n-title');
            if (t[key] !== undefined) {
                el.title = t[key];
            }
        });

        // Translate dynamic board member roles
        const roleMap = {
            president: { en: 'President', it: 'Presidente' },
            vicepresident: { en: 'Vice President', it: 'Vice Presidente' },
            secretary: { en: 'Secretary', it: 'Segretario' },
            treasurer: { en: 'Treasurer', it: 'Tesoriere' },
            advisor: { en: 'Advisor', it: 'Consigliere' }
        };

        document.querySelectorAll('[data-board-role]').forEach(el => {
            const role = el.getAttribute('data-board-role');
            if (roleMap[role] && roleMap[role][currentLang]) {
                el.textContent = roleMap[role][currentLang];
            }
        });

        // Update Date Display format in prayer section
        const dateDisplay = document.getElementById('current-date');
        if (dateDisplay) {
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            dateDisplay.textContent = new Date().toLocaleDateString(currentLang === 'it' ? 'it-IT' : 'en-US', options);
        }

        // Update Daily Ayah if on homepage
        if (currentAyahIndex >= 0 && typeof CURATED_STUDENT_AYAT !== 'undefined' && CURATED_STUDENT_AYAT[currentAyahIndex]) {
            renderCuratedAyah(CURATED_STUDENT_AYAT[currentAyahIndex], false);
        }

        // Refresh countdown in prayer times status bar
        if (typeof window.updatePrayerCountdownAndHighlights === 'function') {
            window.updatePrayerCountdownAndHighlights();
        }

        // Refresh Islamic Hijri Calendar and key holy events
        if (typeof window.updateIslamicCalendarUI === 'function') {
            window.updateIslamicCalendarUI();
        }

        // Dispatch custom event for any other component
        window.dispatchEvent(new CustomEvent('asmLanguageChanged', { detail: { lang: currentLang } }));
    }
    window.setSiteLanguage = setSiteLanguage;

    const navLinks = document.querySelector('.nav-links');
    if (navLinks) {
        navLinks.appendChild(createLangSwitcher());
        navLinks.appendChild(createThemeToggle(false));
    }

    // Highlight active navigation link across desktop, mobile, and footer
    (function highlightActiveNavLink() {
        const normPath = (p) => {
            let clean = (p || '/').replace(/\.html$/i, '').replace(/\/+$/, '');
            if (!clean || clean === '/index') return '/';
            return clean.toLowerCase();
        };
        const current = normPath(window.location.pathname);
        document.querySelectorAll('.nav-links a[href], .mobile-nav-links a[href]').forEach(a => {
            const href = a.getAttribute('href') || '';
            if (/^https?:\/\//i.test(href)) return;
            const linkPath = normPath(href.split('#')[0].split('?')[0]);
            if (linkPath === current) {
                a.classList.add('active');
                a.setAttribute('aria-current', 'page');
            }
        });
    })();

    // Accessible click/keyboard toggle for desktop Settings dropdown
    const dropdownWrap = document.querySelector('.navbar .dropdown');
    const dropBtn = dropdownWrap ? dropdownWrap.querySelector('.dropbtn') : null;
    if (dropdownWrap && dropBtn) {
        const setDropdownOpen = (open) => {
            dropdownWrap.classList.toggle('open', open);
            dropBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        dropBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            setDropdownOpen(!dropdownWrap.classList.contains('open'));
        });
        document.addEventListener('click', (e) => {
            if (!dropdownWrap.contains(e.target)) setDropdownOpen(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && dropdownWrap.classList.contains('open')) {
                setDropdownOpen(false);
                dropBtn.focus();
            }
        });
    }

    // Mobile Menu Toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-links a');

    function closeMobileMenu() {
        if (!mobileMenuBtn || !mobileNavOverlay) return;
        mobileMenuBtn.classList.remove('active');
        mobileNavOverlay.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
    }

    function toggleMenu() {
        if (!mobileMenuBtn || !mobileNavOverlay) return;
        const willOpen = !mobileNavOverlay.classList.contains('active');
        mobileMenuBtn.classList.toggle('active', willOpen);
        mobileNavOverlay.classList.toggle('active', willOpen);
        mobileMenuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        document.body.style.overflow = willOpen ? 'hidden' : '';
    }

    if (mobileMenuBtn && mobileNavOverlay) {
        mobileMenuBtn.addEventListener('click', toggleMenu);
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileNavOverlay.classList.contains('active')) {
                closeMobileMenu();
                mobileMenuBtn.focus();
            }
        });
        window.addEventListener('resize', () => {
            if (window.innerWidth > 1120 && mobileNavOverlay.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }

    mobileNavLinks.forEach(link => {
        link.addEventListener('click', closeMobileMenu);
    });

    // Dynamic Admin links & controls for mobile navigation
    const mobileNavLinksContainer = document.querySelector('.mobile-nav-links');
    if (mobileNavLinksContainer) {
        // Add mobile language switcher
        mobileNavLinksContainer.appendChild(createMobileLangSwitcher());

        // Add theme toggle to mobile navigation menu
        const mobileThemeToggle = createThemeToggle(true);
        mobileThemeToggle.style.marginTop = '0.5rem';
        mobileNavLinksContainer.appendChild(mobileThemeToggle);

        const divider = document.createElement('div');
        divider.style.cssText = 'border-top: 1px solid rgba(255, 255, 255, 0.2); margin: 0.5rem 0; width: 100%;';
        mobileNavLinksContainer.appendChild(divider);

        const adminLinks = [
            { text: 'Admin', href: 'https://admin.asmpolimi.it/admin' },
        ];

        adminLinks.forEach(linkInfo => {
            const a = document.createElement('a');
            a.href = linkInfo.href;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.innerHTML = `<span class="mobile-nav-icon" aria-hidden="true">⚙️</span><span data-i18n="nav_admin">${linkInfo.text}</span>`;
            a.style.cssText = 'font-size: 1.15rem; opacity: 0.85;';
            a.addEventListener('click', closeMobileMenu);
            mobileNavLinksContainer.appendChild(a);
        });
    }

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');

    // Inject top Scroll Progress Bar
    const progressContainer = document.createElement('div');
    progressContainer.id = 'scroll-progress-container';
    progressContainer.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 4px; background: rgba(0,0,0,0.05); z-index: 1002; pointer-events: none;';
    const progressBar = document.createElement('div');
    progressBar.id = 'scroll-progress';
    progressBar.style.cssText = 'width: 0%; height: 100%; background: linear-gradient(90deg, var(--color-secondary), var(--color-primary-light)); transition: width 0.1s ease-out;';
    progressContainer.appendChild(progressBar);
    document.body.appendChild(progressContainer);

    // Inject Circular Back to Top Button
    const backToTopBtn = document.createElement('button');
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    backToTopBtn.innerHTML = `
        <svg class="progress-ring" viewBox="0 0 50 50" width="100%" height="100%">
            <circle class="progress-ring-bg" cx="25" cy="25" r="22"/>
            <circle class="progress-ring-fill" cx="25" cy="25" r="22"/>
        </svg>
        <span class="back-to-top-arrow">↑</span>
    `;
    document.body.appendChild(backToTopBtn);

    backToTopBtn.addEventListener('click', () => {
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({
            top: 0,
            behavior: prefersReduced ? 'auto' : 'smooth'
        });
    });

    const progressCircle = backToTopBtn.querySelector('.progress-ring-fill') || backToTopBtn.querySelector('circle');
    const radius = progressCircle.r.baseVal.value;
    const circumference = radius * 2 * Math.PI;

    progressCircle.style.strokeDasharray = circumference;
    progressCircle.style.strokeDashoffset = circumference;

    let scrollRafPending = false;
    window.addEventListener('scroll', () => {
        if (scrollRafPending) return;
        scrollRafPending = true;
        window.requestAnimationFrame(() => {
            scrollRafPending = false;
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

            // Update top progress bar
            progressBar.style.width = `${scrollPercent}%`;

            // Update circular indicator
            if (scrollTop > 300) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }

            const offset = circumference - (scrollPercent / 100) * circumference;
            progressCircle.style.strokeDashoffset = offset;

            // Navbar Shadow
            if (navbar) {
                if (scrollTop > 50) {
                    navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
                    navbar.style.padding = '0';
                } else {
                    navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
                }
            }
        });
    }, { passive: true });

    // Set Current Date in Prayer Times
    const dateDisplay = document.getElementById('current-date');
    if (dateDisplay) {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
    }

    // Fetch live prayer times using Aladhan API for Milan, Italy
    async function fetchPrayerTimes() {
        const defaultTimings = {
            Fajr: "04:30",
            Dhuhr: "13:20",
            Asr: "17:15",
            Maghrib: "20:45",
            Isha: "22:15"
        };

        const updatePrayerUI = (timings) => {
            // Helper to convert 24h API time to 12h format
            const formatTime = (time24, asHtml = false) => {
                const clean = String(time24 || '00:00').trim().split(' ')[0];
                const [hours, minutes] = clean.split(':');
                const h = parseInt(hours, 10);
                const ampm = h >= 12 ? 'PM' : 'AM';
                const h12 = h % 12 || 12;
                if (asHtml) {
                    return `${h12}:${minutes} <span class="prayer-ampm">${ampm}</span>`;
                }
                return `${h12}:${minutes} ${ampm}`;
            };

            const fajrEl = document.getElementById('fajr-time');
            if (fajrEl) fajrEl.innerHTML = formatTime(timings.Fajr, true);
            const dhuhrEl = document.getElementById('dhuhr-time');
            if (dhuhrEl) dhuhrEl.innerHTML = formatTime(timings.Dhuhr, true);
            const asrEl = document.getElementById('asr-time');
            if (asrEl) asrEl.innerHTML = formatTime(timings.Asr, true);
            const maghribEl = document.getElementById('maghrib-time');
            if (maghribEl) maghribEl.innerHTML = formatTime(timings.Maghrib, true);
            const ishaEl = document.getElementById('isha-time');
            if (ishaEl) ishaEl.innerHTML = formatTime(timings.Isha, true);

            // Highlight the next coming prayer and update Hero Status Bar countdown
            const prayers = [
                { name: 'Fajr', id: 'fajr-time', time: timings.Fajr },
                { name: 'Dhuhr', id: 'dhuhr-time', time: timings.Dhuhr },
                { name: 'Asr', id: 'Asr', idTarget: 'asr-time', time: timings.Asr },
                { name: 'Maghrib', id: 'maghrib-time', time: timings.Maghrib },
                { name: 'Isha', id: 'isha-time', time: timings.Isha }
            ];

            const getMinutes = (time24) => {
                if (!time24) return 0;
                const clean = String(time24).trim().split(' ')[0];
                const [hours, minutes] = clean.split(':');
                return parseInt(hours, 10) * 60 + parseInt(minutes, 10);
            };

            const getMilanCurrentMinutes = () => {
                try {
                    const parts = new Intl.DateTimeFormat('en-GB', {
                        timeZone: 'Europe/Rome',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false
                    }).formatToParts(new Date());
                    const h = parseInt(parts.find(p => p.type === 'hour')?.value || '0', 10) % 24;
                    const m = parseInt(parts.find(p => p.type === 'minute')?.value || '0', 10);
                    return h * 60 + m;
                } catch (e) {
                    const now = new Date();
                    return now.getHours() * 60 + now.getMinutes();
                }
            };

            const computeSkyPhase = (currentMinutes) => {
                const fajrMin = getMinutes(timings.Fajr);
                const sunriseMin = timings.Sunrise ? getMinutes(timings.Sunrise) : (fajrMin + 85);
                const asrMin = getMinutes(timings.Asr);
                const maghribMin = getMinutes(timings.Maghrib);
                const ishaMin = getMinutes(timings.Isha);

                if (currentMinutes >= fajrMin && currentMinutes < sunriseMin) {
                    return { phase: 'dawn', icon: '🌅' };
                }
                if (currentMinutes >= sunriseMin && currentMinutes < asrMin) {
                    return { phase: 'day', icon: '☀️' };
                }
                if (currentMinutes >= asrMin && currentMinutes < Math.max(asrMin + 15, maghribMin - 15)) {
                    return { phase: 'asr', icon: '🌤️' };
                }
                if (currentMinutes >= Math.max(asrMin + 15, maghribMin - 15) && currentMinutes < ishaMin) {
                    return { phase: 'dusk', icon: '🌇' };
                }
                return { phase: 'night', icon: '🌙' };
            };

            const updatePrayerCountdownAndHighlights = () => {
                const currentMinutes = getMilanCurrentMinutes();

                let nextPrayer = null;
                let isTomorrow = false;

                for (const prayer of prayers) {
                    if (getMinutes(prayer.time) > currentMinutes) {
                        nextPrayer = prayer;
                        break;
                    }
                }

                // If all prayers today have passed, the next prayer is Fajr tomorrow
                if (!nextPrayer) {
                    nextPrayer = prayers[0];
                    isTomorrow = true;
                }

                // Remove highlight from all prayer items in schedule card
                prayers.forEach(p => {
                    const targetId = p.idTarget || p.id;
                    const element = document.getElementById(targetId);
                    if (element) {
                        const prayerItem = element.closest('.prayer-item');
                        if (prayerItem) {
                            prayerItem.classList.remove('highlight');
                        }
                    }
                });

                // Highlight next prayer in prayer schedule
                const nextTargetId = nextPrayer.idTarget || nextPrayer.id;
                const nextElement = document.getElementById(nextTargetId);
                if (nextElement) {
                    const nextPrayerItem = nextElement.closest('.prayer-item');
                    if (nextPrayerItem) {
                        nextPrayerItem.classList.add('highlight');
                    }
                }

                // Calculate countdown time for Hero Status Bar
                let diffMinutes = isTomorrow
                    ? (1440 - currentMinutes) + getMinutes(nextPrayer.time)
                    : getMinutes(nextPrayer.time) - currentMinutes;

                let countdownStr = '';
                if (diffMinutes <= 0 && diffMinutes >= -15) {
                    countdownStr = currentLang === 'it' ? 'Adesso' : 'Now';
                } else if (diffMinutes > 0) {
                    const hours = Math.floor(diffMinutes / 60);
                    const mins = diffMinutes % 60;
                    const prefix = currentLang === 'it' ? 'tra' : 'in';
                    countdownStr = hours > 0 ? `${prefix} ${hours}h ${mins}m` : `${prefix} ${mins}m`;
                } else {
                    countdownStr = currentLang === 'it' ? 'A breve' : 'Soon';
                }

                // Update Daily Prayer Card Status Bar elements (Home & Jumu'ah pages)
                const cardNameEl = document.getElementById('card-next-prayer-name') || document.querySelector('.next-prayer-name');
                const cardCountdownEl = document.getElementById('card-next-prayer-countdown');
                const cardTimeEl = document.getElementById('card-next-prayer-time');

                if (cardNameEl) cardNameEl.textContent = nextPrayer.name;
                if (cardCountdownEl) cardCountdownEl.textContent = countdownStr;
                if (cardTimeEl) cardTimeEl.textContent = `(${formatTime(nextPrayer.time)})`;

                // Also update Hero Live Prayer Pill & Time-of-Day Ambient Sky if present
                const heroSection = document.getElementById('home');
                const sky = computeSkyPhase(currentMinutes);
                if (heroSection && heroSection.classList.contains('hero')) {
                    heroSection.setAttribute('data-sky-phase', sky.phase);
                }
                const heroSkyIconEl = document.getElementById('hero-sky-icon');
                if (heroSkyIconEl) heroSkyIconEl.textContent = sky.icon;

                const heroNameEl = document.getElementById('hero-next-prayer-name');
                const heroCountdownEl = document.getElementById('hero-next-prayer-countdown');
                const heroTimeEl = document.getElementById('hero-next-prayer-time');

                if (heroNameEl) heroNameEl.textContent = nextPrayer.name;
                if (heroCountdownEl) heroCountdownEl.textContent = countdownStr;
                if (heroTimeEl) heroTimeEl.textContent = `(${formatTime(nextPrayer.time)})`;

                // Store latest prayer state for Study Mode & Pomodoro
                window._lastNextPrayerInfo = {
                    name: nextPrayer.name,
                    diffMinutes: diffMinutes,
                    countdownStr: countdownStr,
                    exactPrayer: prayers.find(p => getMinutes(p.time) === currentMinutes) || null,
                    allPrayers: prayers.map(p => ({ name: p.name, time: formatTime(p.time) }))
                };
                if (typeof window.syncStudyModeLiveUI === 'function') {
                    window.syncStudyModeLiveUI();
                }

                // Update Automatic Ramadan Mode Suhoor / Iftar Live Bar
                const ramadanBar = document.getElementById('ramadan-mode-bar');
                if (ramadanBar && window._ramadanModeState && window._ramadanModeState.active) {
                    const fajrMin = getMinutes(timings.Fajr);
                    const maghribMin = getMinutes(timings.Maghrib);
                    const suhoorEl = document.getElementById('ramadan-suhoor-time');
                    const iftarEl = document.getElementById('ramadan-iftar-time');
                    const ramadanCdEl = document.getElementById('ramadan-live-countdown');
                    const progressWrap = document.getElementById('ramadan-progress-wrap');
                    const progressFill = document.getElementById('ramadan-progress-fill');
                    const isItLang = (currentLang === 'it');

                    if (suhoorEl) suhoorEl.textContent = formatTime(timings.Fajr);
                    if (iftarEl) iftarEl.textContent = formatTime(timings.Maghrib);

                    const fmtDur = (mins) => {
                        const safe = Math.max(0, Math.round(mins));
                        const h = Math.floor(safe / 60);
                        const m = safe % 60;
                        return h > 0 ? `${h}h ${m}m` : `${m}m`;
                    };

                    if (currentMinutes < fajrMin) {
                        const rem = fajrMin - currentMinutes;
                        if (ramadanCdEl) {
                            ramadanCdEl.textContent = isItLang
                                ? `Fine Suhoor tra ${fmtDur(rem)}`
                                : `Suhoor ends in ${fmtDur(rem)}`;
                        }
                        if (progressWrap) progressWrap.classList.add('hidden');
                    } else if (currentMinutes < maghribMin) {
                        const rem = maghribMin - currentMinutes;
                        const totalFast = Math.max(1, maghribMin - fajrMin);
                        const pct = Math.min(100, Math.max(0, ((currentMinutes - fajrMin) / totalFast) * 100));
                        if (ramadanCdEl) {
                            ramadanCdEl.textContent = isItLang
                                ? `Iftar tra ${fmtDur(rem)}`
                                : `Iftar in ${fmtDur(rem)}`;
                        }
                        if (progressWrap) progressWrap.classList.remove('hidden');
                        if (progressFill) progressFill.style.width = `${pct.toFixed(1)}%`;
                    } else {
                        const remNextSuhoor = (1440 - currentMinutes) + fajrMin;
                        if (ramadanCdEl) {
                            ramadanCdEl.textContent = isItLang
                                ? `Buon Iftar! Prossimo Suhoor tra ${fmtDur(remNextSuhoor)}`
                                : `Iftar Mubarak! Next Suhoor in ${fmtDur(remNextSuhoor)}`;
                        }
                        if (progressWrap) progressWrap.classList.remove('hidden');
                        if (progressFill) progressFill.style.width = '100%';
                    }

                    // Show contextual Iftar / Laylat al-Qadr Dua inside Ramadan bar
                    const duaStrip = document.getElementById('ramadan-dua-strip');
                    const duaAr = document.getElementById('ramadan-dua-ar');
                    const duaTr = document.getElementById('ramadan-dua-tr');
                    const rmDay = window._ramadanModeState.day || 0;
                    const nearIftar = (currentMinutes >= maghribMin - 30 && currentMinutes <= maghribMin + 45);
                    if (duaStrip && duaAr && duaTr) {
                        if (nearIftar) {
                            duaAr.textContent = 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الأَجْرُ إِنْ شَاءَ اللَّهُ';
                            duaTr.textContent = isItLang
                                ? 'La sete se n’è andata, le vene sono idratate e la ricompensa è confermata, se Allah vuole.'
                                : 'The thirst has gone, the veins are moistened, and the reward is confirmed, if Allah wills.';
                            duaStrip.classList.remove('hidden');
                        } else if (rmDay >= 21) {
                            duaAr.textContent = 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي';
                            duaTr.textContent = isItLang
                                ? 'O Allah, Tu sei Colui che perdona e ami perdonare, quindi perdonami.'
                                : 'O Allah, You are Pardoning and love to pardon, so pardon me.';
                            duaStrip.classList.remove('hidden');
                        } else {
                            duaStrip.classList.add('hidden');
                        }
                    }

                    // Update Ramadan Iftar / Suhoor pill inside Study Mode
                    const studyRmPill = document.getElementById('study-ramadan-pill');
                    if (studyRmPill) {
                        if (currentMinutes < fajrMin) {
                            studyRmPill.textContent = isItLang
                                ? `🌅 Suhoor tra ${fmtDur(fajrMin - currentMinutes)}`
                                : `🌅 Suhoor in ${fmtDur(fajrMin - currentMinutes)}`;
                        } else if (currentMinutes < maghribMin) {
                            studyRmPill.textContent = isItLang
                                ? `🌇 Iftar tra ${fmtDur(maghribMin - currentMinutes)}`
                                : `🌇 Iftar in ${fmtDur(maghribMin - currentMinutes)}`;
                        } else {
                            studyRmPill.textContent = isItLang ? '🌙 Iftar Mubarak!' : '🌙 Iftar Mubarak!';
                        }
                        studyRmPill.classList.remove('hidden');
                    }
                } else {
                    const studyRmPill = document.getElementById('study-ramadan-pill');
                    if (studyRmPill) studyRmPill.classList.add('hidden');
                }
            };

            window.updatePrayerCountdownAndHighlights = updatePrayerCountdownAndHighlights;
            updatePrayerCountdownAndHighlights();

            // Keep countdown live every 30 seconds
            if (window._prayerTickerInterval) clearInterval(window._prayerTickerInterval);
            window._prayerTickerInterval = setInterval(updatePrayerCountdownAndHighlights, 30000);
        };

        try {
            // Fetch cached prayer times from backend API when running on a backend server, or go directly to Aladhan on static hosting
            let timings = null;
            let hijriData = null;
            const hasLocalPrayerApi = ['localhost', '127.0.0.1'].includes(window.location.hostname) ||
                window.location.hostname.includes('admin.asmpolimi.it') ||
                window.location.hostname.includes('onrender.com');
            if (hasLocalPrayerApi) {
                try {
                    const response = await fetch('/api/prayer_times');
                    if (response.ok) {
                        const result = await response.json();
                        if (result && result.success && result.data) {
                            timings = result.data;
                            if (result.hijri) hijriData = result.hijri;
                        }
                    }
                } catch (e) { }
            }

            if (!timings) {
                // Direct call for GitHub Pages / static hosting
                const directRes = await fetch('https://api.aladhan.com/v1/timingsByCity?city=Milan&country=Italy&method=2');
                if (directRes.ok) {
                    const directData = await directRes.json();
                    if (directData && directData.data && directData.data.timings) {
                        timings = directData.data.timings;
                        if (directData.data.date && directData.data.date.hijri) {
                            hijriData = directData.data.date.hijri;
                        }
                    }
                }
            }

            if (timings) {
                updatePrayerUI(timings);
            } else {
                updatePrayerUI(defaultTimings);
            }

            updateIslamicCalendarUI(hijriData);
        } catch (error) {
            console.warn('Error fetching live prayer times, using Milan defaults:', error);
            updatePrayerUI(defaultTimings);
            updateIslamicCalendarUI(null);
        }
    }

    // ========================================================
    // Islamic Hijri Calendar & Key Holy Events System
    // ========================================================
    const HIJRI_MONTHS_INFO = [
        { number: 1, en: "Muharram", it: "Muharram", ar: "مُحَرَّم", sacred: true, notesEn: "Islamic New Year & Ashura (10th)", notesIt: "Capodanno Islamico & Ashura (10°)" },
        { number: 2, en: "Safar", it: "Safar", ar: "صَفَر", sacred: false, notesEn: "Second month of the lunar year", notesIt: "Secondo mese lunare" },
        { number: 3, en: "Rabi' al-Awwal", it: "Rabi' al-Awwal", ar: "رَبِيع الأَوَّل", sacred: false, notesEn: "Birth of Prophet Muhammad ﷺ (Mawlid)", notesIt: "Nascita del Profeta Muhammad ﷺ (Mawlid)" },
        { number: 4, en: "Rabi' al-Thani", it: "Rabi' al-Thani", ar: "رَبِيع الآخِر", sacred: false, notesEn: "Fourth lunar month", notesIt: "Quarto mese lunare" },
        { number: 5, en: "Jumada al-Ula", it: "Jumada al-Ula", ar: "جُمَادَى الأُولَى", sacred: false, notesEn: "Fifth lunar month", notesIt: "Quinto mese lunare" },
        { number: 6, en: "Jumada al-Akhirah", it: "Jumada al-Akhirah", ar: "جُمَادَى الآخِرَة", sacred: false, notesEn: "Sixth lunar month", notesIt: "Sesto mese lunare" },
        { number: 7, en: "Rajab", it: "Rajab", ar: "رَجَب", sacred: true, notesEn: "Sacred Month & Al-Isra' wal-Mi'raj (27th)", notesIt: "Mese Sacro & Al-Isra' wal-Mi'raj (27°)" },
        { number: 8, en: "Sha'ban", it: "Sha'ban", ar: "شَعْبَان", sacred: false, notesEn: "Preparation for Ramadan", notesIt: "Mese di preparazione al Ramadan" },
        { number: 9, en: "Ramadan", it: "Ramadan", ar: "رَمَضَان", sacred: false, blessed: true, notesEn: "Holy Month of Fasting & Laylat al-Qadr", notesIt: "Mese Sacro del Digiuno & Laylat al-Qadr" },
        { number: 10, en: "Shawwal", it: "Shawwal", ar: "شَوَّال", sacred: false, notesEn: "Eid al-Fitr & 6 Sunnah fasting days", notesIt: "Eid al-Fitr & 6 giorni di digiuno Sunnah" },
        { number: 11, en: "Dhu al-Qi'dah", it: "Dhu al-Qi'dah", ar: "ذُو القَعْدَة", sacred: true, notesEn: "Sacred Month of truce before Hajj", notesIt: "Mese Sacro di tregua prima dell'Hajj" },
        { number: 12, en: "Dhu al-Hijjah", it: "Dhu al-Hijjah", ar: "ذُو الحِجَّة", sacred: true, notesEn: "Hajj, Day of Arafah (9th) & Eid al-Adha (10th)", notesIt: "Hajj, Giorno di Arafah (9°) & Eid al-Adha (10°)" }
    ];

    function getNativeHijriParts(date = new Date()) {
        try {
            const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
                day: 'numeric',
                month: 'numeric',
                year: 'numeric'
            }).formatToParts(date);
            const res = {};
            for (const p of parts) {
                if (p.type === 'day') res.day = parseInt(p.value, 10);
                if (p.type === 'month') res.month = parseInt(p.value, 10);
                if (p.type === 'year') res.year = parseInt(p.value.replace(/[^0-9]/g, ''), 10);
            }
            return res;
        } catch (e) {
            return { day: 15, month: 5, year: 1448 };
        }
    }

    function findNextHijriTarget(targetMonth, targetDay) {
        const todayMid = new Date();
        todayMid.setHours(12, 0, 0, 0);
        for (let i = 0; i <= 390; i++) {
            const d = new Date(todayMid.getTime() + i * 86400000);
            const h = getNativeHijriParts(d);
            if (h.month === targetMonth && h.day === targetDay) {
                return { date: d, daysLeft: i, hijriYear: h.year };
            }
        }
        return null;
    }

    function getMoonPhaseForHijriDay(day) {
        const d = parseInt(day, 10) || 1;
        if (d <= 1) {
            return { emoji: '🌒', nameEn: 'Waxing Crescent (Hilal)', nameIt: 'Luna Crescente (Hilal)', ar: 'هلال أول الشهر' };
        } else if (d <= 6) {
            return { emoji: '🌒', nameEn: 'Waxing Crescent (Hilal)', nameIt: 'Luna Crescente (Hilal)', ar: 'هلال متزايد' };
        } else if (d <= 9) {
            return { emoji: '🌓', nameEn: 'First Quarter', nameIt: 'Primo Quarto', ar: 'التربيع الأول' };
        } else if (d <= 13) {
            return { emoji: '🌔', nameEn: 'Waxing Gibbous', nameIt: 'Gibbosa Crescente', ar: 'أحدب متزايد' };
        } else if (d <= 16) {
            return { emoji: '🌕', nameEn: 'Full Moon (Badr)', nameIt: 'Luna Piena (Badr)', ar: 'بدر التمام' };
        } else if (d <= 20) {
            return { emoji: '🌖', nameEn: 'Waning Gibbous', nameIt: 'Gibbosa Calante', ar: 'أحدب متناقص' };
        } else if (d <= 24) {
            return { emoji: '🌗', nameEn: 'Third Quarter', nameIt: 'Ultimo Quarto', ar: 'التربيع الثاني' };
        } else if (d <= 28) {
            return { emoji: '🌘', nameEn: 'Waning Crescent', nameIt: 'Luna Calante', ar: 'هلال متناقص' };
        } else {
            return { emoji: '🌑', nameEn: 'New Moon', nameIt: 'Luna Nuova', ar: 'محاق' };
        }
    }

    function updateIslamicCalendarUI(hijriData) {
        window.updateIslamicCalendarUI = updateIslamicCalendarUI;
        if (hijriData) window._lastHijriData = hijriData;
        const apiData = hijriData || window._lastHijriData;

        let day = 15;
        let monthNum = 5;
        let year = 1448;
        let monthObj = HIJRI_MONTHS_INFO[4];

        if (apiData && apiData.month && apiData.month.number) {
            day = parseInt(apiData.day, 10) || 15;
            monthNum = parseInt(apiData.month.number, 10) || 5;
            year = parseInt(apiData.year, 10) || 1448;
            monthObj = HIJRI_MONTHS_INFO[monthNum - 1] || HIJRI_MONTHS_INFO[4];
        } else {
            const nativeParts = getNativeHijriParts(new Date());
            day = nativeParts.day || 15;
            monthNum = nativeParts.month || 5;
            year = nativeParts.year || 1448;
            monthObj = HIJRI_MONTHS_INFO[monthNum - 1] || HIJRI_MONTHS_INFO[4];
        }

        const isIt = (currentLang === 'it');
        const monthName = isIt ? monthObj.it : monthObj.en;
        const hijriFormatted = `${day} ${monthName} ${year} AH`;
        const hijriArabicFormatted = `${day} ${monthObj.ar} ${year} هـ`;

        // 1. Update Prayer Times Card Hijri Date Badge & Moon Icon
        const prayerHijriEl = document.getElementById('current-hijri-date');
        if (prayerHijriEl) prayerHijriEl.textContent = hijriFormatted;
        const prayerHijriArEl = document.getElementById('current-hijri-ar');
        if (prayerHijriArEl) prayerHijriArEl.textContent = hijriArabicFormatted;

        // 2. Update Feature Card on Islamic Calendar section
        const heroHijriEl = document.getElementById('hijri-full-display');
        if (heroHijriEl) heroHijriEl.textContent = hijriFormatted;
        const heroHijriArEl = document.getElementById('hijri-arabic-display');
        if (heroHijriArEl) heroHijriArEl.textContent = hijriArabicFormatted;

        // 3. Dynamic Moon Phase Emoji based on current day of month (🌑🌒🌓🌔🌕🌖🌗🌘)
        const moonPhase = getMoonPhaseForHijriDay(day);
        const moonArtEl = document.getElementById('hijri-moon-phase-art');
        if (moonArtEl) moonArtEl.textContent = moonPhase.emoji;

        const lunarEmojiEl = document.getElementById('hijri-lunar-emoji');
        if (lunarEmojiEl) lunarEmojiEl.textContent = moonPhase.emoji;

        const lunarTextEl = document.getElementById('hijri-lunar-phase-text');
        if (lunarTextEl) {
            const phaseName = isIt ? moonPhase.nameIt : moonPhase.nameEn;
            lunarTextEl.textContent = `${phaseName} • ${moonPhase.ar}`;
        }

        const prayerMoonBadge = document.querySelector('#prayer-hijri-badge .hijri-badge-icon');
        if (prayerMoonBadge) prayerMoonBadge.textContent = moonPhase.emoji;
        const prayerMoonArt = document.getElementById('prayer-moon-phase-art');
        if (prayerMoonArt) prayerMoonArt.textContent = moonPhase.emoji;

        // Sync concise Hijri badge in Homepage Live Hero Pill
        const heroHijriShortEl = document.getElementById('hero-hijri-short');
        const heroHijriSepEl = document.getElementById('hero-hijri-sep');
        if (heroHijriShortEl) {
            heroHijriShortEl.textContent = `${moonPhase.emoji} ${day} ${monthName} ${year}`;
            if (heroHijriSepEl) heroHijriSepEl.classList.remove('hidden');
        }

        // 3b. Automatic Ramadan Mode (activates automatically in Hijri Month 9, or via ?ramadan=1 preview)
        let isRamadanPreview = false;
        try {
            isRamadanPreview = new URLSearchParams(window.location.search).get('ramadan') === '1';
        } catch (e) { }
        const isRamadanActive = (monthNum === 9) || isRamadanPreview;
        window._ramadanModeState = {
            active: isRamadanActive,
            day: monthNum === 9 ? day : 0,
            year,
            isPreview: isRamadanPreview
        };
        document.body.classList.toggle('ramadan-mode', isRamadanActive);

        const ramadanBarEl = document.getElementById('ramadan-mode-bar');
        const ramadanBadgeEl = document.getElementById('ramadan-day-badge');
        if (ramadanBarEl) {
            ramadanBarEl.classList.toggle('hidden', !isRamadanActive);
            if (isRamadanActive && ramadanBadgeEl) {
                if (monthNum === 9) {
                    ramadanBadgeEl.textContent = isIt
                        ? `🌙 ${day}° giorno di Ramadan`
                        : `🌙 Ramadan Day ${day}`;
                } else {
                    ramadanBadgeEl.textContent = isIt
                        ? '🌙 Ramadan Mubarak (Anteprima)'
                        : '🌙 Ramadan Mubarak (Preview)';
                }
            }
        }
        if (isRamadanActive && typeof window.updatePrayerCountdownAndHighlights === 'function') {
            window.updatePrayerCountdownAndHighlights();
        }

        // 4. Calculate Upcoming Islamic Events
        const eventsData = [
            {
                id: 'ramadan',
                icon: '🌙',
                nameEn: 'Ramadan',
                nameIt: 'Ramadan',
                targetMonth: 9,
                targetDay: 1,
                titleEn: '1 Ramadan',
                titleIt: '1 Ramadan'
            },
            {
                id: 'eid-fitr',
                icon: '✨',
                nameEn: 'Eid al-Fitr',
                nameIt: 'Eid al-Fitr',
                targetMonth: 10,
                targetDay: 1,
                titleEn: '1 Shawwal',
                titleIt: '1 Shawwal'
            },
            {
                id: 'arafah',
                icon: '⛰️',
                nameEn: 'Day of Arafah',
                nameIt: 'Giorno di Arafah',
                targetMonth: 12,
                targetDay: 9,
                titleEn: '9 Dhu al-Hijjah',
                titleIt: '9 Dhu al-Hijjah'
            },
            {
                id: 'eid-adha',
                icon: '🕋',
                nameEn: 'Eid al-Adha',
                nameIt: 'Eid al-Adha',
                targetMonth: 12,
                targetDay: 10,
                titleEn: '10 Dhu al-Hijjah',
                titleIt: '10 Dhu al-Hijjah'
            }
        ];

        let nearestIslamicEv = null;

        eventsData.forEach(ev => {
            const target = findNextHijriTarget(ev.targetMonth, ev.targetDay);
            if (!target) return;

            if (!nearestIslamicEv || target.daysLeft < nearestIslamicEv.target.daysLeft) {
                nearestIslamicEv = { ev, target };
            }

            const dateOptions = { day: 'numeric', month: 'long', year: 'numeric' };
            const gregDateStr = '~ ' + target.date.toLocaleDateString(isIt ? 'it-IT' : 'en-US', dateOptions);
            const hijriDateStr = `${isIt ? ev.titleIt : ev.titleEn} ${target.hijriYear} AH`;

            let countdownText = '';
            let isToday = false;
            if (target.daysLeft === 0) {
                countdownText = isIt ? '🎉 Oggi!' : '🎉 Today!';
                isToday = true;
            } else if (target.daysLeft === 1) {
                countdownText = isIt ? '⏳ Domani!' : '⏳ Tomorrow!';
            } else {
                countdownText = isIt ? `⏳ tra ${target.daysLeft} giorni` : `⏳ in ${target.daysLeft} days`;
            }

            // Update Home card
            const countEl = document.getElementById(`countdown-${ev.id}`);
            if (countEl) {
                countEl.textContent = countdownText;
                if (isToday) countEl.classList.add('today');
                else countEl.classList.remove('today');
            }
            const gregEl = document.getElementById(`date-greg-${ev.id}`);
            if (gregEl) gregEl.textContent = gregDateStr;
            const hijriEl = document.getElementById(`date-hijri-${ev.id}`);
            if (hijriEl) hijriEl.textContent = hijriDateStr;

            // Update Events page card if present
            const evCountEl = document.getElementById(`events-countdown-${ev.id}`);
            if (evCountEl) {
                evCountEl.textContent = countdownText;
                if (isToday) evCountEl.classList.add('today');
                else evCountEl.classList.remove('today');
            }
            const evGregEl = document.getElementById(`events-date-greg-${ev.id}`);
            if (evGregEl) evGregEl.textContent = gregDateStr;
        });

        // Update Homepage Hero Next Islamic Event Pill
        if (nearestIslamicEv) {
            const { ev, target } = nearestIslamicEv;
            const heroEvPill = document.getElementById('hero-next-islamic-event-pill');
            const heroEvIcon = document.getElementById('hero-islamic-event-icon');
            const heroEvName = document.getElementById('hero-islamic-event-name');
            const heroEvCountdown = document.getElementById('hero-islamic-event-countdown');

            if (heroEvPill) heroEvPill.href = `/islamic-events/${ev.id}/`;
            if (heroEvIcon) heroEvIcon.textContent = ev.icon;
            if (heroEvName) heroEvName.textContent = isIt ? ev.nameIt : ev.nameEn;
            if (heroEvCountdown) {
                if (target.daysLeft === 0) {
                    heroEvCountdown.textContent = isIt ? 'Oggi!' : 'Today!';
                } else if (target.daysLeft === 1) {
                    heroEvCountdown.textContent = isIt ? 'Domani!' : 'Tomorrow!';
                } else {
                    heroEvCountdown.textContent = isIt ? `tra ${target.daysLeft} giorni` : `in ${target.daysLeft} days`;
                }
            }
        }

        // 4. Populate 12-Month Explorer Grid
        const monthsContainer = document.getElementById('hijri-months-container');
        if (monthsContainer) {
            monthsContainer.innerHTML = HIJRI_MONTHS_INFO.map(m => {
                const isCurrent = (m.number === monthNum);
                const currentBadge = isCurrent
                    ? `<span class="month-tag-current">${isIt ? 'Mese Attuale' : 'Current Month'}</span>`
                    : '';
                const sacredBadge = m.sacred
                    ? `<span class="month-tag-sacred">${isIt ? 'Mese Sacro' : 'Sacred Month'}</span>`
                    : '';
                const notes = isIt ? m.notesIt : m.notesEn;

                return `
                    <div class="hijri-month-tile ${isCurrent ? 'current-active-month' : ''}">
                        <div class="month-num-pill">${m.number} / 12</div>
                        <div class="month-name-en">${isIt ? m.it : m.en}</div>
                        <div class="month-name-ar" dir="rtl">${m.ar}</div>
                        <div>${currentBadge}${sacredBadge}</div>
                        <div class="month-brief-notes">${notes}</div>
                    </div>
                `;
            }).join('');
        }
    }
    window.updateIslamicCalendarUI = updateIslamicCalendarUI;

    // Instant local rendering
    updateIslamicCalendarUI(null);

    // Explorer Accordion Toggle
    const explorerToggle = document.getElementById('hijri-explorer-toggle');
    const explorerContainer = document.getElementById('hijri-months-container');
    if (explorerToggle && explorerContainer) {
        explorerToggle.addEventListener('click', () => {
            const isHidden = explorerContainer.classList.contains('hidden');
            if (isHidden) {
                explorerContainer.classList.remove('hidden');
                explorerToggle.setAttribute('aria-expanded', 'true');
            } else {
                explorerContainer.classList.add('hidden');
                explorerToggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Islamic Events Horizontal Scrolling Drag Helper
    document.querySelectorAll('.islamic-events-grid').forEach(slider => {
        let isDown = false;
        let startX, scrollLeft;
        slider.addEventListener('mousedown', (e) => {
            isDown = true;
            slider.classList.add('is-dragging');
            startX = e.pageX - slider.offsetLeft;
            scrollLeft = slider.scrollLeft;
        });
        slider.addEventListener('mouseleave', () => {
            isDown = false;
            slider.classList.remove('is-dragging');
        });
        slider.addEventListener('mouseup', () => {
            isDown = false;
            slider.classList.remove('is-dragging');
        });
        slider.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - slider.offsetLeft;
            const walk = (x - startX) * 1.5;
            slider.scrollLeft = scrollLeft - walk;
        });
    });

    fetchPrayerTimes();

    // Universal Toast Notification Helper
    function showAsmToast(message) {
        let toast = document.getElementById('asm-global-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'asm-global-toast';
            toast.className = 'asm-toast-notification';
            toast.setAttribute('role', 'status');
            toast.setAttribute('aria-live', 'polite');
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<span>✓</span> <span>${message}</span>`;
        toast.classList.add('show');

        clearTimeout(window._asmToastTimeout);
        window._asmToastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 2800);
    }
    window.showAsmToast = showAsmToast;

    // Curated uplifting, inspirational, and student-relevant Ayat
    const CURATED_STUDENT_AYAT = [
        // Seeking Knowledge & Wisdom
        {
            surah: 20, ayah: "114",
            theme: "📚 Seeking Knowledge",
            surahName: "Taha",
            arabic: "وَقُل رَّبِّ زِدْنِي عِلْمًا",
            english: "And say: 'My Lord, increase me in knowledge.'",
            italian: "E di': «Signore, accresci la mia conoscenza»."
        },
        {
            surah: 39, ayah: "9",
            theme: "💡 Wisdom & Reflection",
            surahName: "Az-Zumar",
            arabic: "قُلْ هَلْ يَسْتَوِي الَّذِينَ يَعْلَمُونَ وَالَّذِينَ لَا يَعْلَمُونَ ۗ إِنَّمَا يَتَذَكَّرُ أُولُو الْأَلْبَابِ",
            english: "Say: 'Are those who know equal to those who do not know?' Only they will remember who are people of understanding.",
            italian: "Di': «Sono forse uguali coloro che sanno e coloro che non sanno?» Solo gli uomini dotati di intelletto riflettono."
        },
        {
            surah: 58, ayah: "11",
            theme: "🎓 Status of Knowledge",
            surahName: "Al-Mujadila",
            arabic: "يَرْفَعِ اللَّهُ الَّذِينَ آمَنُوا مِنكُمْ وَالَّذِينَ أُوتُوا الْعِلْمَ دَرَجَاتٍ",
            english: "Allah will raise those who have believed among you and those who were given knowledge, by degrees.",
            italian: "Allah innalzerà di molti gradi coloro tra voi che credono e coloro a cui è stata data la scienza."
        },
        {
            surah: 96, ayah: "1-5",
            theme: "🖋️ Seeking Knowledge",
            surahName: "Al-Alaq",
            arabic: "اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ ۝ اقْرَأْ وَرَبُّكَ الْأَكْرَمُ ۝ الَّذِي عَلَّمَ بِالْقَلَمِ ۝ عَلَّمَ الْإِنسَانَ مَا لَمْ يَعْلَمْ",
            english: "Recite in the name of your Lord who created... taught by the pen, taught man that which he knew not.",
            italian: "Leggi, in nome del tuo Signore che ha creato... Colui che ha insegnato per mezzo del calamo, ha insegnato all'uomo ciò che non sapeva."
        },
        // Effort, Hardship & Perseverance (Exams & Studies)
        {
            surah: 94, ayah: "5-6",
            theme: "🌱 Perseverance & Ease",
            surahName: "Ash-Sharh",
            arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا",
            english: "For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.",
            italian: "In verità, con la difficoltà c'è la facilità. Sì, con la difficoltà c'è la facilità."
        },
        {
            surah: 53, ayah: "39-40",
            theme: "🎯 Dedication & Effort",
            surahName: "An-Najm",
            arabic: "وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ ۝ وَأَنَّ سَعْيَهُ سَوْفَ يُرَىٰ",
            english: "And that there is not for man except that [good] for which he strives, and that his effort is going to be seen.",
            italian: "E che l'uomo non otterrà che il frutto dei suoi sforzi, e che il suo impegno sarà presto mostrato."
        },
        {
            surah: 2, ayah: "286",
            theme: "💪 Inner Strength",
            surahName: "Al-Baqarah",
            arabic: "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا",
            english: "Allah does not burden a soul beyond that it can bear.",
            italian: "Allah non impone ad alcuna anima un carico superiore alle sue capacità."
        },
        {
            surah: 2, ayah: "153",
            theme: "🤲 Patience & Prayer",
            surahName: "Al-Baqarah",
            arabic: "يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
            english: "O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.",
            italian: "O voi che credete, cercate aiuto nella pazienza e nella preghiera. In verità, Allah è con i pazienti."
        },
        {
            surah: 3, ayah: "200",
            theme: "🏆 Steadfastness",
            surahName: "Ali 'Imran",
            arabic: "يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ",
            english: "O you who have believed, persevere and endure and remain steadfast and conscious of Allah that you may succeed.",
            italian: "O voi che credete, perseverate nella pazienza e siate saldi, e temete Allah affinché possiate prosperare."
        },
        {
            surah: 3, ayah: "139",
            theme: "✨ Resilience & Dignity",
            surahName: "Ali 'Imran",
            arabic: "وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
            english: "So do not weaken and do not grieve, and you will be superior if you are [true] believers.",
            italian: "Non perdetevi d'animo e non siate tristi, poiché sarete voi i superiori se siete veri credenti."
        },
        // Tawakkul & Overcoming Academic Anxiety
        {
            surah: 65, ayah: "3",
            theme: "🛡️ Trust in Allah (Tawakkul)",
            surahName: "At-Talaq",
            arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ",
            english: "And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His purpose.",
            italian: "E chi confida in Allah, Egli gli basta. In verità, Allah porta a compimento ogni Suo decreto."
        },
        {
            surah: 3, ayah: "159",
            theme: "🎯 Focus & Reliance",
            surahName: "Ali 'Imran",
            arabic: "فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ",
            english: "And when you have decided, then rely upon Allah. Indeed, Allah loves those who rely [upon Him].",
            italian: "E quando hai preso una decisione, riponi la tua fiducia in Allah. In verità, Allah ama coloro che confidano in Lui."
        },
        {
            surah: 13, ayah: "28",
            theme: "🕊️ Inner Peace",
            surahName: "Ar-Ra'd",
            arabic: "الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
            english: "Those who believe and whose hearts find rest in the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts find peace.",
            italian: "Coloro che credono e i cui cuori si rasserenano al ricordo di Allah. Non è forse al ricordo di Allah che i cuori trovano pace?"
        },
        {
            surah: 2, ayah: "186",
            theme: "🤲 Divine Nearness",
            surahName: "Al-Baqarah",
            arabic: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ",
            english: "And when My servants ask you concerning Me - indeed I am near. I respond to the call of the caller when he calls upon Me.",
            italian: "E quando i Miei servi ti chiedono di Me, ebbene Io sono vicino. Rispondo all'invocazione di chi Mi invoca quando Mi chiama."
        },
        {
            surah: 3, ayah: "173",
            theme: "🛡️ Supreme Protector",
            surahName: "Ali 'Imran",
            arabic: "الَّذِينَ قَالَ لَهُمُ النَّاسُ إِنَّ النَّاسَ قَدْ جَمَعُوا لَكُمْ فَاخْشَوْهُمْ فَزَادَهُمْ إِيمَانًا وَقَالُوا حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
            english: "Sufficient for us is Allah, and [He is] the best Disposer of affairs.",
            italian: "Allah ci basta, ed Egli è il migliore dei protettori."
        },
        // Dua for Mental Clarity & Academic Success
        {
            surah: 20, ayah: "25-28",
            theme: "📖 Dua'a for Clarity & Ease",
            surahName: "Taha",
            arabic: "رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا قَوْلِي",
            english: "My Lord, expand for me my chest [with assurance], and ease for me my task, and untie the knot from my tongue that they may understand my speech.",
            italian: "Signore, aprimi il petto, rendi facile la mia missione e sciogli il nodo della mia lingua affinché comprendano il mio discorso."
        },
        {
            surah: 2, ayah: "201",
            theme: "⚖️ Balanced Success",
            surahName: "Al-Baqarah",
            arabic: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
            english: "Our Lord, give us in this world [that which is] good and in the Hereafter [that which is] good and protect us from the punishment of the Fire.",
            italian: "Signore nostro, concedici il bene in questa vita e il bene nell'Altra, e proteggici dal tormento del Fuoco."
        },
        // Hope & Relief
        {
            surah: 93, ayah: "3-5",
            theme: "🌅 Brighter Tomorrow",
            surahName: "Ad-Duha",
            arabic: "مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ ۝ وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ ۝ وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ",
            english: "Your Lord has not forsaken you, nor has He detested. And what is to come is better for you than what has passed. And your Lord is going to give you, and you will be well-pleased.",
            italian: "Il tuo Signore non ti ha abbandonato e non ti disprezza. E la vita futura sarà per te migliore della presente, e il tuo Signore ti colmerà di doni e ne sarai soddisfatto."
        },
        {
            surah: 39, ayah: "53",
            theme: "💖 Boundless Mercy",
            surahName: "Az-Zumar",
            arabic: "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا",
            english: "Say: 'O My servants who have transgressed against themselves, do not despair of the mercy of Allah. Indeed, Allah forgives all sins.'",
            italian: "Di': «O Miei servi che avete ecceduto contro voi stessi, non disperate della misericordia di Allah. In verità, Allah perdona tutti i peccati»."
        },
        // Excellence (Ihsan) & Gratitude
        {
            surah: 18, ayah: "30",
            theme: "🌟 Excellence (Ihsan)",
            surahName: "Al-Kahf",
            arabic: "إِنَّ الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ إِنَّا لَا نُضِيعُ أَجْرَ مَنْ أَحْسَنَ عَمَلًا",
            english: "Indeed, those who have believed and done righteous deeds - We will not allow to be lost the reward of any who did well in deeds.",
            italian: "In verità, coloro che credono e compiono il bene: non lasceremo andare perduta la ricompensa di chi avrà agito al meglio."
        },
        {
            surah: 55, ayah: "60",
            theme: "✨ Goodness Rewarded",
            surahName: "Ar-Rahman",
            arabic: "هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ",
            english: "Is the reward for goodness [anything] other than goodness?",
            italian: "Quale può essere la ricompensa del bene, se non il bene stesso?"
        },
        {
            surah: 14, ayah: "7",
            theme: "📈 Gratitude & Growth",
            surahName: "Ibrahim",
            arabic: "وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
            english: "And [remember] when your Lord proclaimed: 'If you are grateful, I will surely increase you [in favor].'",
            italian: "E ricorda quando il tuo Signore proclamò: «Se sarete riconoscenti, certamente aumenterò la Mia grazia su di voi»."
        },
        {
            surah: 2, ayah: "152",
            theme: "🌿 Mindfulness & Gratitude",
            surahName: "Al-Baqarah",
            arabic: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ",
            english: "So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
            italian: "Ricordatevi di Me e Io Mi ricorderò di voi; siatemi riconoscenti e non siate ingrati."
        },
        // Brotherhood & Mutual Support
        {
            surah: 49, ayah: "10",
            theme: "🤝 Brotherhood & Unity",
            surahName: "Al-Hujurat",
            arabic: "إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ فَأَصْلِحُوا بَيْنَ أَخَوَيْكُمْ ۚ وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُرْحَمُونَ",
            english: "The believers are but brothers, so make settlement between your brothers. And fear Allah that you may receive mercy.",
            italian: "I credenti sono fratelli: ristabilite dunque la concordia tra i vostri fratelli e temete Allah affinché vi sia usata misericordia."
        },
        {
            surah: 3, ayah: "103",
            theme: "🔗 Holding Together",
            surahName: "Ali 'Imran",
            arabic: "وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا",
            english: "And hold firmly to the rope of Allah all together and do not become divided.",
            italian: "E stringetevi tutti insieme alla corda di Allah e non vi dividete."
        },
        {
            surah: 5, ayah: "2",
            theme: "🤝 Cooperation in Good",
            surahName: "Al-Ma'idah",
            arabic: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ۖ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ",
            english: "And cooperate in righteousness and piety, but do not cooperate in sin and aggression.",
            italian: "Aiutatevi gli uni con gli altri nella virtù e nella pietà, e non sostenetevi nel peccato e nell'ingiustizia."
        },
        // Time & Purpose
        {
            surah: 103, ayah: "1-3",
            theme: "⏳ Value of Time",
            surahName: "Al-'Asr",
            arabic: "وَالْعَصْرِ ۝ إِنَّ الْإِنسَانَ لَفِي خُسْرٍ ۝ إِلَّا الَّذِينَ آمَنُوا وَعَمِلُوا الصَّالِحَاتِ وَتَوَاصَوْا بِالْحَقِّ وَتَوَاصَوْا بِالصَّبْرِ",
            english: "By time, indeed mankind is in loss, except for those who have believed and done righteous deeds and advised each other to truth and advised each other to patience.",
            italian: "Per il Tempo! In verità l'essere umano è in perdita, eccetto coloro che credono, compiono il bene e si esortano a vicenda alla verità e alla pazienza."
        }
    ];

    let currentAyahIndex = -1;
    let currentAyahData = null;

    // Deterministic daily Ayah index based on day of the year
    function getDailyAyahIndex() {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now - start;
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);
        return dayOfYear % CURATED_STUDENT_AYAT.length;
    }

    function renderCuratedAyah(ayahItem, isShuffle = false) {
        const arabicDisplay = document.getElementById('daily-ayah-arabic');
        const englishDisplay = document.getElementById('daily-ayah-text');
        const ayahRef = document.getElementById('daily-ayah-ref');
        const contentWrap = document.getElementById('daily-ayah-content-wrap');
        const shuffleBtn = document.getElementById('shuffle-ayah-btn');

        if (isShuffle && shuffleBtn) {
            const syncIcon = shuffleBtn.querySelector('.sync-icon');
            if (syncIcon) {
                syncIcon.classList.add('spinning');
                setTimeout(() => syncIcon.classList.remove('spinning'), 700);
            }
        }

        if (contentWrap) {
            contentWrap.style.transition = 'opacity 0.22s ease';
            contentWrap.style.opacity = '0.3';
        }

        setTimeout(() => {
            const isIt = currentLang === 'it';
            const translatedText = (isIt && ayahItem.italian) ? ayahItem.italian : ayahItem.english;
            const surahPrefix = isIt ? 'Sura' : 'Surah';

            currentAyahData = {
                arabic: ayahItem.arabic,
                english: ayahItem.english,
                italian: ayahItem.italian,
                currentTranslation: translatedText,
                surah: ayahItem.surahName,
                ayahNumber: ayahItem.ayah
            };

            if (arabicDisplay) arabicDisplay.textContent = ayahItem.arabic;
            if (englishDisplay) englishDisplay.textContent = `"${translatedText}"`;
            if (ayahRef) ayahRef.textContent = `— ${surahPrefix} ${ayahItem.surahName} (${ayahItem.surah}:${ayahItem.ayah})`;

            if (contentWrap) {
                contentWrap.style.opacity = '1';
            }
        }, isShuffle ? 180 : 0);
    }

    function shuffleCuratedAyah() {
        if (CURATED_STUDENT_AYAT.length <= 1) return;
        let nextIndex;
        do {
            nextIndex = Math.floor(Math.random() * CURATED_STUDENT_AYAT.length);
        } while (nextIndex === currentAyahIndex);
        currentAyahIndex = nextIndex;
        renderCuratedAyah(CURATED_STUDENT_AYAT[currentAyahIndex], true);
    }

    // Initialize daily ayah
    if (document.getElementById('daily-ayah-content-wrap')) {
        currentAyahIndex = getDailyAyahIndex();
        renderCuratedAyah(CURATED_STUDENT_AYAT[currentAyahIndex], false);
    }

    // Wire up Shuffle Ayah Button
    const shuffleAyahBtn = document.getElementById('shuffle-ayah-btn');
    if (shuffleAyahBtn) {
        shuffleAyahBtn.addEventListener('click', () => {
            shuffleCuratedAyah();
        });
    }

    // Wire up Copy Ayah Button
    const copyAyahBtn = document.getElementById('copy-ayah-btn');
    if (copyAyahBtn) {
        copyAyahBtn.addEventListener('click', () => {
            const arabicEl = document.getElementById('daily-ayah-arabic');
            const englishEl = document.getElementById('daily-ayah-text');
            const refEl = document.getElementById('daily-ayah-ref');

            const arabic = arabicEl ? arabicEl.textContent.trim() : '';
            const english = englishEl ? englishEl.textContent.trim() : '';
            const ref = refEl ? refEl.textContent.trim() : '';

            const shareText = `${arabic}\n\n${english}\n${ref}\n\n(ASM POLIMI - https://asmpolimi.it)`;

            copyTextToClipboard(shareText, () => {
                const t = ASM_I18N[currentLang] || ASM_I18N.en;
                showAsmToast(t.ayah_copied_toast || 'Ayah & translation copied to clipboard! 📋');
                const btnText = document.getElementById('copy-ayah-btn-text');
                if (btnText) {
                    btnText.textContent = t.ayah_copied_btn || 'Copied!';
                    setTimeout(() => {
                        btnText.textContent = t.ayah_copy_btn || 'Copy Ayah';
                    }, 2000);
                }
            }, (err) => {
                console.error('Failed to copy Ayah:', err);
            });
        });
    }

    // Form submission
    const form = document.querySelector('.contact-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button');
            const originalText = btn.textContent;

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const year = document.getElementById('year').value;
            const consentCheckbox = document.getElementById('newsletter-gdpr-consent');

            if (consentCheckbox && !consentCheckbox.checked) {
                consentCheckbox.focus();
                alert('Please confirm your GDPR consent to receive association updates before subscribing.');
                return;
            }

            btn.disabled = true;
            btn.textContent = 'Subscribing...';

            const isLiveDomain = window.location.hostname.includes('asmpolimi.it') || window.location.hostname.endsWith('github.io');
            const endpoints = isLiveDomain
                ? ['https://admin.asmpolimi.it/api/subscribe', '/api/subscribe']
                : ['/api/subscribe', 'https://admin.asmpolimi.it/api/subscribe'];

            let succeeded = false;
            let lastMessage = '';

            for (const endpoint of endpoints) {
                try {
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email, year, consent: true })
                    });
                    if (response.ok) {
                        const result = await response.json();
                        if (result.success) {
                            btn.textContent = result.message || 'Subscribed!';
                            btn.style.backgroundColor = '#047857';
                            btn.style.color = 'white';
                            form.reset();
                            if (consentCheckbox) consentCheckbox.checked = false;
                            succeeded = true;
                            break;
                        } else {
                            lastMessage = result.message || 'Error subscribing.';
                        }
                    }
                } catch (err) {
                    console.warn(`Failed to connect to ${endpoint}:`, err);
                }
            }

            if (!succeeded) {
                alert(lastMessage || 'Unable to complete subscription at this time. Please try again or reach out to us at asm.polimi@gmail.com.');
                btn.textContent = originalText;
            }

            btn.disabled = false;
            setTimeout(() => {
                btn.textContent = originalText;
                btn.style.backgroundColor = '';
                btn.style.color = '';
            }, 3000);
        });
    }

    // GDPR Privacy Modal Controller
    const privacyModal = document.getElementById('privacy-notice-modal');
    if (privacyModal) {
        const openBtns = document.querySelectorAll('.open-privacy-modal-btn');
        const closeBtns = document.querySelectorAll('.close-privacy-modal-btn');

        function openPrivacyModal(e) {
            if (e && e.preventDefault) e.preventDefault();
            privacyModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closePrivacyModal(e) {
            if (e && e.preventDefault) e.preventDefault();
            privacyModal.classList.remove('active');
            document.body.style.overflow = '';
        }

        openBtns.forEach(b => b.addEventListener('click', openPrivacyModal));
        closeBtns.forEach(b => b.addEventListener('click', closePrivacyModal));

        privacyModal.addEventListener('click', (e) => {
            if (e.target === privacyModal) closePrivacyModal(e);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && privacyModal.classList.contains('active')) {
                closePrivacyModal(e);
            }
        });

        window.openPrivacyModal = openPrivacyModal;
        window.closePrivacyModal = closePrivacyModal;
    }

    // Qibla Compass Modal & Live Orientation Controller
    const qiblaModal = document.getElementById('qibla-modal');
    if (qiblaModal) {
        const openQiblaBtns = document.querySelectorAll('.open-qibla-modal-btn');
        const closeQiblaBtns = document.querySelectorAll('.close-qibla-modal-btn');
        const compassDial = document.getElementById('compass-dial-ring');
        const sensorMsg = document.getElementById('qibla-sensor-text');
        const recalibrateBtn = document.getElementById('btn-recalibrate-compass');

        let sensorActive = false;
        let orientationHandler = null;
        let currentListenerType = null;
        let currentDialRotation = 0; // Continuous angle tracking to prevent 360° whip spin

        // Screen orientation helper (portrait vs landscape)
        const getScreenOrientationAngle = () => {
            if (screen.orientation && typeof screen.orientation.angle === 'number') {
                return screen.orientation.angle;
            }
            if (typeof window.orientation === 'number') {
                return window.orientation;
            }
            return 0;
        };

        // 3D Tilt Compensation for Android alpha/beta/gamma
        const computeCompassHeading = (alpha, beta, gamma) => {
            if (alpha === null) return null;
            // When flat or near-flat
            if (Math.abs(beta || 0) < 6 && Math.abs(gamma || 0) < 6) {
                return (360 - alpha) % 360;
            }

            const degToRad = Math.PI / 180;
            const radToDeg = 180 / Math.PI;

            const x = (beta || 0) * degToRad; // pitch
            const y = (gamma || 0) * degToRad; // roll
            const z = (alpha || 0) * degToRad; // yaw

            const cX = Math.cos(x);
            const cY = Math.cos(y);
            const cZ = Math.cos(z);
            const sX = Math.sin(x);
            const sY = Math.sin(y);
            const sZ = Math.sin(z);

            // Device pointing vector components
            const Vx = -cZ * sY - sZ * sX * cY;
            const Vy = -sZ * sY + cZ * sX * cY;

            let heading = Math.atan2(Vx, Vy) * radToDeg;
            if (heading < 0) heading += 360;
            return heading;
        };

        // Smooth continuous dial rotation (shortest path interpolation)
        const setDialHeading = (heading) => {
            if (!compassDial) return;
            const target = -heading;
            let diff = (target - currentDialRotation) % 360;
            if (diff < -180) diff += 360;
            if (diff > 180) diff -= 360;
            currentDialRotation += diff;
            compassDial.style.transform = `rotate(${currentDialRotation}deg)`;
        };

        const stopSensor = () => {
            if (orientationHandler && currentListenerType) {
                window.removeEventListener(currentListenerType, orientationHandler, true);
            }
            // Also ensure regular deviceorientation is cleared
            if (orientationHandler) {
                window.removeEventListener('deviceorientation', orientationHandler, true);
                window.removeEventListener('deviceorientationabsolute', orientationHandler, true);
            }
            orientationHandler = null;
            currentListenerType = null;
            sensorActive = false;
        };

        const startSensor = async () => {
            stopSensor();

            const setupOrientationListener = () => {
                orientationHandler = (event) => {
                    let heading = null;

                    // 1. iOS True North (webkitCompassHeading)
                    if (typeof event.webkitCompassHeading !== 'undefined' && event.webkitCompassHeading !== null) {
                        heading = event.webkitCompassHeading;
                    }
                    // 2. Android deviceorientationabsolute or absolute alpha
                    else if (event.alpha !== null) {
                        const isAbsolute = Boolean(event.absolute || currentListenerType === 'deviceorientationabsolute');
                        if (isAbsolute) {
                            heading = computeCompassHeading(event.alpha, event.beta, event.gamma);
                        } else {
                            heading = (360 - event.alpha) % 360;
                        }
                    }

                    if (heading !== null && !isNaN(heading)) {
                        const screenAngle = getScreenOrientationAngle();
                        heading = (heading + screenAngle + 360) % 360;

                        setDialHeading(heading);

                        if (sensorMsg) {
                            const diff = Math.abs((heading - 124 + 360) % 360);
                            const currentLang = window.currentLang || localStorage.getItem('site_lang') || 'en';
                            const isIt = currentLang === 'it';
                            if (diff < 7 || diff > 353) {
                                sensorMsg.innerHTML = `<strong style="color: #10b981;">🕋 ${isIt ? 'Allineato con la Qibla! Sei rivolto verso la Mecca.' : 'Aligned with Qibla! Facing Makkah.'}</strong>`;
                            } else {
                                const rounded = Math.round(heading);
                                sensorMsg.textContent = isIt
                                    ? `Ruota il telefono finché la Kaaba 🕋 non punta in alto (${rounded}°)`
                                    : `Turn phone until 🕋 Kaaba aligns with the top (${rounded}°)`;
                            }
                        }
                    }
                };

                // Determine whether to use deviceorientationabsolute (Android Chrome) or deviceorientation
                if ('ondeviceorientationabsolute' in window) {
                    currentListenerType = 'deviceorientationabsolute';
                    window.addEventListener('deviceorientationabsolute', orientationHandler, true);
                } else {
                    currentListenerType = 'deviceorientation';
                    window.addEventListener('deviceorientation', orientationHandler, true);
                }

                sensorActive = true;
                if (sensorMsg) {
                    const currentLang = window.currentLang || localStorage.getItem('site_lang') || 'en';
                    sensorMsg.textContent = currentLang === 'it'
                        ? 'Sensore bussola attivo. Ruota il telefono per allinearti con la Kaaba 🕋.'
                        : 'Phone compass active. Rotate phone to align with 🕋 Kaaba.';
                }
            };

            // Request permission on iOS 13+ devices
            if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
                try {
                    const response = await DeviceOrientationEvent.requestPermission();
                    if (response === 'granted') {
                        setupOrientationListener();
                    } else if (sensorMsg) {
                        sensorMsg.textContent = 'Fixed mode (124° SE for Milan). Orientation access not granted.';
                    }
                } catch (err) {
                    console.warn('Device orientation permission error:', err);
                    if (sensorMsg) sensorMsg.textContent = 'Fixed compass mode (124° SE for Milan).';
                }
            } else if ('ondeviceorientationabsolute' in window || 'ondeviceorientation' in window || 'DeviceOrientationEvent' in window) {
                setupOrientationListener();
            } else if (sensorMsg) {
                sensorMsg.textContent = 'Fixed compass mode (124° SE for Milan).';
            }
        };

        const recalibrateCompass = () => {
            stopSensor();
            currentDialRotation = 0;
            if (compassDial) compassDial.style.transform = 'rotate(0deg)';
            if (sensorMsg) {
                const currentLang = window.currentLang || localStorage.getItem('site_lang') || 'en';
                sensorMsg.innerHTML = `<span style="color: #0284c7;">🔄 ${currentLang === 'it' ? 'Calibrazione in corso... Tieni il telefono piatto o muovilo a forma di 8.' : 'Calibrating... Hold phone flat or move in a figure-8 motion.'}</span>`;
            }
            setTimeout(() => {
                if (qiblaModal.classList.contains('active')) {
                    startSensor();
                }
            }, 300);
        };

        if (recalibrateBtn) {
            recalibrateBtn.addEventListener('click', recalibrateCompass);
        }

        // Auto-recalibrate upon screen unlock / tab visibility resume
        document.addEventListener('visibilitychange', () => {
            if (!qiblaModal.classList.contains('active')) return;
            if (document.visibilityState === 'visible') {
                // When user unlocks or returns to phone, re-sync sensors cleanly
                recalibrateCompass();
            } else {
                stopSensor();
            }
        });

        function openQiblaModal(e) {
            if (e && e.preventDefault) e.preventDefault();
            qiblaModal.classList.add('active');
            document.body.style.overflow = 'hidden';
            currentDialRotation = 0;
            startSensor();
        }

        function closeQiblaModal(e) {
            if (e && e.preventDefault) e.preventDefault();
            qiblaModal.classList.remove('active');
            document.body.style.overflow = '';
            stopSensor();
            if (compassDial) compassDial.style.transform = 'rotate(0deg)';
        }

        openQiblaBtns.forEach(btn => btn.addEventListener('click', openQiblaModal));
        closeQiblaBtns.forEach(btn => btn.addEventListener('click', closeQiblaModal));

        qiblaModal.addEventListener('click', (e) => {
            if (e.target === qiblaModal) closeQiblaModal(e);
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && qiblaModal.classList.contains('active')) {
                closeQiblaModal(e);
            }
        });
    }

    // Friday Sunnah checklist functionality
    const sunnahList = document.getElementById('sunnah-checklist');
    if (sunnahList) {
        sunnahList.classList.add('checklist');
        const items = sunnahList.querySelectorAll('li');
        const todayStr = new Date().toISOString().split('T')[0]; // Reset checklist daily
        const savedChecksKey = `sunnahs-checked-${todayStr}`;

        // Get saved indexes from localStorage
        let checkedIndexes = [];
        try {
            const saved = localStorage.getItem(savedChecksKey);
            if (saved) {
                checkedIndexes = JSON.parse(saved);
            } else {
                // Clear old keys to save space
                Object.keys(localStorage).forEach(key => {
                    if (key.startsWith('sunnahs-checked-')) {
                        localStorage.removeItem(key);
                    }
                });
            }
        } catch (e) {
            console.error('Error loading checks', e);
        }

        items.forEach((item, index) => {
            // Apply checked class if loaded from storage
            if (checkedIndexes.includes(index)) {
                item.classList.add('checked');
            }

            // Click listener
            item.addEventListener('click', () => {
                item.classList.toggle('checked');

                // Recalculate checked list
                const currentChecked = [];
                items.forEach((li, idx) => {
                    if (li.classList.contains('checked')) {
                        currentChecked.push(idx);
                    }
                });

                try {
                    localStorage.setItem(savedChecksKey, JSON.stringify(currentChecked));
                } catch (e) {
                    console.error('Error saving checks', e);
                }
            });
        });
    }

    // Gallery Lightbox Modal
    const galleryGrid = document.querySelector('.gallery-grid');
    if (galleryGrid) {
        // Create Lightbox Markup
        const lightbox = document.createElement('div');
        lightbox.id = 'gallery-lightbox';
        lightbox.className = 'lightbox-modal';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', 'Gallery Image Viewer');
        lightbox.innerHTML = `
            <button type="button" class="lightbox-close" aria-label="Close image viewer">&times;</button>
            <div class="lightbox-content">
                <div class="lightbox-card">
                    <img class="lightbox-img" src="" alt="Gallery Image">
                    <div class="caption"></div>
                </div>
            </div>
            <button type="button" class="lightbox-prev" aria-label="Previous image">&#10094;</button>
            <button type="button" class="lightbox-next" aria-label="Next image">&#10095;</button>
        `;
        document.body.appendChild(lightbox);

        const caption = lightbox.querySelector('.caption');
        const closeBtn = lightbox.querySelector('.lightbox-close');
        const prevBtn = lightbox.querySelector('.lightbox-prev');
        const nextBtn = lightbox.querySelector('.lightbox-next');
        let currentIndex = 0;
        let lastTriggerEl = null;

        const openLightbox = (index, triggerEl) => {
            const items = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
            if (index < 0 || index >= items.length) return;
            currentIndex = index;
            if (triggerEl) lastTriggerEl = triggerEl;
            const item = items[index];
            const imgElement = item.querySelector('img');
            const capEl = item.querySelector('.gallery-caption');
            const captionText = capEl ? capEl.textContent : '';

            const lightboxImg = lightbox.querySelector('.lightbox-img');
            if (imgElement && lightboxImg) {
                lightboxImg.src = imgElement.src;
                lightboxImg.alt = imgElement.alt || 'Gallery Image';
            }
            caption.textContent = captionText;

            lightbox.classList.add('show');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        };

        const closeLightbox = () => {
            lightbox.classList.remove('show');
            document.body.style.overflow = '';
            if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
                lastTriggerEl.focus();
                lastTriggerEl = null;
            }
        };

        const showNext = (e) => {
            e.stopPropagation();
            const items = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
            if (!items.length) return;
            currentIndex = (currentIndex + 1) % items.length;
            openLightbox(currentIndex);
        };

        const showPrev = (e) => {
            e.stopPropagation();
            const items = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
            if (!items.length) return;
            currentIndex = (currentIndex - 1 + items.length) % items.length;
            openLightbox(currentIndex);
        };

        // Use event delegation for click & keyboard activation on gallery items
        galleryGrid.addEventListener('click', (e) => {
            const item = e.target.closest('.gallery-item');
            if (!item) return;
            const items = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
            const index = items.indexOf(item);
            if (index !== -1) {
                openLightbox(index, item);
            }
        });
        galleryGrid.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const item = e.target.closest('.gallery-item');
            if (!item) return;
            e.preventDefault();
            const items = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
            const index = items.indexOf(item);
            if (index !== -1) {
                openLightbox(index, item);
            }
        });

        closeBtn.addEventListener('click', closeLightbox);
        lightbox.addEventListener('click', closeLightbox);
        lightbox.querySelector('.lightbox-content').addEventListener('click', (e) => e.stopPropagation());
        nextBtn.addEventListener('click', showNext);
        prevBtn.addEventListener('click', showPrev);

        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('show')) return;
            if (e.key === 'Escape') closeLightbox();
            if (e.key === 'ArrowRight') showNext(e);
            if (e.key === 'ArrowLeft') showPrev(e);
        });
    }

    // Hash Scroll highlight animation flash effect
    document.querySelectorAll('a[href^="#"], a[href*=".html#"]').forEach(anchor => {
        anchor.addEventListener('click', function () {
            const href = this.getAttribute('href');
            const hash = href.includes('#') ? '#' + href.split('#')[1] : null;
            if (hash) {
                const target = document.querySelector(hash);
                if (target) {
                    setTimeout(() => {
                        target.classList.add('flash-target-active');
                        setTimeout(() => {
                            target.classList.remove('flash-target-active');
                        }, 1200);
                    }, 500); // delay to align with scroll finish
                }
            }
        });
    });

    // Scroll Animations Observer
    const scrollObserverOptions = {
        root: null,
        rootMargin: '0px 0px -20px 0px',
        threshold: 0.01
    };

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, scrollObserverOptions);

    window.scrollObserver = scrollObserver; // Expose globally for dynamic elements

    // Watch animation elements
    const revealEls = document.querySelectorAll('.fade-in, .fade-in-up, .scale-in, .slide-in-left, .slide-in-right');
    revealEls.forEach(el => {
        scrollObserver.observe(el);
    });

    // Safety fallback: ensure elements already in/above viewport are never left invisible
    setTimeout(() => {
        document.querySelectorAll('.fade-in:not(.is-visible), .fade-in-up:not(.is-visible), .scale-in:not(.is-visible), .slide-in-left:not(.is-visible), .slide-in-right:not(.is-visible)').forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight + 100) {
                el.classList.add('is-visible');
                scrollObserver.unobserve(el);
            }
        });
    }, 1200);

    // Stagger layout grids automatically
    document.querySelectorAll('.stagger-children').forEach(container => {
        Array.from(container.children).forEach((child, index) => {
            child.style.transitionDelay = `${index * 120}ms`;
            child.classList.add('fade-in-up');
            scrollObserver.observe(child);
        });
    });

    // Universal copy helper with fallback
    function copyTextToClipboard(text, onSuccess, onError) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(onSuccess).catch(err => {
                fallbackCopy(text, onSuccess, onError);
            });
        } else {
            fallbackCopy(text, onSuccess, onError);
        }
    }

    function fallbackCopy(text, onSuccess, onError) {
        try {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.select();
            const successful = document.execCommand('copy');
            document.body.removeChild(textarea);
            if (successful && onSuccess) onSuccess();
            else if (!successful && onError) onError(new Error('execCommand failed'));
        } catch (err) {
            if (onError) onError(err);
        }
    }

    // Click-to-copy badges (Email, PayPal, IBAN, etc. with .copyable-iban)
    document.querySelectorAll('.copyable-iban').forEach(badge => {
        badge.addEventListener('click', (e) => {
            e.preventDefault();
            const textToCopy = badge.getAttribute('data-copy') || badge.childNodes[0].textContent.trim();
            if (!textToCopy) return;

            copyTextToClipboard(textToCopy, () => {
                badge.classList.add('copied');
                setTimeout(() => {
                    badge.classList.remove('copied');
                }, 2000);
            }, (err) => {
                console.error('Failed to copy: ', err);
            });
        });
    });

    // Click-to-copy standalone buttons (.copy-btn)
    document.querySelectorAll('.copy-btn:not(.copyable-iban)').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const textToCopy = btn.getAttribute('data-copy');
            if (!textToCopy) return;

            copyTextToClipboard(textToCopy, () => {
                btn.classList.add('copied');
                const iconCopy = btn.querySelector('.icon-copy');
                const iconCheck = btn.querySelector('.icon-check');
                const copyText = btn.querySelector('.copy-text');
                if (iconCopy) iconCopy.style.display = 'none';
                if (iconCheck) iconCheck.style.display = 'inline-block';
                if (copyText) {
                    btn.dataset.originalText = btn.dataset.originalText || copyText.textContent;
                    copyText.textContent = 'Copied!';
                }

                setTimeout(() => {
                    btn.classList.remove('copied');
                    if (iconCopy) iconCopy.style.display = 'inline-block';
                    if (iconCheck) iconCheck.style.display = 'none';
                    if (copyText && btn.dataset.originalText) {
                        copyText.textContent = btn.dataset.originalText;
                    }
                }, 2000);
            }, (err) => {
                console.error('Failed to copy: ', err);
            });
        });
    });

    // Universal Announcement Banner Loader (reuses shared fetchSiteContent promise to avoid duplicate requests)
    async function initAnnouncementBanner() {
        const banner = document.getElementById('announcement-banner');
        const text = document.getElementById('announcement-text');
        if (!banner || !text) return;

        setTimeout(async () => {
            if (text.innerHTML.trim() !== '') return;

            try {
                const data = await window.fetchSiteContent();
                if (data && data.announcement && data.announcement.trim() !== '') {
                    if (text.innerHTML.trim() === '') {
                        text.innerHTML = formatAnnouncementHtml(data.announcement);
                        banner.classList.remove('hidden');
                        banner.style.display = 'block';
                        document.body.classList.add('has-announcement-banner');
                        window.scheduleAnnouncementAutoHide(20000);
                    }
                }
            } catch (err) { }
        }, 120);
    }

    initAnnouncementBanner();
    initCookieConsent();

    // Close announcement banner button
    const closeBannerBtn = document.getElementById('close-announcement-btn');
    if (closeBannerBtn) {
        closeBannerBtn.addEventListener('click', () => {
            window.hideAnnouncementBanner();
        });
    }

    // Initialize site language from saved preference
    setSiteLanguage(currentLang, false);

});

// Global Auto-hide & Dismiss Controller for Announcement Banner
window.scheduleAnnouncementAutoHide = function (durationMs = 20000) {
    if (window.announcementAutoHideTimer) {
        clearTimeout(window.announcementAutoHideTimer);
    }
    window.announcementAutoHideTimer = setTimeout(() => {
        window.hideAnnouncementBanner();
    }, durationMs);
};

window.hideAnnouncementBanner = function () {
    const banner = document.getElementById('announcement-banner');
    if (!banner || banner.classList.contains('hidden')) return;
    if (window.announcementAutoHideTimer) {
        clearTimeout(window.announcementAutoHideTimer);
        window.announcementAutoHideTimer = null;
    }
    banner.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    banner.style.opacity = '0';
    banner.style.transform = 'translateY(-15px)';
    setTimeout(() => {
        banner.classList.add('hidden');
        banner.style.display = 'none';
        document.body.classList.remove('has-announcement-banner');
    }, 500);
};

window.escapeHtml = function (val) {
    return String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

window.sortEventsChronologically = function (events) {
    if (!Array.isArray(events)) return [];
    const now = Date.now();
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayMs = todayStart.getTime();

    const parseEventMs = (ev, field) => {
        const raw = String((ev && ev[field]) || '').trim();
        if (!raw) return null;
        const parsed = Date.parse(raw);
        return Number.isNaN(parsed) ? null : parsed;
    };

    const parseDateLabelMs = (rawDate) => {
        const text = String(rawDate || '').trim();
        if (!text) return null;
        // Support dd/mm/yyyy or dd-mm-yyyy
        const dmy = text.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
        if (dmy) {
            const d = new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]), 23, 59, 0);
            return Number.isNaN(d.getTime()) ? null : d.getTime();
        }
        const cleaned = text.replace(/^[A-Za-z]+,\s*/, '');
        const parsed = Date.parse(cleaned);
        return Number.isNaN(parsed) ? null : parsed;
    };

    const meta = (ev) => {
        const startMs = parseEventMs(ev, 'start_datetime');
        const endMs = parseEventMs(ev, 'end_datetime');
        const dateMs = startMs !== null ? startMs : parseDateLabelMs(ev && ev.date);
        const id = Number(ev && ev.id) || 0;
        const status = String((ev && ev.registration_status) || '').trim().toLowerCase();

        if (dateMs !== null) {
            const cutoff = endMs !== null ? endMs : (startMs !== null ? startMs : dateMs + 86340000);
            if (cutoff >= now || dateMs >= todayMs) {
                return { group: 0, primary: dateMs, secondary: id };
            }
            return { group: 2, primary: -dateMs, secondary: -id };
        }
        if (status === 'closed') {
            return { group: 2, primary: 0, secondary: -id };
        }
        return { group: 1, primary: id, secondary: 0 };
    };

    return events.slice().sort((a, b) => {
        const ma = meta(a);
        const mb = meta(b);
        if (ma.group !== mb.group) return ma.group - mb.group;
        if (ma.primary !== mb.primary) return ma.primary - mb.primary;
        return ma.secondary - mb.secondary;
    });
};

// Shared Event Ticket PNG Renderer & Gallery Saver (iOS Share Sheet -> Save Image; Android/Desktop -> 1-tap download)
window.saveEventTicketImage = async function (info) {
    if (!info || !info.qrUrl) return 'error';

    // Helper: draw the branded ASM ticket card onto an offscreen canvas
    const renderTicketCardBlob = async (qrImg) => {
        const canvas = document.createElement('canvas');
        canvas.width = 760;
        canvas.height = 980;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#124a61';
        ctx.fillRect(0, 0, canvas.width, 165);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(0, 157, canvas.width, 8);

        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.font = '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText('ASM POLITECNICO DI MILANO', canvas.width / 2, 74);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText('OFFICIAL EVENT ENTRY TICKET', canvas.width / 2, 118);

        ctx.fillStyle = '#124a61';
        ctx.font = '700 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText(String(info.eventTitle || 'ASM Event').slice(0, 42), canvas.width / 2, 232);

        ctx.fillStyle = '#475569';
        ctx.font = '500 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const detailText = String(info.eventDetails || '').replace(/📍/g, '').trim().slice(0, 62);
        if (detailText) ctx.fillText(detailText, canvas.width / 2, 274);

        const qrSize = 440;
        const qrX = (canvas.width - qrSize) / 2;
        const qrY = 315;
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.strokeRect(qrX - 18, qrY - 18, qrSize + 36, qrSize + 36);
        ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);

        ctx.fillStyle = '#047857';
        ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        const personText = String(info.personLabel || '').replace(/[🏅👥]/g, '').trim().slice(0, 52);
        if (personText) ctx.fillText(personText, canvas.width / 2, 825);

        ctx.fillStyle = '#64748b';
        ctx.font = '500 19px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillText('Show this QR code at the entrance to check in', canvas.width / 2, 875);

        if (info.token) {
            ctx.fillStyle = '#94a3b8';
            ctx.font = '600 17px monospace';
            ctx.fillText(`Code: ${info.token}`, canvas.width / 2, 925);
        }

        return await new Promise((resolve, reject) => {
            try {
                canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('toBlob empty'))), 'image/png');
            } catch (e) {
                reject(e);
            }
        });
    };

    let finalBlob = null;

    // Fast path: if the displayed <img> is already loaded with CORS, render directly without a network round-trip
    // (also keeps iOS Safari's user-gesture activation alive for navigator.share)
    if (info.qrImgEl && info.qrImgEl.complete && info.qrImgEl.naturalWidth > 0) {
        try {
            finalBlob = await renderTicketCardBlob(info.qrImgEl);
        } catch (err) {
            finalBlob = null;
        }
    }

    // Network path: bypass any non-CORS <img> HTTP cache entry using a distinct query param + cache: 'no-store'
    if (!finalBlob) {
        const sep = info.qrUrl.includes('?') ? '&' : '?';
        const corsUrl = `${info.qrUrl}${sep}cors=1`;
        const res = await fetch(corsUrl, { mode: 'cors', cache: 'no-store' });
        if (!res.ok) throw new Error('QR fetch failed');
        const qrBlob = await res.blob();
        finalBlob = qrBlob;

        try {
            const imgUrl = URL.createObjectURL(qrBlob);
            const qrImg = await new Promise((resolve, reject) => {
                const im = new Image();
                im.onload = () => resolve(im);
                im.onerror = reject;
                im.src = imgUrl;
            });
            URL.revokeObjectURL(imgUrl);
            const cardBlob = await renderTicketCardBlob(qrImg);
            if (cardBlob) finalBlob = cardBlob;
        } catch (err) { }
    }

    const safeSlug = String(info.eventTitle || 'event').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'event';
    const filename = `asm-ticket-${safeSlug}.png`;
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    // iOS requires the native Share Sheet ("Save Image") to save into Apple Photos; Android & Desktop download in 1 tap directly to Gallery/Downloads
    if (isIos && navigator.share && navigator.canShare) {
        try {
            const file = new File([finalBlob], filename, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: `${info.eventTitle || 'ASM Event'} — Ticket` });
                return 'shared';
            }
        } catch (shareErr) {
            if (shareErr && shareErr.name === 'AbortError') return 'cancelled';
        }
    }

    const url = URL.createObjectURL(finalBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return 'downloaded';
};

window.fetchSiteContent = function (forceRefresh = false) {
    if (!forceRefresh && window._siteContentPromise) {
        return window._siteContentPromise;
    }
    const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
    const urls = isLocalHost
        ? ['/api/content', 'https://admin.asmpolimi.it/api/content', '/data/content.json', '/api/content.json']
        : ['https://admin.asmpolimi.it/api/content', '/data/content.json', '/api/content.json'];
    window._siteContentPromise = (async () => {
        for (const url of urls) {
            try {
                const res = await fetch(url);
                if (res.ok) return await res.json();
            } catch (e) { }
        }
        return null;
    })();
    return window._siteContentPromise;
};

function isSafeAnnouncementUrl(rawUrl) {
    const u = String(rawUrl || '').trim();
    return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(u);
}

// Universal Announcement Link Formatter (supports Markdown links [Text](url), raw URLs, or <a> tags safely)
function formatAnnouncementHtml(rawText) {
    if (!rawText) return '';
    const text = String(rawText).trim();

    // Check if it already contains HTML <a> tags; tokenize so surrounding text & attributes cannot inject XSS
    const htmlLinkRegex = /<a\s+[^>]*?href=(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
    if (htmlLinkRegex.test(text)) {
        htmlLinkRegex.lastIndex = 0;
        let out = '';
        let lastIdx = 0;
        let match;
        while ((match = htmlLinkRegex.exec(text)) !== null) {
            out += window.escapeHtml(text.slice(lastIdx, match.index));
            const rawHref = match[2].trim();
            const plainInner = match[3].replace(/<[^>]*>/g, '');
            if (isSafeAnnouncementUrl(rawHref)) {
                const isExternal = /^https?:\/\//i.test(rawHref);
                const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
                out += `<a href="${window.escapeHtml(rawHref)}" class="announcement-link"${targetAttr}>${window.escapeHtml(plainInner)}</a>`;
            } else {
                out += window.escapeHtml(plainInner);
            }
            lastIdx = htmlLinkRegex.lastIndex;
        }
        out += window.escapeHtml(text.slice(lastIdx));
        return out;
    }

    // Escape basic HTML entities to avoid broken tags, while preserving emojis & unicode
    let escaped = window.escapeHtml(text);

    // Convert Markdown links: [Label](URL)
    const mdLinkRegex = /\[([^\]]+)\]\(([^)\s]+)\)/g;
    const hasMarkdownLink = mdLinkRegex.test(escaped);
    mdLinkRegex.lastIndex = 0;

    if (hasMarkdownLink) {
        escaped = escaped.replace(mdLinkRegex, (match, label, url) => {
            const decodedUrl = url.trim().replace(/&amp;/g, '&');
            if (!isSafeAnnouncementUrl(decodedUrl)) return label;
            const isExternal = /^https?:\/\//i.test(decodedUrl);
            const targetAttr = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
            return `<a href="${window.escapeHtml(decodedUrl)}" class="announcement-link"${targetAttr}>${label}</a>`;
        });
    } else {
        // Smart fallback: If admin didn't use brackets, automatically link "JOIN US" or "Join Us" to /register
        const joinUsRegex = /\b(JOIN\s+US|Join\s+Us|join\s+us)\b/gi;
        escaped = escaped.replace(joinUsRegex, (match) => {
            return `<a href="/register" class="announcement-link">${match}</a>`;
        });
    }

    // Auto-link standalone URLs not preceded by href="
    const standaloneUrlRegex = /(^|[\s])(https?:\/\/[^\s<"]+)/g;
    escaped = escaped.replace(standaloneUrlRegex, (match, space, url) => {
        const decodedUrl = url.replace(/&amp;/g, '&');
        return `${space}<a href="${window.escapeHtml(decodedUrl)}" class="announcement-link" target="_blank" rel="noopener noreferrer">${url}</a>`;
    });

    return escaped;
}
window.formatAnnouncementHtml = formatAnnouncementHtml;



// -------------------------------------------------------------------------
// GDPR Cookie Consent Controller
// -------------------------------------------------------------------------
const GA_ID = 'G-8N5B01YCZ4';

window.getCookieConsent = function () {
    return localStorage.getItem('asm_cookie_consent'); // 'accepted' | 'declined' | null
};

window.setCookieConsent = function (status) {
    if (status !== 'accepted' && status !== 'declined') return;
    localStorage.setItem('asm_cookie_consent', status);

    if (status === 'accepted') {
        if (typeof gtag === 'function') {
            gtag('consent', 'update', {
                'analytics_storage': 'granted'
            });
            gtag('event', 'cookie_consent_accepted');
        }
    } else {
        if (typeof gtag === 'function') {
            gtag('consent', 'update', {
                'analytics_storage': 'denied'
            });
        }
    }

    window.hideCookieBanner();

    if (typeof window.refreshCookiePreferencesWidget === 'function') {
        window.refreshCookiePreferencesWidget();
    }
};

window.resetCookieConsent = function () {
    localStorage.removeItem('asm_cookie_consent');
    if (typeof gtag === 'function') {
        gtag('consent', 'update', {
            'analytics_storage': 'denied'
        });
    }
    window.showCookieBanner();
    if (typeof window.refreshCookiePreferencesWidget === 'function') {
        window.refreshCookiePreferencesWidget();
    }
};

window.showCookieBanner = function () {
    const banner = document.getElementById('cookie-consent-banner');
    if (banner) {
        banner.style.display = 'block';
    }
};

window.hideCookieBanner = function () {
    const banner = document.getElementById('cookie-consent-banner');
    if (banner) {
        banner.style.display = 'none';
    }
};

function initCookieConsent() {
    const consent = window.getCookieConsent();
    const btnAccept = document.getElementById('btn-cookie-accept');
    const btnDecline = document.getElementById('btn-cookie-decline');

    if (btnAccept) {
        btnAccept.addEventListener('click', () => {
            window.setCookieConsent('accepted');
        });
    }

    if (btnDecline) {
        btnDecline.addEventListener('click', () => {
            window.setCookieConsent('declined');
        });
    }

    // If consent hasn't been chosen yet, show banner after a small delay
    if (!consent) {
        setTimeout(() => {
            window.showCookieBanner();
        }, 600);
    }
}

// Progressive Web App (PWA) Service Worker & Install UI
let deferredPwaPrompt = null;

function isAppInstalled() {
    if (deferredPwaPrompt) return false;
    return (
        window.matchMedia('(display-mode: standalone)').matches ||
        window.navigator.standalone === true ||
        document.referrer.includes('android-app://')
    );
}

function showPwaToast(message) {
    const toast = document.getElementById('pwa-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
        toast.classList.add('hidden');
    }, 3500);
}

function openInstallModal() {
    const modal = document.getElementById('install-app-modal');
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeInstallModal() {
    const modal = document.getElementById('install-app-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function updateInstallUI() {
    const installed = isAppInstalled();
    const bannerDismissed = sessionStorage.getItem('asm_install_banner_dismissed') === '1';
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const canOfferInstall = !installed && (Boolean(deferredPwaPrompt) || isIos);

    const dropdownBtn = document.getElementById('btn-install-app');
    const mobileBtn = document.getElementById('mobile-install-app-btn');
    const banner = document.getElementById('install-reminder-banner');

    if (dropdownBtn) dropdownBtn.classList.toggle('hidden', installed);
    if (mobileBtn) mobileBtn.classList.toggle('hidden', installed);
    if (banner) banner.classList.toggle('hidden', !canOfferInstall || bannerDismissed);
}

async function triggerInstallFlow() {
    if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        try {
            const { outcome } = await deferredPwaPrompt.userChoice;
            if (outcome === 'accepted') {
                deferredPwaPrompt = null;
            }
        } catch (err) {
            console.warn('[PWA] Install prompt error:', err);
        }
        updateInstallUI();
        return;
    }
    openInstallModal();
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    updateInstallUI();
});

window.addEventListener('appinstalled', () => {
    deferredPwaPrompt = null;
    sessionStorage.setItem('asm_install_banner_dismissed', '1');
    updateInstallUI();
    closeInstallModal();
    const t = (typeof ASM_I18N !== 'undefined' && ASM_I18N[currentLang]) ? ASM_I18N[currentLang] : null;
    showPwaToast((t && t.pwa_installed_toast) || 'ASM Polimi App installed!');
});

document.addEventListener('DOMContentLoaded', () => {
    updateInstallUI();

    // Show a slim top progress bar when navigating between pages in standalone PWA mode
    if (document.documentElement.classList.contains('pwa-standalone')) {
        const navProgress = document.getElementById('pwa-nav-progress');
        let progressResetTimer = null;
        document.addEventListener('click', (e) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const link = e.target.closest('a[href]');
            if (!link || !navProgress) return;
            if (link.target === '_blank' || link.hasAttribute('download')) return;
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
            try {
                const targetUrl = new URL(link.href, window.location.origin);
                if (targetUrl.origin === window.location.origin && targetUrl.pathname !== window.location.pathname) {
                    setTimeout(() => {
                        if (e.defaultPrevented) return;
                        navProgress.classList.add('active');
                        clearTimeout(progressResetTimer);
                        progressResetTimer = setTimeout(() => {
                            navProgress.classList.remove('active');
                        }, 8000);
                    }, 0);
                }
            } catch (err) { }
        });
        window.addEventListener('pageshow', () => {
            clearTimeout(progressResetTimer);
            if (navProgress) navProgress.classList.remove('active');
        });
    }

    document.getElementById('btn-install-app')?.addEventListener('click', triggerInstallFlow);
    document.getElementById('mobile-install-app-btn')?.addEventListener('click', () => {
        const overlay = document.querySelector('.mobile-nav-overlay');
        const btn = document.querySelector('.mobile-menu-btn');
        if (overlay) overlay.classList.remove('active');
        if (btn) {
            btn.classList.remove('active');
            btn.setAttribute('aria-expanded', 'false');
        }
        document.body.style.overflow = '';
        triggerInstallFlow();
    });
    document.getElementById('btn-banner-install')?.addEventListener('click', triggerInstallFlow);
    document.getElementById('btn-banner-dismiss')?.addEventListener('click', () => {
        sessionStorage.setItem('asm_install_banner_dismissed', '1');
        updateInstallUI();
    });

    document.querySelectorAll('.close-install-modal-btn').forEach((btn) => {
        btn.addEventListener('click', closeInstallModal);
    });
    document.getElementById('install-app-modal')?.addEventListener('click', (e) => {
        if (e.target.id === 'install-app-modal') closeInstallModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeInstallModal();
    });

    // Shared Authentic Study & Before-Exams Duas (used by Homepage Dua Corner & Study Mode)
    window.ASM_EXAM_DUAS = [
        {
            id: 'ex-knowledge',
            titleEn: 'Increase in Knowledge',
            titleIt: 'Accrescere la Conoscenza',
            arabic: 'رَّبِّ زِدْنِي عِلْمًا',
            translit: 'Rabbi zidni ‘ilma.',
            en: 'My Lord, increase me in knowledge.',
            it: 'Mio Signore, accresci la mia conoscenza.',
            ref: 'Surah Ta-Ha (20:114)',
            url: 'https://quran.com/20/114'
        },
        {
            id: 'ex-clarity',
            titleEn: 'Clarity, Confidence & Ease of Speech',
            titleIt: 'Chiarezza, Serenità e Facilità nel Parlare',
            arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي ۝ وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي ۝ يَفْقَهُوا قَوْلِي',
            translit: 'Rabbish-rah li sadri, wa yassir li amri, wahlul ‘uqdatan min lisani, yafqahu qawli.',
            en: 'My Lord, expand for me my chest, ease for me my task, and untie the knot from my tongue so that they may understand my speech. (Especially helpful before oral exams!)',
            it: 'Mio Signore, dilata il mio petto, facilita il mio compito e sciogli il nodo dalla mia lingua affinché comprendano le mie parole. (Ottima prima degli esami orali!)',
            ref: 'Surah Ta-Ha (20:25–28)',
            url: 'https://quran.com/20/25-28'
        },
        {
            id: 'ex-ease',
            titleEn: 'When an Exam Feels Difficult',
            titleIt: 'Quando un Esame Sembra Difficile',
            arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
            translit: 'Allahumma la sahla illa ma ja‘altahu sahla, wa Anta taj‘alul-hazna idha shi’ta sahla.',
            en: 'O Allah, there is no ease other than what You make easy. If You please, You ease difficulty.',
            it: 'O Allah, nulla è facile se non ciò che Tu rendi facile, e Tu rendi facile anche ciò che è difficile quando lo vuoi.',
            ref: 'Hisn al-Muslim #139 · Ibn Hibban 2427',
            url: 'https://sunnah.com/hisn:139'
        },
        {
            id: 'ex-beneficial',
            titleEn: 'Beneficial Knowledge (Morning Study)',
            titleIt: 'Conoscenza Utile (Studio Mattutino)',
            arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
            translit: 'Allahumma inni as’aluka ‘ilman nafi‘an, wa rizqan tayyiban, wa ‘amalan mutaqabbalan.',
            en: 'O Allah, I ask You for knowledge which is beneficial, sustenance which is good, and deeds which are acceptable.',
            it: 'O Allah, Ti chiedo conoscenza utile, provvidenza pura e azioni accettate.',
            ref: 'Hisn al-Muslim #73 · Ibn Majah 925',
            url: 'https://sunnah.com/hisn:73'
        },
        {
            id: 'ex-calm',
            titleEn: 'Relief From Exam Stress & Anxiety',
            titleIt: 'Sollievo da Ansia e Stress da Esame',
            arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
            translit: 'Allahumma inni a‘udhu bika minal-hammi wal-hazan, wal-‘ajzi wal-kasal, wal-bukhli wal-jubn, wa dala‘id-dayni wa ghalabatir-rijal.',
            en: 'O Allah, I seek refuge in You from worry and grief, from incapacity and laziness, from miserliness and cowardice, and from being heavily burdened by debt and overpowered by others.',
            it: 'O Allah, cerco rifugio in Te dall’ansia e dalla tristezza, dall’incapacità e dalla pigrizia, dall’avarizia e dalla codardia, dal peso dei debiti e dalla sopraffazione degli altri.',
            ref: 'Hisn al-Muslim #121 · Sahih al-Bukhari 6369',
            url: 'https://sunnah.com/hisn:121'
        }
    ];

    // ============================================================
    // Daily Adhkar & "Before Exams" Dua Corner
    // ============================================================
    (function initDuaCorner() {
        const adhkarListEl = document.getElementById('adhkar-cards-list');
        const examListEl = document.getElementById('exam-duas-list');
        const tabBtns = document.querySelectorAll('.dua-tab-btn');
        if (!adhkarListEl || !examListEl || !tabBtns.length) return;

        const ADHKAR_DATA = {
            morning: [
                {
                    id: 'm-ayat-kursi',
                    titleEn: 'Ayat al-Kursi (Protection)',
                    titleIt: 'Ayat al-Kursi (Protezione)',
                    arabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
                    translit: 'Allahu la ilaha illa Huwal-Hayyul-Qayyum, la ta’khudhuhu sinatun wa la nawm, lahu ma fis-samawati wa ma fil-ard, man dhal-ladhi yashfa‘u ‘indahu illa bi-idhnih, ya‘lamu ma bayna aydihim wa ma khalfahum, wa la yuhituna bi-shay’in min ‘ilmihi illa bima sha’, wasi‘a kursiyyuhus-samawati wal-ard, wa la ya’uduhu hifdhuhuma, wa Huwal-‘Aliyyul-‘Azim.',
                    en: 'Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth. Who is it that can intercede with Him except by His permission? He knows what is before them and what will be after them, and they encompass not a thing of His knowledge except for what He wills. His Kursi extends over the heavens and the earth, and their preservation tires Him not. And He is the Most High, the Most Great.',
                    it: 'Allah — non c’è divinità all’infuori di Lui, il Vivente, l’Assoluto. Non Lo prende né sopore né sonno. A Lui appartiene tutto ciò che è nei cieli e sulla terra. Chi può intercedere presso di Lui senza il Suo permesso? Egli conosce ciò che è davanti a loro e ciò che è dietro di loro, ed essi non abbracciano nulla della Sua scienza se non ciò che Egli vuole. Il Suo Trono abbraccia i cieli e la terra e custodirli non Gli pesa. Egli è l’Altissimo, l’Immenso.',
                    ref: 'Quran 2:255 · Hisn al-Muslim #75',
                    url: 'https://sunnah.com/hisn:75',
                    target: 1
                },
                {
                    id: 'm-asbahna',
                    titleEn: 'Entering the Morning',
                    titleIt: 'All’Inizio del Mattino',
                    arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
                    translit: 'Asbahna wa asbahal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in qadir.',
                    en: 'We have reached the morning and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
                    it: 'Siamo giunti al mattino e tutto il regno appartiene ad Allah; ogni lode spetta ad Allah. Non c’è divinità degna di adorazione tranne Allah Unico, senza associati; a Lui appartiene il regno e la lode ed Egli è Onnipotente su ogni cosa.',
                    ref: 'Hisn al-Muslim #77 · Sahih Muslim 2723',
                    url: 'https://sunnah.com/hisn:77',
                    target: 1
                },
                {
                    id: 'm-bismillah',
                    titleEn: 'Protection From All Harm',
                    titleIt: 'Protezione da Ogni Male',
                    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
                    translit: 'Bismillahil-ladhi la yadurru ma‘as-mihi shay’un fil-ardi wa la fis-sama’i wa Huwas-Sami‘ul-‘Alim.',
                    en: 'In the Name of Allah, with Whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
                    it: 'Nel Nome di Allah, col cui Nome nulla sulla terra né nei cieli può arrecare danno; Egli è Colui che tutto ascolta, il Sapiente.',
                    ref: 'Hisn al-Muslim #88 · Abu Dawud 5088',
                    url: 'https://sunnah.com/hisn:88',
                    target: 3
                },
                {
                    id: 'm-raditu',
                    titleEn: 'Contentment & Gratitude',
                    titleIt: 'Gratitudine e Compiacimento',
                    arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
                    translit: 'Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin (sallallahu ‘alayhi wa sallam) nabiyya.',
                    en: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings of Allah be upon him) as my Prophet.',
                    it: 'Sono soddisfatto di Allah come mio Signore, dell’Islam come mia religione e di Muhammad (pace e benedizioni di Allah su di lui) come mio Profeta.',
                    ref: 'Hisn al-Muslim #90 · Abu Dawud 5072',
                    url: 'https://sunnah.com/hisn:90',
                    target: 3
                }
            ],
            evening: [
                {
                    id: 'e-amsayna',
                    titleEn: 'Entering the Evening',
                    titleIt: 'All’Inizio della Sera',
                    arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
                    translit: 'Amsayna wa amsal-mulku lillah, wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli shay’in qadir.',
                    en: 'We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone, without partner; to Him belongs all sovereignty and praise, and He is over all things omnipotent.',
                    it: 'Siamo giunti alla sera e tutto il regno appartiene ad Allah; ogni lode spetta ad Allah. Non c’è divinità degna di adorazione tranne Allah Unico, senza associati; a Lui appartiene il regno e la lode ed Egli è Onnipotente su ogni cosa.',
                    ref: 'Hisn al-Muslim #77 · Sahih Muslim 2723',
                    url: 'https://sunnah.com/hisn:77',
                    target: 1
                },
                {
                    id: 'e-sayyid',
                    titleEn: 'Sayyid al-Istighfar (Master of Forgiveness)',
                    titleIt: 'Sayyid al-Istighfar (Supplica del Perdono)',
                    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
                    translit: 'Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana ‘abduka, wa ana ‘ala ‘ahdika wa wa‘dika mastata‘tu, a‘udhu bika min sharri ma sana‘tu, abu’u laka bi-ni‘matika ‘alayya, wa abu’u bi-dhanbi faghfir li fa-innahu la yaghfirudh-dhunuba illa Anta.',
                    en: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
                    it: 'O Allah, Tu sei il mio Signore, non c’è divinità degna di adorazione tranne Te. Mi hai creato e io sono Tuo servo, e mantengo il Tuo patto e la Tua promessa per quanto posso. Cerco rifugio in Te dal male di ciò che ho compiuto; riconosco i Tuoi favori su di me e riconosco il mio peccato, quindi perdonami, poiché nessuno perdona i peccati tranne Te.',
                    ref: 'Hisn al-Muslim #82 · Sahih al-Bukhari 6306',
                    url: 'https://sunnah.com/hisn:82',
                    target: 1
                },
                {
                    id: 'e-bismillah',
                    titleEn: 'Evening Protection',
                    titleIt: 'Protezione Serale',
                    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
                    translit: 'Bismillahil-ladhi la yadurru ma‘as-mihi shay’un fil-ardi wa la fis-sama’i wa Huwas-Sami‘ul-‘Alim.',
                    en: 'In the Name of Allah, with Whose Name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
                    it: 'Nel Nome di Allah, col cui Nome nulla sulla terra né nei cieli può arrecare danno; Egli è Colui che tutto ascolta, il Sapiente.',
                    ref: 'Hisn al-Muslim #88 · Abu Dawud 5088',
                    url: 'https://sunnah.com/hisn:88',
                    target: 3
                },
                {
                    id: 'e-kalimat',
                    titleEn: 'Seeking Refuge in Allah’s Words',
                    titleIt: 'Rifugio nelle Parole Perfette di Allah',
                    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
                    translit: 'A‘udhu bi-kalimatillahit-tammati min sharri ma khalaq.',
                    en: 'I seek refuge in the perfect words of Allah from the evil of what He has created.',
                    it: 'Cerco rifugio nelle parole perfette di Allah dal male di ciò che Egli ha creato.',
                    ref: 'Hisn al-Muslim #97 · Sahih Muslim 2709',
                    url: 'https://sunnah.com/hisn:97',
                    target: 3
                }
            ]
        };

        const EXAM_DUAS = window.ASM_EXAM_DUAS || [];

        const todayKey = 'asm_adhkar_counts_' + new Date().toISOString().slice(0, 10);
        let counts = {};
        try {
            counts = JSON.parse(localStorage.getItem(todayKey) || '{}') || {};
        } catch (e) { counts = {}; }

        const saveCounts = () => {
            try { localStorage.setItem(todayKey, JSON.stringify(counts)); } catch (e) { }
        };

        // Default to Morning before 15:00 Milan time, Evening after 15:00
        let activePeriod = (new Date().getHours() >= 15) ? 'evening' : 'morning';

        const renderAdhkar = () => {
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            const list = ADHKAR_DATA[activePeriod] || ADHKAR_DATA.morning;
            document.querySelectorAll('.adhkar-period-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-adhkar-period') === activePeriod);
            });

            // Show only 1 featured Dhikr on the homepage; full collection lives on /adhkar
            const dayIdx = new Date().getDate() % list.length;
            const item = list[dayIdx] || list[0];
            const cur = Math.min(item.target, counts[item.id] || 0);
            const done = cur >= item.target;
            adhkarListEl.style.gridTemplateColumns = '1fr';
            adhkarListEl.style.maxWidth = '680px';
            adhkarListEl.style.margin = '0 auto';
            adhkarListEl.innerHTML = `
                <article class="dua-item-card${done ? ' completed' : ''}">
                    <div class="dua-item-top">
                        <span class="dua-item-title">${escapeHtml(isIt ? item.titleIt : item.titleEn)}</span>
                    </div>
                    <p class="dua-item-arabic" lang="ar" dir="rtl">${escapeHtml(item.arabic)}</p>
                    <p class="dua-item-translit">${escapeHtml(item.translit)}</p>
                    <p class="dua-item-translation">${escapeHtml(isIt ? item.it : item.en)}</p>
                    <div class="dua-item-footer">
                        <a class="dua-item-ref" href="${escapeHtml(item.url || 'https://sunnah.com/hisn')}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline;">${escapeHtml(item.ref)} ↗</a>
                        <div class="dua-item-actions">
                            <button type="button" class="dua-copy-btn" data-copy-id="${item.id}" data-copy-group="${activePeriod}">${isIt ? 'Copia' : 'Copy'}</button>
                            <button type="button" class="dua-count-btn${done ? ' done' : ''}" data-count-id="${item.id}" data-count-target="${item.target}">
                                ${done ? (isIt ? '✓ Fatto' : '✓ Done') : `${cur} / ${item.target}`}
                            </button>
                        </div>
                    </div>
                </article>
            `;
        };

        const renderExamDuas = () => {
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            // Show only 1 featured Exam Dua on the homepage; full collection lives on /adhkar?tab=exams
            const dayIdx = new Date().getDate() % EXAM_DUAS.length;
            const item = EXAM_DUAS[dayIdx] || EXAM_DUAS[0];
            examListEl.style.gridTemplateColumns = '1fr';
            examListEl.style.maxWidth = '680px';
            examListEl.style.margin = '0 auto';
            examListEl.innerHTML = `
                <article class="dua-item-card">
                    <div class="dua-item-top">
                        <span class="dua-item-title">${escapeHtml(isIt ? item.titleIt : item.titleEn)}</span>
                    </div>
                    <p class="dua-item-arabic" lang="ar" dir="rtl">${escapeHtml(item.arabic)}</p>
                    <p class="dua-item-translit">${escapeHtml(item.translit)}</p>
                    <p class="dua-item-translation">${escapeHtml(isIt ? item.it : item.en)}</p>
                    <div class="dua-item-footer">
                        <a class="dua-item-ref" href="${escapeHtml(item.url || 'https://sunnah.com/hisn')}" target="_blank" rel="noopener noreferrer" style="text-decoration: underline;">${escapeHtml(item.ref)} ↗</a>
                        <div class="dua-item-actions">
                            <button type="button" class="dua-copy-btn" data-copy-id="${item.id}" data-copy-group="exams">${isIt ? 'Copia' : 'Copy'}</button>
                        </div>
                    </div>
                </article>
            `;
        };

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const target = btn.getAttribute('data-dua-tab');
                tabBtns.forEach(b => {
                    const active = b === btn;
                    b.classList.toggle('active', active);
                    b.setAttribute('aria-selected', active ? 'true' : 'false');
                });
                ['ayah', 'adhkar', 'exams'].forEach(panel => {
                    const el = document.getElementById(`dua-panel-${panel}`);
                    if (el) el.classList.toggle('hidden', panel !== target);
                });
            });
        });

        document.querySelectorAll('.adhkar-period-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                activePeriod = btn.getAttribute('data-adhkar-period') || 'morning';
                renderAdhkar();
            });
        });

        document.getElementById('adhkar-reset-btn')?.addEventListener('click', () => {
            (ADHKAR_DATA[activePeriod] || []).forEach(item => { delete counts[item.id]; });
            saveCounts();
            renderAdhkar();
        });

        const handleCardClick = async (e) => {
            const countBtn = e.target.closest('.dua-count-btn');
            if (countBtn) {
                const id = countBtn.getAttribute('data-count-id');
                const target = parseInt(countBtn.getAttribute('data-count-target'), 10) || 1;
                const cur = counts[id] || 0;
                counts[id] = cur >= target ? 0 : cur + 1;
                saveCounts();
                renderAdhkar();
                return;
            }
            const copyBtn = e.target.closest('.dua-copy-btn');
            if (copyBtn) {
                const id = copyBtn.getAttribute('data-copy-id');
                const group = copyBtn.getAttribute('data-copy-group');
                const pool = group === 'exams' ? EXAM_DUAS : (ADHKAR_DATA[group] || []);
                const item = pool.find(x => x.id === id);
                if (!item) return;
                const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
                const text = `${item.arabic}\n${item.translit}\n"${isIt ? item.it : item.en}" — ${item.ref}`;
                try {
                    await navigator.clipboard.writeText(text);
                    const orig = copyBtn.textContent;
                    copyBtn.textContent = isIt ? 'Copiato!' : 'Copied!';
                    setTimeout(() => { copyBtn.textContent = orig; }, 1600);
                } catch (err) { }
            }
        };

        adhkarListEl.addEventListener('click', handleCardClick);
        examListEl.addEventListener('click', handleCardClick);

        window.addEventListener('asmLanguageChanged', () => {
            renderAdhkar();
            renderExamDuas();
        });

        renderAdhkar();
        renderExamDuas();
    })();

    // ============================================================
    // Study Mode: Live Tab Countdown + Prayer-Aware Pomodoro Timer
    // ============================================================
    (function initStudyMode() {
        window._origDocumentTitle = window._origDocumentTitle || document.title;
        window._studyModeActive = localStorage.getItem('asm_study_mode') === '1';

        const studyDateKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        let todayDateStr;
        let completedSessions = 0;
        let completedMinutes = 0;
        let cycleCount = 0;
        const refreshStudyDay = () => {
            const date = studyDateKey(new Date());
            if (date === todayDateStr) return;
            todayDateStr = date;
            completedSessions = parseInt(localStorage.getItem('asm_pomo_sessions_' + date) || '0', 10) || 0;
            completedMinutes = parseInt(localStorage.getItem('asm_pomo_minutes_' + date) || '0', 10) || 0;
            cycleCount = parseInt(localStorage.getItem('asm_pomo_cycle_' + date) || '0', 10) || 0;
        };
        refreshStudyDay();
        const STUDY_HISTORY_KEY = 'asm_pomo_history';
        const STUDY_SESSION_NAME_KEY = 'asm_study_session_name';
        const STUDY_SESSION_GOAL_KEY = 'asm_study_session_goal';
        const STUDY_SESSION_DONE_KEY = 'asm_study_session_done';
        let currentSessionName = '';
        let currentSessionGoal = 0;
        let currentSessionDone = 0;
        try {
            currentSessionName = String(localStorage.getItem(STUDY_SESSION_NAME_KEY) || '').trim().slice(0, 60);
            currentSessionGoal = Math.max(0, Math.min(12, parseInt(localStorage.getItem(STUDY_SESSION_GOAL_KEY) || '0', 10) || 0));
            currentSessionDone = Math.max(0, parseInt(localStorage.getItem(STUDY_SESSION_DONE_KEY) || '0', 10) || 0);
        } catch (e) { }
        const sessionNameInput = document.getElementById('study-session-name-input');
        const sessionGoalSelect = document.getElementById('study-session-goal-select');
        if (sessionNameInput) {
            sessionNameInput.value = currentSessionName;
            sessionNameInput.addEventListener('input', () => {
                const nextName = sessionNameInput.value.trim().slice(0, 60);
                if (nextName !== currentSessionName && currentSessionGoal > 0 && currentSessionDone >= currentSessionGoal) {
                    currentSessionDone = 0;
                    try { localStorage.setItem(STUDY_SESSION_DONE_KEY, '0'); } catch (e) { }
                }
                currentSessionName = nextName;
                try { localStorage.setItem(STUDY_SESSION_NAME_KEY, currentSessionName); } catch (e) { }
                syncStudyModeLiveUI();
            });
            sessionNameInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    sessionNameInput.blur();
                }
            });
        }
        if (sessionGoalSelect) {
            sessionGoalSelect.value = String(currentSessionGoal);
            sessionGoalSelect.addEventListener('change', () => {
                currentSessionGoal = Math.max(0, Math.min(12, parseInt(sessionGoalSelect.value, 10) || 0));
                currentSessionDone = 0;
                try {
                    localStorage.setItem(STUDY_SESSION_GOAL_KEY, String(currentSessionGoal));
                    localStorage.setItem(STUDY_SESSION_DONE_KEY, '0');
                } catch (e) { }
                syncStudyModeLiveUI();
            });
        }
        let completedFocusHistory = [];
        try {
            const savedHistory = JSON.parse(localStorage.getItem(STUDY_HISTORY_KEY) || '[]');
            if (Array.isArray(savedHistory)) {
                completedFocusHistory = savedHistory
                    .filter(item => item && /^\d{4}-\d{2}-\d{2}$/.test(item.date) && Number.isFinite(Number(item.minutes)) && Number(item.minutes) > 0 && Number.isFinite(Number(item.completedAt)))
                    .slice(-90);
            }
        } catch (e) { }

        const STUDY_FONTS = ['modern', 'outfit', 'condensed', 'space', 'digital', 'serif', 'rounded'];
        const STUDY_SIZES = ['small', 'normal', 'large'];
        const STUDY_LONG_EVERY = [0, 3, 4, 5, 6];
        const STUDY_ORIENTS = ['auto', 'horizontal', 'vertical'];
        let studySettings = { focusMin: 25, breakMin: 5, warnMin: 5, chime: true, chimeSound: 'triad', autoBreak: false, showPrayers: true, extraDim: false, extraDimLevel: 28, longBreakMin: 15, longEvery: 4, clockFont: 'modern', clockSize: 'large', clockSizeVersion: 2, progressStyle: 'bar', clockOrient: 'auto', theme: 'teal' };
        try {
            const saved = JSON.parse(localStorage.getItem('asm_study_settings') || '{}');
            if (saved && typeof saved === 'object') {
                const legacyClockSizes = { normal: 'large', large: 'normal', xl: 'large' };
                const savedClockSize = saved.clockSizeVersion === 2
                    ? saved.clockSize
                    : (legacyClockSizes[saved.clockSize] || 'large');
                studySettings = {
                    focusMin: Math.min(120, Math.max(5, parseInt(saved.focusMin, 10) || 25)),
                    breakMin: Math.min(45, Math.max(1, parseInt(saved.breakMin, 10) || 5)),
                    warnMin: [0, 5, 10, 15].includes(parseInt(saved.warnMin, 10)) ? parseInt(saved.warnMin, 10) : 5,
                    chime: saved.chime !== false,
                    chimeSound: ['triad', 'bell', 'crystal', 'harp'].includes(saved.chimeSound) ? saved.chimeSound : 'triad',
                    autoBreak: saved.autoBreak === true,
                    showPrayers: saved.showPrayers !== false,
                    extraDim: saved.extraDim === true,
                    extraDimLevel: Math.min(65, Math.max(10, parseInt(saved.extraDimLevel, 10) || 28)),
                    longBreakMin: Math.min(45, Math.max(10, parseInt(saved.longBreakMin, 10) || 15)),
                    longEvery: STUDY_LONG_EVERY.includes(parseInt(saved.longEvery, 10)) ? parseInt(saved.longEvery, 10) : 4,
                    clockFont: STUDY_FONTS.includes(saved.clockFont) ? saved.clockFont : 'modern',
                    clockSize: STUDY_SIZES.includes(savedClockSize) ? savedClockSize : 'large',
                    clockSizeVersion: 2,
                    progressStyle: saved.progressStyle === 'ring' ? 'ring' : 'bar',
                    clockOrient: STUDY_ORIENTS.includes(saved.clockOrient) ? saved.clockOrient : 'auto',
                    theme: ['teal', 'emerald', 'indigo', 'warm', 'rose', 'oled'].includes(saved.theme) ? saved.theme : 'teal'
                };
            }
        } catch (e) { }

        let wakeLockSentinel = null;
        const syncWakeLock = async () => {
            const shouldHold = Boolean(window._studyModeActive);
            if (shouldHold) {
                if (!wakeLockSentinel && 'wakeLock' in navigator && document.visibilityState === 'visible') {
                    try {
                        wakeLockSentinel = await navigator.wakeLock.request('screen');
                        wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
                    } catch (e) { }
                }
            } else if (wakeLockSentinel) {
                try { await wakeLockSentinel.release(); } catch (e) { }
                wakeLockSentinel = null;
            }
        };
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') syncWakeLock();
        });

        let pomoDurationSec = studySettings.focusMin * 60;
        let pomoRemainingSec = studySettings.focusMin * 60;
        let pomoType = 'focus';
        let pomoIsLong = false;
        let pomoRunning = false;
        let pomoEndAt = 0;
        let pomoInterval = null;

        const POMO_STATE_KEY = 'asm_pomo_state';
        const savePomoState = () => {
            try {
                localStorage.setItem(POMO_STATE_KEY, JSON.stringify({
                    running: pomoRunning,
                    endAt: pomoEndAt,
                    remainingSec: pomoRemainingSec,
                    long: pomoIsLong,
                    durationSec: pomoDurationSec,
                    type: pomoType
                }));
            } catch (e) { }
        };

        const syncPresetActiveUI = () => {
            const presets = document.querySelectorAll('.study-mode-preset');
            presets.forEach(b => {
                const mins = parseInt(b.getAttribute('data-pomo-min'), 10);
                const t = b.getAttribute('data-pomo-type');
                const isLongBtn = b.getAttribute('data-pomo-long') === '1';
                const typeMatch = t === pomoType && mins * 60 === pomoDurationSec;
                b.classList.toggle('active', typeMatch && (t !== 'break' || isLongBtn === pomoIsLong));
            });
        };

        const applyStudySettingsToDOM = () => {
            const panel = document.getElementById('study-mode-panel');
            if (panel) {
                panel.setAttribute('data-desk-theme', studySettings.theme);
                panel.setAttribute('data-extra-dim', studySettings.extraDim ? '1' : '0');
                panel.setAttribute('data-show-prayers', studySettings.showPrayers ? '1' : '0');
                panel.style.setProperty('--study-dim-brightness', String(1 - studySettings.extraDimLevel / 100));
            }
            const fIn = document.getElementById('study-set-focus-min');
            const bIn = document.getElementById('study-set-break-min');
            const wIn = document.getElementById('study-set-warn-min');
            const tIn = document.getElementById('study-set-theme');
            const csIn = document.getElementById('study-set-chime-sound');
            const cIn = document.getElementById('study-set-chime');
            const abIn = document.getElementById('study-set-autobreak');
            const spIn = document.getElementById('study-set-show-prayers');
            const edIn = document.getElementById('study-set-extra-dim');
            const edLevelIn = document.getElementById('study-set-extra-dim-level');
            const edLevelOut = document.getElementById('study-set-extra-dim-level-value');
            if (fIn) fIn.value = String(studySettings.focusMin);
            if (bIn) bIn.value = String(studySettings.breakMin);
            if (wIn) wIn.value = String(studySettings.warnMin);
            if (tIn) tIn.value = studySettings.theme;
            if (csIn) csIn.value = studySettings.chimeSound;
            if (cIn) cIn.checked = studySettings.chime;
            if (abIn) abIn.checked = studySettings.autoBreak;
            if (spIn) spIn.checked = studySettings.showPrayers;
            if (edIn) edIn.checked = studySettings.extraDim;
            if (edLevelIn) edLevelIn.value = String(studySettings.extraDimLevel);
            if (edLevelOut) edLevelOut.textContent = `${studySettings.extraDimLevel}%`;
            const lbIn = document.getElementById('study-set-longbreak-min');
            const leIn = document.getElementById('study-set-longbreak-every');
            const fontIn = document.getElementById('study-set-font');
            const sizeIn = document.getElementById('study-set-size');
            const progStyleIn = document.getElementById('study-set-progress-style');
            if (lbIn) lbIn.value = String(studySettings.longBreakMin);
            if (leIn) leIn.value = String(studySettings.longEvery);
            if (fontIn) fontIn.value = studySettings.clockFont;
            if (sizeIn) sizeIn.value = studySettings.clockSize;
            if (progStyleIn) progStyleIn.value = studySettings.progressStyle || 'bar';
            const orientBtn = document.getElementById('study-clockonly-orient-btn');
            if (orientBtn) {
                const isItNow = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
                const orientLabels = isItNow
                    ? { auto: '🔄 Auto', horizontal: '↔ Orizzontale', vertical: '↕ Verticale' }
                    : { auto: '🔄 Auto', horizontal: '↔ Landscape', vertical: '↕ Portrait' };
                orientBtn.textContent = orientLabels[studySettings.clockOrient] || orientLabels.auto;
            }
            if (panel) {
                panel.setAttribute('data-clock-font', studySettings.clockFont);
                panel.setAttribute('data-clock-size', studySettings.clockSize);
                panel.setAttribute('data-progress-style', studySettings.progressStyle || 'bar');
                panel.setAttribute('data-clock-orient', studySettings.clockOrient || 'auto');
                panel.removeAttribute('data-accent');
                panel.style.removeProperty('--study-accent');
                panel.style.removeProperty('--study-accent-glow');
                panel.style.removeProperty('--study-accent-ink');
            }
            const miniBar = document.getElementById('study-prayers-minibar');
            if (miniBar) miniBar.classList.toggle('hidden', !studySettings.showPrayers);

            const focusPreset = document.querySelectorAll('.study-mode-preset[data-pomo-type="focus"]')[0];
            const breakPreset = document.querySelector('.study-mode-preset[data-pomo-type="break"]:not([data-pomo-long="1"])');
            const longPreset = document.querySelector('.study-mode-preset[data-pomo-type="break"][data-pomo-long="1"]');
            if (focusPreset) {
                focusPreset.setAttribute('data-pomo-min', String(studySettings.focusMin));
                focusPreset.textContent = `Focus ${studySettings.focusMin}m`;
                focusPreset.textContent = `🎯 Focus ${studySettings.focusMin}m`;
            }
            if (breakPreset) {
                breakPreset.setAttribute('data-pomo-min', String(studySettings.breakMin));
                breakPreset.textContent = `Break ${studySettings.breakMin}m`;
                breakPreset.textContent = `☕ Break ${studySettings.breakMin}m`;
            }
            if (longPreset) {
                longPreset.setAttribute('data-pomo-min', String(studySettings.longBreakMin));
                longPreset.textContent = `Long ${studySettings.longBreakMin}m`;
                longPreset.textContent = `🌿 Long ${studySettings.longBreakMin}m`;
            }
        };

        window.playSoftAdhanChime = function (overrideSound) {
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                const ctx = window._asmAudioCtx || (window._asmAudioCtx = new AudioCtx());
                if (ctx.state === 'suspended') ctx.resume();
                const sound = overrideSound || studySettings.chimeSound || 'triad';
                const now = ctx.currentTime;

                const playTone = (freq, startOffset, dur, peak, type = 'sine') => {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = type;
                    osc.frequency.setValueAtTime(freq, now + startOffset);
                    gain.gain.setValueAtTime(0.0001, now + startOffset);
                    gain.gain.exponentialRampToValueAtTime(peak, now + startOffset + 0.03);
                    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start(now + startOffset);
                    osc.stop(now + startOffset + dur + 0.04);
                };

                if (sound === 'bell') {
                    // Warm temple/meditation bell with subtle harmonic overtone
                    playTone(440, 0, 1.5, 0.11, 'sine');
                    playTone(880, 0, 1.1, 0.04, 'triangle');
                    playTone(1320, 0, 0.7, 0.02, 'sine');
                } else if (sound === 'crystal') {
                    // Crisp high double-chime desk bell
                    playTone(1046.5, 0, 0.55, 0.08, 'sine');
                    playTone(1318.5, 0.22, 0.75, 0.08, 'sine');
                } else if (sound === 'harp') {
                    // Gentle 4-note ascending pentatonic arpeggio
                    [392.0, 440.0, 523.25, 659.25].forEach((f, i) => playTone(f, i * 0.15, 0.85, 0.08, 'triangle'));
                } else {
                    // Default Soft Triad (C5 -> E5 -> G5)
                    [523.25, 659.25, 783.99].forEach((f, i) => playTone(f, i * 0.22, 0.72, 0.09, 'sine'));
                }
            } catch (e) { }
        };

        const fmtClock = (sec) => {
            const safe = Math.max(0, sec);
            const m = String(Math.floor(safe / 60)).padStart(2, '0');
            const s = String(safe % 60).padStart(2, '0');
            return `${m}:${s}`;
        };

        const renderStudyHistory = () => {
            const summaryEl = document.getElementById('study-history-summary');
            const listEl = document.getElementById('study-history-list');
            if (!summaryEl || !listEl) return;

            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            const today = new Date();
            const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
            const weekStartKey = studyDateKey(weekStart);
            const weekItems = completedFocusHistory.filter(item => item.date >= weekStartKey);
            const weekSessions = weekItems.length;
            const weekMinutes = weekItems.reduce((sum, item) => sum + Number(item.minutes), 0);
            const weekTime = weekMinutes >= 60
                ? `${Math.floor(weekMinutes / 60)}h ${weekMinutes % 60}m`
                : `${weekMinutes}m`;
            summaryEl.textContent = isIt
                ? `7 giorni: ${weekSessions} sessioni · ${weekTime}`
                : `7 days: ${weekSessions} sessions · ${weekTime}`;

            listEl.replaceChildren();
            const recentItems = completedFocusHistory.slice(-12).reverse();
            if (!recentItems.length) {
                const emptyItem = document.createElement('li');
                emptyItem.className = 'study-history-empty';
                emptyItem.textContent = isIt ? 'Le sessioni completate appariranno qui.' : 'Completed focus sessions will appear here.';
                listEl.appendChild(emptyItem);
                return;
            }

            const locale = isIt ? 'it-IT' : 'en-GB';
            recentItems.forEach(item => {
                const row = document.createElement('li');
                const completedAt = new Date(Number(item.completedAt));
                const dateLabel = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(completedAt);
                const timeLabel = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(completedAt);
                const labelSuffix = item.label ? ` — ${item.label}` : '';
                row.textContent = isIt
                    ? `${dateLabel}, ${timeLabel} · ${Number(item.minutes)} min${labelSuffix || ' di studio'}`
                    : `${dateLabel}, ${timeLabel} · ${Number(item.minutes)} min${labelSuffix || ' focus'}`;
                listEl.appendChild(row);
            });
        };

        const recordStudyFocusSession = (minutes) => {
            const completedAt = Date.now();
            const entry = { date: studyDateKey(new Date(completedAt)), minutes, completedAt };
            if (currentSessionName) entry.label = currentSessionName;
            completedFocusHistory.push(entry);
            completedFocusHistory = completedFocusHistory.slice(-90);
            try { localStorage.setItem(STUDY_HISTORY_KEY, JSON.stringify(completedFocusHistory)); } catch (e) { }
            if (currentSessionGoal > 0) {
                currentSessionDone += 1;
                try { localStorage.setItem(STUDY_SESSION_DONE_KEY, String(currentSessionDone)); } catch (e) { }
            }
            renderStudyHistory();
        };

        const syncStudyModeLiveUI = () => {
            refreshStudyDay();
            const btn = document.getElementById('study-mode-toggle-btn');
            const panel = document.getElementById('study-mode-panel');
            const displayEl = document.getElementById('study-pomo-display');
            const startBtn = document.getElementById('study-pomo-start-btn');
            const sessionsEl = document.getElementById('study-sessions-count');
            const nextPrayerPreviewEl = document.getElementById('study-next-prayer-preview');
            const clockOnlyPrayerPreviewEl = document.getElementById('study-clockonly-prayer-preview');
            const alertEl = document.getElementById('study-prayer-alert');
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            const active = Boolean(window._studyModeActive);
            if (panel) panel.setAttribute('data-show-prayers', studySettings.showPrayers ? '1' : '0');
            syncClockOnlyIdleForTimerState();

            if (btn) {
                btn.classList.toggle('active', active);
                btn.setAttribute('aria-pressed', active ? 'true' : 'false');
                const lbl = btn.querySelector('.study-mode-label');
                if (lbl) {
                    lbl.textContent = active
                        ? (isIt ? 'Modalità Studio: ON' : 'Study Mode: ON')
                        : (isIt ? 'Modalità Studio' : 'Study Mode');
                }
            }
            if (panel) panel.classList.toggle('hidden', !active);
            if (panel) {
                panel.setAttribute('data-pomo-type', pomoType);
                panel.classList.toggle('is-running', pomoRunning);
                panel.classList.toggle('is-break', pomoType === 'break');
            }
            if (displayEl) displayEl.textContent = fmtClock(pomoRemainingSec);

            // Session name placeholder i18n
            if (sessionNameInput) {
                sessionNameInput.placeholder = isIt
                    ? '✏️ Cosa stai studiando? (es. Analisi, Tesi...)'
                    : '✏️ What are you studying? (e.g. Calculus, Thesis...)';
            }

            // State pill & Focus Cycle Dots
            const statePill = document.getElementById('study-state-pill');
            const stateText = document.getElementById('study-state-text');
            if (statePill && stateText) {
                statePill.classList.toggle('is-running', pomoRunning);
                statePill.classList.toggle('is-break', pomoType === 'break');
                let baseLabel = '';
                if (!pomoRunning && pomoRemainingSec < pomoDurationSec && pomoRemainingSec > 0) {
                    baseLabel = isIt ? 'IN PAUSA' : 'PAUSED';
                } else if (pomoType === 'break') {
                    baseLabel = pomoIsLong
                        ? (isIt ? 'PAUSA LUNGA' : 'LONG BREAK')
                        : (isIt ? 'PAUSA BREVE' : 'SHORT BREAK');
                } else {
                    baseLabel = isIt ? 'STUDIO' : 'FOCUS';
                }
                const shortName = currentSessionName && pomoType === 'focus'
                    ? (currentSessionName.length > 24 ? currentSessionName.slice(0, 24) + '…' : currentSessionName)
                    : '';
                stateText.textContent = shortName ? `${baseLabel} · ${shortName}` : baseLabel;
            }
            const cycleDotsEl = document.getElementById('study-cycle-dots');
            if (cycleDotsEl) {
                const useTaskGoal = currentSessionGoal > 0;
                const totalCycle = useTaskGoal ? currentSessionGoal : (Number(studySettings.longEvery) || 0);
                if (totalCycle > 0) {
                    const filled = useTaskGoal ? Math.min(currentSessionDone, totalCycle) : (typeof cycleCount === 'number' ? cycleCount : 0);
                    cycleDotsEl.style.display = 'inline-flex';
                    let dotsHtml = '';
                    for (let i = 0; i < totalCycle; i++) {
                        dotsHtml += `<span class="study-cycle-dot${i < filled ? ' filled' : ''}"></span>`;
                    }
                    cycleDotsEl.innerHTML = dotsHtml;
                } else {
                    cycleDotsEl.style.display = 'none';
                    cycleDotsEl.innerHTML = '';
                }
            }

            const elapsedPct = pomoDurationSec > 0
                ? Math.min(100, Math.max(0, ((pomoDurationSec - pomoRemainingSec) / pomoDurationSec) * 100))
                : 0;
            const progFill = document.getElementById('study-pomo-progress-fill');
            if (progFill) {
                progFill.style.width = `${elapsedPct.toFixed(1)}%`;
                progFill.classList.toggle('is-break', pomoType === 'break');
                progFill.classList.toggle('is-running', pomoRunning);
            }
            const ringFill = document.getElementById('study-pomo-ring-fill');
            if (ringFill) {
                const circ = 2 * Math.PI * 118;
                ringFill.style.strokeDasharray = circ.toFixed(2);
                ringFill.style.strokeDashoffset = (circ * (1 - elapsedPct / 100)).toFixed(2);
                ringFill.classList.toggle('is-break', pomoType === 'break');
                ringFill.classList.toggle('is-running', pomoRunning);
            }
            if (startBtn) {
                if (pomoRunning) {
                    startBtn.textContent = isIt ? '⏸ Pausa' : '⏸ Pause';
                } else {
                    startBtn.textContent = pomoType === 'break'
                        ? (isIt ? '▶ Inizia Pausa' : '▶ Start Break')
                        : (isIt ? '▶ Inizia Studio' : '▶ Start Focus');
                }
            }
            if (sessionsEl) {
                sessionsEl.textContent = isIt
                    ? `${completedSessions} sessioni · ${completedMinutes} min oggi`
                    : `${completedSessions} ${completedSessions === 1 ? 'session' : 'sessions'} · ${completedMinutes}m today`;
            }
            syncWakeLock();

            {
                const strictOv = document.getElementById('study-strict-overlay');
                if (strictOv && !strictOv.classList.contains('hidden')) {
                    if (!isStrictFocusActive()) strictOv.classList.add('hidden');
                    else updateStrictReminderText();
                }
            }
            const pInfo = window._lastNextPrayerInfo;
            if (!active) {
                if (window._origDocumentTitle && document.title !== window._origDocumentTitle) {
                    document.title = window._origDocumentTitle;
                }
                return;
            }

            let titleStr = 'ASM Polimi';
            let nextPrayerPreviewText = '';
            let currentPrayerTime = '';
            try {
                currentPrayerTime = new Intl.DateTimeFormat(isIt ? 'it-IT' : 'en-US', {
                    timeZone: 'Europe/Rome',
                    hour: 'numeric',
                    minute: '2-digit'
                }).format(new Date());
            } catch (e) {
                currentPrayerTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
            }
            if (pInfo) {
                const prayerName = pInfo.exactPrayer ? pInfo.exactPrayer.name : pInfo.name;
                const remaining = pInfo.exactPrayer ? (isIt ? 'Adesso' : 'Now') : pInfo.countdownStr;
                nextPrayerPreviewText = `${currentPrayerTime} · 🕌 ${prayerName} · ${remaining}`;
            } else {
                nextPrayerPreviewText = `${currentPrayerTime} · 🕌 --`;
            }
            if (nextPrayerPreviewEl) {
                nextPrayerPreviewEl.textContent = nextPrayerPreviewText;
            }
            if (clockOnlyPrayerPreviewEl) {
                clockOnlyPrayerPreviewEl.textContent = nextPrayerPreviewText;
            }
            if (pInfo && pInfo.exactPrayer) {
                const chimeKey = new Date().toISOString().slice(0, 10) + '_adhan_' + pInfo.exactPrayer.name;
                titleStr = isIt
                    ? `🕌 È l'ora di ${pInfo.exactPrayer.name} · ASM Polimi`
                    : `🕌 ${pInfo.exactPrayer.name} now · ASM Polimi`;
                if (alertEl) {
                    alertEl.textContent = isIt
                        ? `🕌 È l'ora di ${pInfo.exactPrayer.name}! Fai una pausa per la preghiera.`
                        : `🕌 It's time for ${pInfo.exactPrayer.name}! Take a peaceful break for Salah.`;
                    alertEl.classList.remove('hidden');
                }
                if (window._lastChimedPrayerKey !== chimeKey) {
                    window._lastChimedPrayerKey = chimeKey;
                    if (studySettings.chime) window.playSoftAdhanChime();
                }
            } else if (pInfo) {
                titleStr = pomoRunning
                    ? `🍅 ${fmtClock(pomoRemainingSec)} · ${pInfo.name} ${pInfo.countdownStr}`
                    : `${pInfo.name} ${pInfo.countdownStr} · ASM Polimi`;

                // Configurable pre-prayer gentle alert (5 / 10 / 15 min)
                if (studySettings.warnMin > 0 && pInfo.diffMinutes > 0 && pInfo.diffMinutes <= studySettings.warnMin) {
                    const warnKey = new Date().toISOString().slice(0, 10) + '_warn_' + studySettings.warnMin + '_' + pInfo.name;
                    if (alertEl) {
                        alertEl.textContent = isIt
                            ? `🕌 Mancano ${pInfo.diffMinutes} min a ${pInfo.name} — concludi la sessione di studio per la preghiera!`
                            : `🕌 ${pInfo.diffMinutes} min until ${pInfo.name} — wrap up your study block for Salah!`;
                        alertEl.classList.remove('hidden');
                    }
                    if (window._lastWarnedPrayerKey !== warnKey) {
                        window._lastWarnedPrayerKey = warnKey;
                        if (studySettings.chime) window.playSoftAdhanChime();
                    }
                } else if (alertEl && !alertEl.dataset.pomoComplete) {
                    alertEl.classList.add('hidden');
                }
            } else if (pomoRunning) {
                titleStr = `🍅 ${fmtClock(pomoRemainingSec)} · ASM Polimi`;
            }

            document.title = titleStr;
            // Render Live 5-Prayer Milan Mini-Bar
            const miniBar = document.getElementById('study-prayers-minibar');
            if (miniBar) {
                miniBar.classList.toggle('hidden', !studySettings.showPrayers);
                if (studySettings.showPrayers && pInfo && Array.isArray(pInfo.allPrayers)) {
                    const nextTagLabel = pInfo.exactPrayer
                        ? (isIt ? 'ORA' : 'NOW')
                        : (isIt ? 'PROSS.' : 'NEXT');
                    miniBar.innerHTML = pInfo.allPrayers.map(p => {
                        const isNext = (p.name === pInfo.name);
                        const tagHtml = isNext ? `<span class="study-prayer-next-tag">${nextTagLabel}</span>` : '';
                        return `<span class="study-prayer-chip${isNext ? ' is-next' : ''}">${tagHtml}<span class="study-prayer-name">${escapeHtml(p.name)}</span><strong class="study-prayer-time">${escapeHtml(p.time)}</strong></span>`;
                    }).join('');
                }
            }
        };
        window.syncStudyModeLiveUI = syncStudyModeLiveUI;

        const stopPomo = (persist = true) => {
            if (pomoRunning && pomoEndAt > 0) {
                pomoRemainingSec = Math.max(0, Math.ceil((pomoEndAt - Date.now()) / 1000));
            }
            pomoRunning = false;
            pomoEndAt = 0;
            if (pomoInterval) { clearInterval(pomoInterval); pomoInterval = null; }
            if (persist) savePomoState();
        };

        let studyToastHideTimer = null;
        const showStudyToastAlert = (message, durationMs = 6000) => {
            const alertEl = document.getElementById('study-prayer-alert');
            if (!alertEl) return;
            if (studyToastHideTimer) { clearTimeout(studyToastHideTimer); studyToastHideTimer = null; }
            alertEl.dataset.pomoComplete = '1';
            alertEl.textContent = message;
            alertEl.classList.remove('hidden');
            studyToastHideTimer = setTimeout(() => {
                if (alertEl.textContent === message) {
                    delete alertEl.dataset.pomoComplete;
                    alertEl.classList.add('hidden');
                }
                studyToastHideTimer = null;
            }, durationMs);
        };

        const completePomoBlock = () => {
            stopPomo(false);
            pomoRemainingSec = 0;
            if (studySettings.chime) window.playSoftAdhanChime();
            try {
                if (typeof navigator.vibrate === 'function') navigator.vibrate([120, 60, 120]);
            } catch (e) { }
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            const alertEl = document.getElementById('study-prayer-alert');
            if (pomoType === 'focus') {
                refreshStudyDay();
                completedSessions += 1;
                cycleCount += 1;
                let longDue = false;
                if (studySettings.longEvery > 0 && cycleCount >= studySettings.longEvery) { longDue = true; cycleCount = 0; }
                try { localStorage.setItem('asm_pomo_cycle_' + todayDateStr, String(cycleCount)); } catch (e) { }
                const nextBreakMin = longDue ? studySettings.longBreakMin : studySettings.breakMin;
                const sessionMinutes = Math.max(1, Math.round(pomoDurationSec / 60));
                completedMinutes += sessionMinutes;
                recordStudyFocusSession(sessionMinutes);
                if (!studySettings.autoBreak) {
                    pomoType = 'break';
                    pomoIsLong = longDue;
                    pomoDurationSec = nextBreakMin * 60;
                    pomoRemainingSec = pomoDurationSec;
                    syncPresetActiveUI();
                }
                try {
                    localStorage.setItem('asm_pomo_sessions_' + todayDateStr, String(completedSessions));
                    localStorage.setItem('asm_pomo_minutes_' + todayDateStr, String(completedMinutes));
                } catch (e) { }
                if (studySettings.autoBreak) {
                    pomoType = 'break';
                    pomoIsLong = longDue;
                    pomoDurationSec = nextBreakMin * 60;
                    pomoRemainingSec = pomoDurationSec;
                    pomoEndAt = Date.now() + pomoRemainingSec * 1000;
                    pomoRunning = true;
                    syncPresetActiveUI();
                    pomoInterval = setInterval(tickPomo, 1000);
                    showStudyToastAlert(isIt
                        ? `🎉 Sessione completata! ${longDue ? 'Pausa lunga' : 'Pausa'} automatica di ${nextBreakMin} min avviata.`
                        : `🎉 Focus complete! Auto-started your ${nextBreakMin}-minute ${longDue ? 'LONG break \u2014 you earned it!' : 'break.'}`, 6000);
                } else {
                    showStudyToastAlert(isIt
                        ? `🎉 Sessione completata! Ottimo lavoro — ${longDue ? 'la pausa lunga (' + nextBreakMin + ' min) è pronta, premi Inizia.' : 'prenditi una pausa di ' + nextBreakMin + ' minuti.'}`
                        : `🎉 Focus session complete! Great work — ${longDue ? 'your ' + nextBreakMin + '-minute LONG break is ready, press Start.' : 'take a ' + nextBreakMin + '-minute break.'}`, 6000);
                }
            } else {
                showStudyToastAlert(isIt
                    ? '✨ Pausa terminata! Pronto per la prossima sessione di studio?'
                    : '✨ Break finished! Ready for your next focus session?', 6000);
            }
            if (pomoType === 'break' && pomoRemainingSec <= 0) {
                pomoType = 'focus';
                pomoIsLong = false;
                pomoDurationSec = studySettings.focusMin * 60;
                pomoRemainingSec = pomoDurationSec;
                syncPresetActiveUI();
                showStudyToastAlert(isIt
                    ? '✨ Pausa terminata! Inizia la prossima sessione di studio quando vuoi.'
                    : '✨ Break complete! Start your next focus session when you’re ready.', 6000);
            }
            savePomoState();
            syncStudyModeLiveUI();
        };

        const tickPomo = () => {
            if (!pomoRunning) return;
            pomoRemainingSec = Math.max(0, Math.ceil((pomoEndAt - Date.now()) / 1000));
            if (pomoRemainingSec <= 0) {
                completePomoBlock();
            }
            syncStudyModeLiveUI();
        };

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible' && pomoRunning) {
                tickPomo();
            }
        });

        const toggleBtn = document.getElementById('study-mode-toggle-btn');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                window._studyModeActive = !window._studyModeActive;
                try { localStorage.setItem('asm_study_mode', window._studyModeActive ? '1' : '0'); } catch (e) { }
                if (!window._studyModeActive) {
                    stopPomo();
                    setStudyFullscreen(false);
                    if (window._origDocumentTitle) document.title = window._origDocumentTitle;
                } else {
                    try {
                        const AudioCtx = window.AudioContext || window.webkitAudioContext;
                        if (AudioCtx) {
                            const ctx = window._asmAudioCtx || (window._asmAudioCtx = new AudioCtx());
                            if (ctx.state === 'suspended') ctx.resume();
                        }
                    } catch (e) { }
                    setStudyFullscreen(true);
                }
                syncStudyModeLiveUI();
            });
        }

        let pendingSwitchTarget = null;
        let pendingSwitchTimer = null;
        document.querySelectorAll('.study-mode-preset').forEach(presetBtn => {
            presetBtn.addEventListener('click', () => {
                const mins = parseInt(presetBtn.getAttribute('data-pomo-min'), 10) || 25;
                const nextType = presetBtn.getAttribute('data-pomo-type') || 'focus';
                const nextLong = nextType === 'break' && presetBtn.getAttribute('data-pomo-long') === '1';
                const isSamePreset = nextType === pomoType && mins * 60 === pomoDurationSec && (nextType !== 'break' || nextLong === pomoIsLong);
                if (isSamePreset) return;

                // Prevent accidental Focus <-> Break switch when a session is running or mid-progress
                const isMidSession = pomoRunning || (pomoRemainingSec > 0 && pomoRemainingSec < pomoDurationSec);
                const alertEl = document.getElementById('study-prayer-alert');
                if (isMidSession && pendingSwitchTarget !== presetBtn) {
                    pendingSwitchTarget = presetBtn;
                    if (pendingSwitchTimer) clearTimeout(pendingSwitchTimer);
                    if (alertEl) {
                        const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
                        alertEl.dataset.pomoComplete = '1';
                        alertEl.textContent = isIt
                            ? '⏳ Timer attivo — premi di nuovo entro 4s per cambiare modalità e resettare.'
                            : '⏳ Timer active — tap again within 4s to switch mode & reset counter.';
                        alertEl.classList.remove('hidden');
                        const promptText = alertEl.textContent;
                        pendingSwitchTimer = setTimeout(() => {
                            pendingSwitchTarget = null;
                            if (alertEl.textContent === promptText) {
                                delete alertEl.dataset.pomoComplete;
                                alertEl.classList.add('hidden');
                            }
                            pendingSwitchTimer = null;
                        }, 4000);
                    } else {
                        pendingSwitchTimer = setTimeout(() => {
                            pendingSwitchTarget = null;
                            pendingSwitchTimer = null;
                        }, 4000);
                    }
                    return;
                }
                pendingSwitchTarget = null;
                if (pendingSwitchTimer) { clearTimeout(pendingSwitchTimer); pendingSwitchTimer = null; }

                stopPomo();
                pomoType = nextType;
                pomoIsLong = nextLong;
                pomoDurationSec = mins * 60;
                pomoRemainingSec = pomoDurationSec;
                savePomoState();
                document.querySelectorAll('.study-mode-preset').forEach(b => b.classList.toggle('active', b === presetBtn));
                if (alertEl) { delete alertEl.dataset.pomoComplete; alertEl.classList.add('hidden'); }
                syncStudyModeLiveUI();
            });
        });

        document.getElementById('study-pomo-start-btn')?.addEventListener('click', () => {
            clearPendingSkip();
            clearPendingReset();
            const alertEl = document.getElementById('study-prayer-alert');
            if (alertEl) delete alertEl.dataset.pomoComplete;
            if (pomoRunning) {
                stopPomo();
            } else {
                if (pomoRemainingSec <= 0) pomoRemainingSec = pomoDurationSec;
                pomoEndAt = Date.now() + pomoRemainingSec * 1000;
                pomoRunning = true;
                savePomoState();
                pomoInterval = setInterval(tickPomo, 1000);
            }
            syncStudyModeLiveUI();
        });

        let pendingSkipConfirm = false;
        let pendingSkipTimer = null;
        const clearPendingSkip = () => {
            pendingSkipConfirm = false;
            if (pendingSkipTimer) { clearTimeout(pendingSkipTimer); pendingSkipTimer = null; }
            const skipBtn = document.getElementById('study-pomo-skip-btn');
            if (skipBtn) skipBtn.textContent = '⏭ Skip';
        };
        document.getElementById('study-pomo-skip-btn')?.addEventListener('click', () => {
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            if (!pendingSkipConfirm) {
                clearPendingReset();
                pendingSkipConfirm = true;
                const skipBtn = document.getElementById('study-pomo-skip-btn');
                if (skipBtn) skipBtn.textContent = isIt ? '⏭ Conferma?' : '⏭ Tap again?';
                showStudyToastAlert(isIt
                    ? '⏭️ Premi Skip di nuovo entro 4s per confermare.'
                    : '⏭️ Tap Skip again within 4s to confirm.', 4000);
                if (pendingSkipTimer) clearTimeout(pendingSkipTimer);
                pendingSkipTimer = setTimeout(clearPendingSkip, 4000);
                return;
            }
            clearPendingSkip();
            clearPendingReset();
            stopPomo(false);
            const alertEl = document.getElementById('study-prayer-alert');

            if (pomoType === 'focus') {
                const elapsedSec = Math.max(0, pomoDurationSec - pomoRemainingSec);
                const studiedMin = Math.floor(elapsedSec / 60);
                let longDue = false;
                if (studiedMin >= 1) {
                    refreshStudyDay();
                    completedSessions += 1;
                    cycleCount += 1;
                    if (studySettings.longEvery > 0 && cycleCount >= studySettings.longEvery) {
                        longDue = true;
                        cycleCount = 0;
                    }
                    completedMinutes += studiedMin;
                    try {
                        localStorage.setItem('asm_pomo_cycle_' + todayDateStr, String(cycleCount));
                        localStorage.setItem('asm_pomo_sessions_' + todayDateStr, String(completedSessions));
                        localStorage.setItem('asm_pomo_minutes_' + todayDateStr, String(completedMinutes));
                    } catch (e) { }
                    recordStudyFocusSession(studiedMin);
                }

                const nextBreakMin = longDue ? studySettings.longBreakMin : studySettings.breakMin;
                pomoType = 'break';
                pomoIsLong = longDue;
                pomoDurationSec = nextBreakMin * 60;
                pomoRemainingSec = pomoDurationSec;
                syncPresetActiveUI();

                if (studiedMin >= 1) {
                    showStudyToastAlert(isIt
                        ? `⏭️ Sessione terminata — salvati ${studiedMin} min di studio! Pausa di ${nextBreakMin} min pronta.`
                        : `⏭️ Focus finished early — saved ${studiedMin}m to your progress! ${nextBreakMin}m ${longDue ? 'long ' : ''}break ready.`, 5000);
                } else {
                    showStudyToastAlert(isIt
                        ? `⏭️ Passato alla pausa di ${nextBreakMin} min.`
                        : `⏭️ Switched to your ${nextBreakMin}m break.`, 5000);
                }
            } else {
                pomoType = 'focus';
                pomoIsLong = false;
                pomoDurationSec = studySettings.focusMin * 60;
                pomoRemainingSec = pomoDurationSec;
                syncPresetActiveUI();
                showStudyToastAlert(isIt
                    ? `⏭️ Pausa saltata — pronto per ${studySettings.focusMin} min di studio!`
                    : `⏭️ Break skipped — ready for your ${studySettings.focusMin}m focus session!`, 5000);
            }
            savePomoState();
            syncStudyModeLiveUI();
        });

        let pendingResetConfirm = false;
        let pendingResetTimer = null;
        const clearPendingReset = () => {
            pendingResetConfirm = false;
            if (pendingResetTimer) { clearTimeout(pendingResetTimer); pendingResetTimer = null; }
            const resetBtn = document.getElementById('study-pomo-reset-btn');
            if (resetBtn) resetBtn.textContent = '↺ Reset';
        };
        document.getElementById('study-pomo-reset-btn')?.addEventListener('click', () => {
            const isMidSession = pomoRunning || (pomoRemainingSec > 0 && pomoRemainingSec < pomoDurationSec);
            const alertEl = document.getElementById('study-prayer-alert');
            if (isMidSession && !pendingResetConfirm) {
                pendingResetConfirm = true;
                const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
                const resetBtn = document.getElementById('study-pomo-reset-btn');
                if (resetBtn) resetBtn.textContent = isIt ? '↺ Conferma?' : '↺ Tap again?';
                if (alertEl) {
                    alertEl.dataset.pomoComplete = '1';
                    alertEl.textContent = isIt
                        ? '⏳ Timer attivo — premi Reset di nuovo entro 4s per confermare.'
                        : '⏳ Timer active — tap Reset again within 4s to confirm.';
                    alertEl.classList.remove('hidden');
                }
                if (pendingResetTimer) clearTimeout(pendingResetTimer);
                pendingResetTimer = setTimeout(() => {
                    clearPendingReset();
                    if (alertEl && alertEl.dataset.pomoComplete === '1') {
                        delete alertEl.dataset.pomoComplete;
                        alertEl.classList.add('hidden');
                    }
                }, 4000);
                return;
            }
            clearPendingReset();
            stopPomo(false);
            pomoRemainingSec = pomoDurationSec;
            savePomoState();
            if (alertEl) { delete alertEl.dataset.pomoComplete; alertEl.classList.add('hidden'); }
            syncStudyModeLiveUI();
        });

        // Clock-only view (hides everything except the clock + progress bar) + 15s auto-enter on inactivity
        let clockOnlyIdleTimer = null;
        let clockOnlyControlsTimer = null;
        let clockOnlyControlsFadeTimer = null;
        let extraDimIdleTimer = null;
        const clearExtraDimIdleTimer = () => {
            if (extraDimIdleTimer) { clearTimeout(extraDimIdleTimer); extraDimIdleTimer = null; }
            document.getElementById('study-mode-panel')?.removeAttribute('data-extra-dim-active');
        };
        const scheduleExtraDim = () => {
            clearExtraDimIdleTimer();
            const panel = document.getElementById('study-mode-panel');
            if (!panel || !panel.classList.contains('study-fullscreen') || !studySettings.extraDim) return;
            extraDimIdleTimer = setTimeout(() => {
                if (panel.classList.contains('study-fullscreen') && studySettings.extraDim) {
                    panel.setAttribute('data-extra-dim-active', '1');
                }
                extraDimIdleTimer = null;
            }, 45000);
        };
        const scheduleClockOnlyIdle = () => {
            if (clockOnlyIdleTimer) { clearTimeout(clockOnlyIdleTimer); clockOnlyIdleTimer = null; }
            const panel = document.getElementById('study-mode-panel');
            if (!panel || !panel.classList.contains('study-fullscreen') || panel.classList.contains('study-clock-only')) return;
            clockOnlyIdleTimer = setTimeout(() => {
                const p = document.getElementById('study-mode-panel');
                const drawerOpen = !document.getElementById('study-settings-drawer')?.classList.contains('hidden');
                const strictOpen = !document.getElementById('study-strict-overlay')?.classList.contains('hidden');
                if (p && p.classList.contains('study-fullscreen') && !drawerOpen && !strictOpen) {
                    setClockOnly(true);
                }
            }, pomoRunning ? 15000 : 30000);
        };
        let lastClockOnlyPomoRunning = null;
        const syncClockOnlyIdleForTimerState = () => {
            if (lastClockOnlyPomoRunning === pomoRunning) return;
            lastClockOnlyPomoRunning = pomoRunning;
            scheduleClockOnlyIdle();
        };
        const syncClockOrientationLock = (inClockOnly) => {
            try {
                if (!screen || !screen.orientation) return;
                if (!inClockOnly || studySettings.clockOrient === 'auto') {
                    if (typeof screen.orientation.unlock === 'function') screen.orientation.unlock();
                } else if (typeof screen.orientation.lock === 'function') {
                    const target = studySettings.clockOrient === 'horizontal' ? 'landscape' : 'portrait';
                    screen.orientation.lock(target).catch(() => { });
                }
            } catch (e) { }
        };
        const setClockOnly = (on) => {
            const panel = document.getElementById('study-mode-panel');
            if (!panel) return;
            const enable = Boolean(on) && panel.classList.contains('study-fullscreen');
            panel.classList.toggle('study-clock-only', enable);
            document.getElementById('study-clockonly-btn')?.setAttribute('aria-pressed', enable ? 'true' : 'false');
            panel.classList.remove('study-clock-controls-visible');
            panel.classList.remove('study-clock-controls-fading');
            if (clockOnlyControlsTimer) { clearTimeout(clockOnlyControlsTimer); clockOnlyControlsTimer = null; }
            if (clockOnlyControlsFadeTimer) { clearTimeout(clockOnlyControlsFadeTimer); clockOnlyControlsFadeTimer = null; }
            if (!enable) scheduleClockOnlyIdle();
            else if (clockOnlyIdleTimer) { clearTimeout(clockOnlyIdleTimer); clockOnlyIdleTimer = null; }
            syncClockOrientationLock(enable);
            if (enable) syncStudyModeLiveUI();
        };
        const hideClockOnlyControls = () => {
            const panel = document.getElementById('study-mode-panel');
            if (!panel || !panel.classList.contains('study-clock-only')) return;
            if (clockOnlyControlsTimer) { clearTimeout(clockOnlyControlsTimer); clockOnlyControlsTimer = null; }
            if (clockOnlyControlsFadeTimer) { clearTimeout(clockOnlyControlsFadeTimer); clockOnlyControlsFadeTimer = null; }
            if (!panel.classList.contains('study-clock-controls-visible')) return;
            panel.classList.remove('study-clock-controls-visible');
            panel.classList.add('study-clock-controls-fading');
            clockOnlyControlsFadeTimer = setTimeout(() => {
                panel.classList.remove('study-clock-controls-fading');
                clockOnlyControlsFadeTimer = null;
            }, 260);
        };
        let lastPointerMoveRevealAt = 0;
        const revealClockOnlyControls = (fromPointerMove = false) => {
            const panel = document.getElementById('study-mode-panel');
            if (!panel || !panel.classList.contains('study-fullscreen') || !panel.classList.contains('study-clock-only')) return;
            const wasVisible = panel.classList.contains('study-clock-controls-visible');
            if (fromPointerMove && !wasVisible) lastPointerMoveRevealAt = Date.now();
            panel.classList.remove('study-clock-controls-fading');
            panel.classList.add('study-clock-controls-visible');
            if (clockOnlyControlsTimer) clearTimeout(clockOnlyControlsTimer);
            if (clockOnlyControlsFadeTimer) { clearTimeout(clockOnlyControlsFadeTimer); clockOnlyControlsFadeTimer = null; }
            clockOnlyControlsTimer = setTimeout(() => {
                hideClockOnlyControls();
            }, 3500);
        };
        ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'click'].forEach(evt => {
            document.addEventListener(evt, (e) => {
                const p = document.getElementById('study-mode-panel');
                if (!p || !p.classList.contains('study-fullscreen')) return;
                scheduleExtraDim();
                if (p.classList.contains('study-clock-only')) {
                    if (evt === 'click') {
                        const hitControl = e.target && e.target.closest && e.target.closest('button, a, input, select, .study-pomo-controls, .study-clockonly-exit');
                        if (hitControl) {
                            revealClockOnlyControls(false);
                        } else if (p.classList.contains('study-clock-controls-visible') && (Date.now() - lastPointerMoveRevealAt > 450)) {
                            hideClockOnlyControls();
                        } else {
                            revealClockOnlyControls(false);
                        }
                    } else if (evt === 'keydown') {
                        revealClockOnlyControls(false);
                    } else if (evt === 'pointermove' && e.pointerType === 'mouse') {
                        revealClockOnlyControls(true);
                    }
                } else {
                    scheduleClockOnlyIdle();
                }
            }, { passive: true });
        });

        // Exit reminder when leaving full screen while timer is running
        const isStrictFocusActive = () => Boolean(pomoRunning);
        const updateStrictReminderText = () => {
            const ov = document.getElementById('study-strict-overlay');
            if (!ov || ov.classList.contains('hidden')) return;
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            const mins = Math.max(1, Math.ceil(pomoRemainingSec / 60));
            const t = document.getElementById('study-strict-title');
            const m = document.getElementById('study-strict-msg');
            const stay = document.getElementById('study-strict-stay');
            const keep = document.getElementById('study-strict-keep');
            const leave = document.getElementById('study-strict-leave');
            if (t) t.textContent = pomoType === 'break'
                ? (isIt ? '☕ Pausa in corso' : '☕ Break in progress')
                : (isIt ? '🌿 Sei nel pieno dello studio' : '🌿 You\'re mid-focus');
            if (m) m.textContent = isIt
                ? `Mancano circa ${mins} min alla fine del timer. Puoi restare, uscire tenendo il timer attivo oppure metterlo in pausa.`
                : `About ${mins} min left on your timer. You can stay, exit while keeping it counting, or pause it.`;
            if (stay) stay.textContent = pomoType === 'break'
                ? (isIt ? 'Torna alla pausa' : 'Back to break')
                : (isIt ? 'Torna a studiare' : 'Back to focus');
            if (keep) keep.textContent = isIt ? '⏱️ Esci e mantieni il timer attivo' : '⏱️ Exit & keep timer running';
            if (leave) leave.textContent = isIt ? '⏸️ Esci e metti in pausa' : '⏸️ Exit & pause timer';
        };
        const showStrictReminder = () => {
            const ov = document.getElementById('study-strict-overlay');
            if (!ov) return;
            ov.classList.remove('hidden');
            updateStrictReminderText();
            document.getElementById('study-strict-stay')?.focus();
        };
        const hideStrictReminder = () => {
            document.getElementById('study-strict-overlay')?.classList.add('hidden');
        };
        const requestExitStudyFullscreen = () => {
            if (isStrictFocusActive()) { showStrictReminder(); return; }
            exitStudyMode();
        };
        const exitStudyMode = () => {
            window._studyModeActive = false;
            try { localStorage.setItem('asm_study_mode', '0'); } catch (e) { }
            stopPomo(false);
            const alertEl = document.getElementById('study-prayer-alert');
            if (alertEl) {
                delete alertEl.dataset.pomoComplete;
                alertEl.classList.add('hidden');
            }
            savePomoState();
            setStudyFullscreen(false);
            syncStudyModeLiveUI();
        };

        document.getElementById('study-strict-stay')?.addEventListener('click', () => {
            hideStrictReminder();
            const panel = document.getElementById('study-mode-panel');
            if (panel && panel.classList.contains('study-fullscreen')) setStudyFullscreen(true);
        });
        document.getElementById('study-strict-keep')?.addEventListener('click', () => {
            hideStrictReminder();
            savePomoState();
            setStudyFullscreen(false);
            syncStudyModeLiveUI();
        });
        document.getElementById('study-strict-leave')?.addEventListener('click', () => {
            hideStrictReminder();
            exitStudyMode();
        });
        document.getElementById('study-clockonly-btn')?.addEventListener('click', () => {
            const panel = document.getElementById('study-mode-panel');
            if (panel && !panel.classList.contains('study-fullscreen')) setStudyFullscreen(true);
            setClockOnly(true);
        });
        document.getElementById('study-clockonly-exit')?.addEventListener('click', () => setClockOnly(false));
        document.getElementById('study-clockonly-orient-btn')?.addEventListener('click', () => {
            const idx = STUDY_ORIENTS.indexOf(studySettings.clockOrient || 'auto');
            studySettings.clockOrient = STUDY_ORIENTS[(idx + 1) % STUDY_ORIENTS.length];
            try { localStorage.setItem('asm_study_settings', JSON.stringify(studySettings)); } catch (e) { }
            applyStudySettingsToDOM();
            syncClockOrientationLock(true);
            revealClockOnlyControls();
        });
        // Full-Screen Study Desk Toggle
        let studyPanelHome = null;
        const setStudyFullscreen = (enabled) => {
            const panel = document.getElementById('study-mode-panel');
            const fsBtn = document.getElementById('study-fullscreen-btn');
            if (!panel) return;
            if (enabled) {
                if (!studyPanelHome && panel.parentNode && panel.parentNode !== document.body) {
                    studyPanelHome = { parent: panel.parentNode, next: panel.nextSibling };
                }
                if (typeof document.body?.appendChild === 'function' && panel.parentNode !== document.body) {
                    document.body.appendChild(panel);
                }
            } else if (studyPanelHome && studyPanelHome.parent && typeof studyPanelHome.parent.insertBefore === 'function' && panel.parentNode === document.body) {
                studyPanelHome.parent.insertBefore(panel, studyPanelHome.next);
            }
            panel.classList.toggle('study-fullscreen', enabled);
            if (enabled) scheduleExtraDim();
            else clearExtraDimIdleTimer();
            if (!enabled) {
                setClockOnly(false);
                if (clockOnlyIdleTimer) { clearTimeout(clockOnlyIdleTimer); clockOnlyIdleTimer = null; }
            } else {
                scheduleClockOnlyIdle();
            }
            hideStrictReminder();
            document.body.style.overflow = enabled ? 'hidden' : '';
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            if (fsBtn) {
                fsBtn.innerHTML = enabled
                    ? (isIt ? '✕ Esci' : '✕ Exit')
                    : (isIt ? '⛶ Schermo Intero' : '⛶ Full Screen');
            }
            if (enabled) {
                try {
                    if (panel.requestFullscreen && !document.fullscreenElement) {
                        panel.requestFullscreen().catch(() => { });
                    }
                } catch (e) { }
            } else {
                try {
                    if (document.fullscreenElement && document.exitFullscreen) {
                        document.exitFullscreen().catch(() => { });
                    }
                } catch (e) { }
            }
            syncWakeLock();
        };

        document.getElementById('study-fullscreen-btn')?.addEventListener('click', () => {
            const panel = document.getElementById('study-mode-panel');
            if (!panel) return;
            if (panel.classList.contains('study-fullscreen')) requestExitStudyFullscreen();
            else setStudyFullscreen(true);
        });

        // Top-of-Homepage Hero Pill: 1-Click Launch into Full-Screen Study Mode
        document.getElementById('hero-study-mode-pill')?.addEventListener('click', () => {
            window._studyModeActive = true;
            try { localStorage.setItem('asm_study_mode', '1'); } catch (e) { }
            try {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    const ctx = window._asmAudioCtx || (window._asmAudioCtx = new AudioCtx());
                    if (ctx.state === 'suspended') ctx.resume();
                }
            } catch (e) { }
            syncStudyModeLiveUI();
            setStudyFullscreen(true);
        });

        // Study Mode Inline Dua'a Bar (Prev / Next + Link to Full Dua'a Page)
        let studyDuaIndex = 0;
        const renderStudyDuaBar = () => {
            const list = Array.isArray(window.ASM_EXAM_DUAS) ? window.ASM_EXAM_DUAS : [];
            if (!list.length) return;
            studyDuaIndex = ((studyDuaIndex % list.length) + list.length) % list.length;
            const item = list[studyDuaIndex];
            const isIt = (window.currentLang || localStorage.getItem('site_lang') || 'en') === 'it';
            const titleEl = document.getElementById('study-dua-title');
            const counterEl = document.getElementById('study-dua-counter');
            const arabicEl = document.getElementById('study-dua-arabic');
            const translitEl = document.getElementById('study-dua-translit');
            const transEl = document.getElementById('study-dua-translation');
            const refEl = document.getElementById('study-dua-ref');
            if (titleEl) titleEl.textContent = `🤲 ${isIt ? item.titleIt : item.titleEn}`;
            if (counterEl) counterEl.textContent = `${studyDuaIndex + 1} / ${list.length}`;
            if (arabicEl) arabicEl.textContent = item.arabic;
            if (translitEl) translitEl.textContent = item.translit;
            if (transEl) transEl.textContent = isIt ? item.it : item.en;
            if (refEl) refEl.textContent = item.ref;
        };
        document.getElementById('study-dua-toggle-btn')?.addEventListener('click', () => {
            const bar = document.getElementById('study-dua-bar');
            const btn = document.getElementById('study-dua-toggle-btn');
            if (!bar) return;
            const willOpen = bar.classList.contains('hidden');
            bar.classList.toggle('hidden', !willOpen);
            btn?.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            if (willOpen) renderStudyDuaBar();
        });
        document.getElementById('study-dua-prev-btn')?.addEventListener('click', () => {
            studyDuaIndex -= 1;
            renderStudyDuaBar();
        });
        document.getElementById('study-dua-next-btn')?.addEventListener('click', () => {
            studyDuaIndex += 1;
            renderStudyDuaBar();
        });
        document.getElementById('study-dua-close-btn')?.addEventListener('click', () => {
            document.getElementById('study-dua-bar')?.classList.add('hidden');
            document.getElementById('study-dua-toggle-btn')?.setAttribute('aria-expanded', 'false');
        });
        window.addEventListener('asmLanguageChanged', renderStudyDuaBar);
        renderStudyDuaBar();

        // Settings Drawer Toggle & Automatic Save
        document.getElementById('study-settings-btn')?.addEventListener('click', () => {
            const drawer = document.getElementById('study-settings-drawer');
            if (drawer) drawer.classList.toggle('hidden');
        });

        let settingsPointerGesture = null;
        document.addEventListener('pointerdown', (event) => {
            const drawer = document.getElementById('study-settings-drawer');
            if (!drawer || drawer.classList.contains('hidden')) return;
            settingsPointerGesture = {
                pointerId: event.pointerId,
                startX: event.clientX,
                startY: event.clientY
            };
        });
        document.addEventListener('pointerup', (event) => {
            if (!settingsPointerGesture || settingsPointerGesture.pointerId !== event.pointerId) return;
            const gesture = settingsPointerGesture;
            settingsPointerGesture = null;
            if (Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY) > 8) return;

            const drawer = document.getElementById('study-settings-drawer');
            const settingsBtn = document.getElementById('study-settings-btn');
            if (drawer && !drawer.classList.contains('hidden') &&
                !drawer.contains(event.target) && !settingsBtn?.contains(event.target)) {
                drawer.classList.add('hidden');
            }
        });
        document.addEventListener('pointercancel', (event) => {
            if (settingsPointerGesture?.pointerId === event.pointerId) settingsPointerGesture = null;
        });
        document.addEventListener('focusin', (event) => {
            if (settingsPointerGesture) return;
            const drawer = document.getElementById('study-settings-drawer');
            const settingsBtn = document.getElementById('study-settings-btn');
            if (drawer && !drawer.classList.contains('hidden') &&
                !drawer.contains(event.target) && !settingsBtn?.contains(event.target)) {
                drawer.classList.add('hidden');
            }
        });
        document.addEventListener('click', (event) => {
            document.querySelectorAll('.study-history-header[open]').forEach(history => {
                if (!history.contains(event.target)) history.open = false;
            });
        });

        const saveStudySettings = () => {
            const previousSettings = studySettings;
            const previousChimeSound = studySettings.chimeSound;
            const fVal = parseInt(document.getElementById('study-set-focus-min')?.value, 10) || 25;
            const bVal = parseInt(document.getElementById('study-set-break-min')?.value, 10) || 5;
            const wVal = parseInt(document.getElementById('study-set-warn-min')?.value, 10);
            const tVal = document.getElementById('study-set-theme')?.value || 'teal';
            const csVal = document.getElementById('study-set-chime-sound')?.value || 'triad';
            const cVal = Boolean(document.getElementById('study-set-chime')?.checked);
            const abVal = Boolean(document.getElementById('study-set-autobreak')?.checked);
            const spVal = Boolean(document.getElementById('study-set-show-prayers')?.checked);
            const edVal = Boolean(document.getElementById('study-set-extra-dim')?.checked);
            const edLevelVal = parseInt(document.getElementById('study-set-extra-dim-level')?.value, 10);
            const lbVal = parseInt(document.getElementById('study-set-longbreak-min')?.value, 10) || 15;
            const leVal = parseInt(document.getElementById('study-set-longbreak-every')?.value, 10);
            const fontVal = document.getElementById('study-set-font')?.value || 'modern';
            const sizeVal = document.getElementById('study-set-size')?.value || 'large';
            const progStyleVal = document.getElementById('study-set-progress-style')?.value === 'ring' ? 'ring' : 'bar';
            const orientVal = studySettings.clockOrient || 'auto';

            studySettings = {
                focusMin: Math.min(120, Math.max(5, fVal)),
                breakMin: Math.min(45, Math.max(1, bVal)),
                warnMin: [0, 5, 10, 15].includes(wVal) ? wVal : 5,
                chime: cVal,
                chimeSound: ['triad', 'bell', 'crystal', 'harp'].includes(csVal) ? csVal : 'triad',
                autoBreak: abVal,
                showPrayers: spVal,
                extraDim: edVal,
                extraDimLevel: Math.min(65, Math.max(10, edLevelVal || 28)),
                longBreakMin: Math.min(45, Math.max(10, lbVal)),
                longEvery: STUDY_LONG_EVERY.includes(leVal) ? leVal : 4,
                clockFont: STUDY_FONTS.includes(fontVal) ? fontVal : 'modern',
                clockSize: STUDY_SIZES.includes(sizeVal) ? sizeVal : 'large',
                clockSizeVersion: 2,
                progressStyle: progStyleVal,
                clockOrient: STUDY_ORIENTS.includes(orientVal) ? orientVal : 'auto',
                theme: ['teal', 'emerald', 'indigo', 'warm', 'rose', 'oled'].includes(tVal) ? tVal : 'teal'
            };
            try { localStorage.setItem('asm_study_settings', JSON.stringify(studySettings)); } catch (e) { }
            applyStudySettingsToDOM();
            scheduleExtraDim();
            const previousMinutes = pomoType === 'break' ? (pomoIsLong ? previousSettings.longBreakMin : previousSettings.breakMin) : previousSettings.focusMin;
            const nextMinutes = pomoType === 'break' ? (pomoIsLong ? studySettings.longBreakMin : studySettings.breakMin) : studySettings.focusMin;
            if (!pomoRunning && pomoRemainingSec === pomoDurationSec &&
                pomoDurationSec === previousMinutes * 60 && nextMinutes !== previousMinutes) {
                pomoDurationSec = nextMinutes * 60;
                pomoRemainingSec = pomoDurationSec;
                savePomoState();
                syncPresetActiveUI();
            }
            syncStudyModeLiveUI();
            if (studySettings.chimeSound !== previousChimeSound) {
                window.playSoftAdhanChime(studySettings.chimeSound);
            }
        };

        document.querySelectorAll('#study-settings-drawer input, #study-settings-drawer select').forEach(control => {
            control.addEventListener('change', saveStudySettings);
        });
        document.getElementById('study-set-extra-dim-level')?.addEventListener('input', saveStudySettings);

        document.addEventListener('fullscreenchange', () => {
            const panel = document.getElementById('study-mode-panel');
            if (panel && !document.fullscreenElement && panel.classList.contains('study-fullscreen') && isStrictFocusActive()) {
                showStrictReminder();
            } else if (panel && !document.fullscreenElement && panel.classList.contains('study-fullscreen')) {
                requestExitStudyFullscreen();
            }
        });

        document.addEventListener('keydown', (e) => {
            const panel = document.getElementById('study-mode-panel');
            if (!panel || !panel.classList.contains('study-fullscreen')) return;
            const strictOpen = !document.getElementById('study-strict-overlay')?.classList.contains('hidden');
            if (strictOpen) return;
            if (e.key === 'Escape') {
                requestExitStudyFullscreen();
                return;
            }
            const tag = (document.activeElement && document.activeElement.tagName) ? document.activeElement.tagName.toUpperCase() : '';
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (e.code === 'Space' || e.key === ' ') {
                e.preventDefault();
                document.getElementById('study-pomo-start-btn')?.click();
            } else if (e.key === 'r' || e.key === 'R') {
                e.preventDefault();
                document.getElementById('study-pomo-reset-btn')?.click();
            } else if ((e.key === 'c' || e.key === 'C') && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                setClockOnly(!panel.classList.contains('study-clock-only'));
            } else if (e.key === 's' || e.key === 'S') {
                e.preventDefault();
                setClockOnly(false);
                document.getElementById('study-settings-btn')?.click();
            }
        });

        applyStudySettingsToDOM();

        // Restore persisted wall-clock Pomodoro timer (survives locking phone, tab navigation, or reopen)
        try {
            const savedPomo = JSON.parse(localStorage.getItem(POMO_STATE_KEY) || 'null');
            if (savedPomo && typeof savedPomo === 'object') {
                pomoType = savedPomo.type === 'break' ? 'break' : 'focus';
                pomoIsLong = pomoType === 'break' && savedPomo.long === true;
                pomoDurationSec = Math.max(60, parseInt(savedPomo.durationSec, 10) || (studySettings.focusMin * 60));
                if (savedPomo.running && savedPomo.endAt) {
                    const rem = Math.ceil((Number(savedPomo.endAt) - Date.now()) / 1000);
                    if (rem > 0) {
                        pomoEndAt = Number(savedPomo.endAt);
                        pomoRemainingSec = rem;
                        pomoRunning = true;
                        pomoInterval = setInterval(tickPomo, 1000);
                    } else {
                        completePomoBlock();
                    }
                } else if (typeof savedPomo.remainingSec === 'number') {
                    pomoRemainingSec = Math.min(pomoDurationSec, Math.max(0, savedPomo.remainingSec));
                }
                syncPresetActiveUI();
            }
        } catch (e) { }

        window.addEventListener('asmLanguageChanged', () => {
            syncStudyModeLiveUI();
            renderStudyHistory();
        });
        syncStudyModeLiveUI();
        renderStudyHistory();

        // Direct link support: /?study=1 or /jumuah?study=1 opens Full-Screen Study Mode immediately
        try {
            if (new URLSearchParams(window.location.search).get('study') === '1') {
                window._studyModeActive = true;
                try { localStorage.setItem('asm_study_mode', '1'); } catch (e) { }
                syncStudyModeLiveUI();
                setStudyFullscreen(true);
            } else if (window._studyModeActive) {
                setStudyFullscreen(true);
            }
        } catch (e) { }
    })();
});

if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').then((reg) => {
            console.log('[PWA] Service Worker registered with scope:', reg.scope);
        }).catch((err) => {
            console.warn('[PWA] Service Worker registration failed:', err);
        });
    });
}

// Reorganized Navigation Dropdowns, Segmented Tabs, Halal FAQ Collapse & Legal Jump Pills
document.addEventListener('DOMContentLoaded', () => {
    // 1. Desktop grouped nav dropdowns
    const navGroups = Array.from(document.querySelectorAll('.navbar .nav-group-dropdown'));
    if (navGroups.length > 0) {
        const closeAllNavGroups = (except) => {
            navGroups.forEach((grp) => {
                if (grp !== except) {
                    grp.classList.remove('open');
                    const btn = grp.querySelector('.nav-group-btn');
                    if (btn) btn.setAttribute('aria-expanded', 'false');
                }
            });
        };

        const curPath = (window.location.pathname || '/').replace(/\/+$/, '') || '/';
        navGroups.forEach((grp) => {
            const btn = grp.querySelector('.nav-group-btn');
            if (!btn) return;

            // Mark group active if any child link matches current page path
            const hasActive = Array.from(grp.querySelectorAll('.nav-group-menu a[href]')).some((a) => {
                const href = (a.getAttribute('href') || '').split('#')[0].replace(/\/+$/, '') || '/';
                return href !== '/' && href === curPath;
            });
            if (hasActive) btn.classList.add('active');

            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const willOpen = !grp.classList.contains('open');
                closeAllNavGroups(grp);
                grp.classList.toggle('open', willOpen);
                btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            });

            grp.querySelectorAll('.nav-group-menu a, .nav-group-menu button').forEach((item) => {
                item.addEventListener('click', () => closeAllNavGroups(null));
            });
        });

        document.addEventListener('click', (e) => {
            if (!navGroups.some((grp) => grp.contains(e.target))) closeAllNavGroups(null);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeAllNavGroups(null);
        });
    }

    // 2. Reusable Web Segmented Tabs (Events, Prayer/Jumu'ah, Ramadan)
    document.querySelectorAll('.web-seg-bar-wrap[data-seg-group]').forEach((wrap) => {
        const group = wrap.getAttribute('data-seg-group');
        const buttons = Array.from(wrap.querySelectorAll('.web-seg-btn[data-seg-target]'));
        const panels = Array.from(document.querySelectorAll(`[data-seg-panel="${group}"]`));
        if (buttons.length === 0 || panels.length === 0) return;

        const activate = (targetKey, userClicked) => {
            buttons.forEach((btn) => {
                const active = btn.getAttribute('data-seg-target') === targetKey;
                btn.classList.toggle('is-active', active);
                btn.setAttribute('aria-selected', active ? 'true' : 'false');
            });
            panels.forEach((panel) => {
                const pKey = panel.getAttribute('data-seg-key') || panel.id;
                panel.classList.toggle('web-seg-hidden', pKey !== targetKey);
            });
            if (targetKey === 'locations') {
                setTimeout(() => { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 100);
                setTimeout(() => { try { window.dispatchEvent(new Event('resize')); } catch (e) {} }, 320);
            }
            if (userClicked) {
                const top = Math.max(0, wrap.getBoundingClientRect().top + window.scrollY - 82);
                if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
            }
        };

        buttons.forEach((btn) => {
            btn.addEventListener('click', () => activate(btn.getAttribute('data-seg-target'), true));
        });

        const hashKey = (window.location.hash || '').replace(/^#/, '');
        if (hashKey && buttons.some((b) => b.getAttribute('data-seg-target') === hashKey)) {
            activate(hashKey, false);
        } else if (hashKey === 'jumuah' && group === 'prayer') {
            activate('jumuah-shifts', false);
        } else {
            activate(buttons[0].getAttribute('data-seg-target'), false);
        }
        window.addEventListener('hashchange', () => {
            const hk = (window.location.hash || '').replace(/^#/, '');
            if (hk && buttons.some((b) => b.getAttribute('data-seg-target') === hk)) {
                activate(hk, false);
            }
        });
    });

    // 3. Collapsible Halal FAQ on web (keeps scanner above the fold)
    const faq = document.getElementById('halal-faq-section');
    if (faq && !faq.dataset.faqCollapsed) {
        faq.dataset.faqCollapsed = '1';
        const title = faq.querySelector('#halal-faq-title, h2');
        const inner = faq.querySelector('.container') || faq;
        const details = document.createElement('details');
        details.className = 'web-faq-accordion';
        const summary = document.createElement('summary');
        summary.className = 'web-faq-summary';
        const titleSpan = document.createElement('span');
        titleSpan.textContent = title ? title.textContent.trim() : 'FAQ';
        const chevSpan = document.createElement('span');
        chevSpan.className = 'web-faq-chev';
        chevSpan.setAttribute('aria-hidden', 'true');
        chevSpan.textContent = '▾';
        summary.appendChild(titleSpan);
        summary.appendChild(chevSpan);
        if (title) title.style.display = 'none';
        const body = document.createElement('div');
        body.className = 'web-faq-body';
        while (inner.firstChild) body.appendChild(inner.firstChild);
        details.appendChild(summary);
        details.appendChild(body);
        inner.appendChild(details);
    }

    // 4. Compact Jump Pills on long Legal Pages
    document.querySelectorAll('.legal-card').forEach((card) => {
        if (card.querySelector('.legal-jump-pills')) return;
        const headings = Array.from(card.querySelectorAll('h2')).filter((h) => h.textContent.trim().length > 0);
        if (headings.length < 3) return;
        const nav = document.createElement('nav');
        nav.className = 'legal-jump-pills';
        nav.setAttribute('aria-label', 'Jump to section');
        headings.forEach((h, idx) => {
            if (!h.id) h.id = `legal-sec-${idx + 1}`;
            const a = document.createElement('a');
            a.className = 'legal-jump-pill';
            a.href = `#${h.id}`;
            const clean = h.textContent.trim().replace(/\s+/g, ' ');
            a.textContent = clean.length > 34 ? `${clean.slice(0, 32)}…` : clean;
            nav.appendChild(a);
        });
        card.insertBefore(nav, card.firstChild);
    });

    // 5. Floating Vertical Contact Speed-Dial Bubble
    const contactFab = document.getElementById('contact-fab');
    const contactFabToggle = document.getElementById('contact-fab-toggle');
    const contactFabList = document.getElementById('contact-fab-list');
    if (contactFab && contactFabToggle && contactFabList) {
        const setFabOpen = (open) => {
            contactFab.classList.toggle('is-open', open);
            contactFabToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            contactFabList.setAttribute('aria-hidden', open ? 'false' : 'true');
            contactFabToggle.setAttribute('aria-label', open ? 'Close contact options' : 'Open contact options');
        };
        contactFabToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            setFabOpen(!contactFab.classList.contains('is-open'));
        });
        contactFabList.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', () => setFabOpen(false));
        });
        document.addEventListener('click', (e) => {
            if (!contactFab.contains(e.target)) setFabOpen(false);
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && contactFab.classList.contains('is-open')) {
                setFabOpen(false);
                contactFabToggle.focus();
            }
        });

        // On the main homepage, reveal the bubble only after scrolling down a little
        const curPath = (window.location.pathname || '/').toLowerCase();
        const isMainPage = curPath === '/' || curPath === '/index.html' || curPath === '/home.html';
        if (isMainPage) {
            const syncFabScroll = () => {
                const show = window.scrollY > 180;
                contactFab.classList.toggle('is-scroll-hidden', !show);
                if (!show && contactFab.classList.contains('is-open')) {
                    setFabOpen(false);
                }
            };
            syncFabScroll();
            window.addEventListener('scroll', syncFabScroll, { passive: true });
        }
    }
});
