"""Structured bilingual (EN / IT) content for the Major Islamic Events pages."""

ISLAMIC_EVENTS = [
    {
        'id': 'ramadan',
        'slug': 'ramadan',
        'icon': '🌙',
        'arabic': 'رمضان',
        'theme_gradient': 'linear-gradient(135deg, #0b2c3b 0%, #124a61 52%, #1d5b76 100%)',
        'accent': '#f59e0b',
        'accent_bg': 'rgba(245, 158, 11, 0.14)',
        'accent_border': 'rgba(245, 158, 11, 0.35)',
        'hijri_default': '1 Ramadan 1448 AH',
        'greg_default': '~ February 2027',
        'duration_en': '29 or 30 days (9th month of the Hijri calendar)',
        'duration_it': '29 o 30 giorni (9° mese del calendario islamico)',
        'badge_en': 'Holy Month of Fasting',
        'badge_it': 'Mese Sacro del Digiuno',
        'title_en': 'Ramadan',
        'title_it': 'Ramadan',
        'meta_desc_en': 'Learn about Ramadan — its spiritual meaning, daily fasting (Sawm), Suhoor & Iftar, Laylat al-Qadr, and how Muslim students celebrate Ramadan at Politecnico di Milano.',
        'meta_desc_it': 'Scopri il Ramadan: il suo significato spirituale, il digiuno (Sawm), Suhoor e Iftar, Laylat al-Qadr e come gli studenti musulmani lo vivono al Politecnico di Milano.',
        'lead_en': 'The ninth month of the Islamic lunar calendar — a sacred season of fasting from dawn to sunset, Quranic reflection, generosity, and community renewal.',
        'lead_it': 'Il nono mese del calendario lunare islamico: un periodo sacro di digiuno dall’alba al tramonto, lettura del Corano, generosità e rinnovamento comunitario.',
        'overview_en': [
            'Ramadan is the holiest month in Islam and commemorates the month in which the first verses of the Noble Quran were revealed to Prophet Muhammad (peace be upon him). Fasting during Ramadan (Sawm) is one of the Five Pillars of Islam and is observed by adult Muslims who are physically able.',
            'Beyond abstaining from food and drink between dawn (Fajr) and sunset (Maghrib), Ramadan is an invitation to cultivate self-discipline, gratitude, empathy for those in need, and closeness to Allah through extra prayer, charity, and kindness.'
        ],
        'overview_it': [
            'Il Ramadan è il mese più sacro dell’Islam e commemora il periodo in cui furono rivelati i primi versetti del Nobile Corano al Profeta Muhammad (pace su di lui). Il digiuno durante il Ramadan (Sawm) è uno dei Cinque Pilastri dell’Islam ed è osservato dai musulmani adulti in condizioni di salute idonee.',
            'Oltre all’astensione da cibo e bevande dall’alba (Fajr) al tramonto (Maghrib), il Ramadan è un invito a coltivare autodisciplina, gratitudine, empatia verso i bisognosi e vicinanza ad Allah attraverso preghiere aggiuntive, carità e gentilezza.'
        ],
        'practices': [
            {
                'icon': '🌅',
                'title_en': 'Suhoor & Daily Fasting (Sawm)',
                'title_it': 'Suhoor e Digiuno Quotidiano (Sawm)',
                'text_en': 'Muslims wake before dawn for a light pre-fast meal called Suhoor, then fast from food and water until sunset while guarding their speech, patience, and intentions.',
                'text_it': 'I musulmani si svegliano prima dell’alba per un pasto chiamato Suhoor, poi digiunano da cibo e acqua fino al tramonto coltivando pazienza, sincerità e buon comportamento.'
            },
            {
                'icon': '🍽️',
                'title_en': 'Iftar — Breaking the Fast',
                'title_it': 'Iftar — La Rottura del Digiuno',
                'text_en': 'At Maghrib (sunset), the fast is traditionally broken with dates and water followed by prayer and a shared meal with family, friends, or fellow students.',
                'text_it': 'Al Maghrib (tramonto), il digiuno si rompe tradizionalmente con datteri e acqua, seguiti dalla preghiera e da una cena condivisa con famiglia, amici o compagni di università.'
            },
            {
                'icon': '📖',
                'title_en': 'Quran & Taraweeh Prayers',
                'title_it': 'Corano e Preghiere del Taraweeh',
                'text_en': 'Ramadan is the month of the Quran. Many aim to read the entire Quran during the month and attend special nightly congregational prayers called Taraweeh.',
                'text_it': 'Il Ramadan è il mese del Corano. Molti si pongono l’obiettivo di leggere l’intero Corano durante il mese e partecipano alle speciali preghiere notturne in congregazione chiamate Taraweeh.'
            },
            {
                'icon': '✨',
                'title_en': 'Laylat al-Qadr (Night of Decree)',
                'title_it': 'Laylat al-Qadr (Notte del Destino)',
                'text_en': 'Sought in the odd nights of the last ten days, this blessed night is described in the Quran as "better than a thousand months" of worship.',
                'text_it': 'Cercata nelle notti dispari degli ultimi dieci giorni, questa notte benedetta è descritta nel Corano come "migliore di mille mesi" di adorazione.'
            },
            {
                'icon': '🤝',
                'title_en': 'Charity (Sadaqah & Zakat al-Fitr)',
                'title_it': 'Carità (Sadaqah e Zakat al-Fitr)',
                'text_en': 'Generosity increases throughout Ramadan, culminating in Zakat al-Fitr — a charitable contribution given before Eid prayer so everyone can celebrate.',
                'text_it': 'La generosità si intensifica per tutto il mese, culminando nella Zakat al-Fitr: un’elemosina obbligatoria versata prima della preghiera dell’Eid affinché tutti possano festeggiare.'
            }
        ],
        'quote_arabic': 'شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ',
        'quote_en': '“The month of Ramadan is that in which was revealed the Quran, a guidance for the people and clear proofs of guidance and criterion.”',
        'quote_it': '«Il mese di Ramadan è quello in cui è stato rivelato il Corano come guida per gli uomini e prova chiara di retta direzione e discernimento.»',
        'quote_ref': 'Surah Al-Baqarah (2:185)',
        'polimi_tips_en': [
            'Join ASM Polimi’s annual community Iftars (such as Ramadiamo) to break your fast together with students from across Politecnico.',
            'Use the daily Milan Prayer Times table on our homepage for accurate Fajr (start of fast) and Maghrib (Iftar) times.',
            'Take advantage of the Bovisa, Leonardo, and Unimi campus prayer rooms between lectures, and check our Milan Mosques map for nightly Taraweeh prayers.'
        ],
        'polimi_tips_it': [
            'Partecipa agli Iftar comunitari di ASM Polimi (come Ramadiamo) per rompere il digiuno insieme agli studenti di tutto il Politecnico.',
            'Consulta la tabella degli orari di preghiera di Milano nella nostra homepage per gli orari precisi di Fajr (inizio del digiuno) e Maghrib (Iftar).',
            'Approfitta delle sale di preghiera di Bovisa, Leonardo e Unimi tra una lezione e l’altra, e usa la mappa delle moschee di Milano per le preghiere del Taraweeh.'
        ]
    },
    {
        'id': 'eid-fitr',
        'slug': 'eid-fitr',
        'icon': '✨',
        'arabic': 'عيد الفطر',
        'theme_gradient': 'linear-gradient(135deg, #0d4a4a 0%, #0f6b63 55%, #15803d 100%)',
        'accent': '#10b981',
        'accent_bg': 'rgba(16, 185, 129, 0.14)',
        'accent_border': 'rgba(16, 185, 129, 0.35)',
        'hijri_default': '1 Shawwal 1448 AH',
        'greg_default': '~ March 2027',
        'duration_en': '1st day of Shawwal (10th month of the Hijri calendar)',
        'duration_it': '1° giorno di Shawwal (10° mese del calendario islamico)',
        'badge_en': 'Festival of Breaking the Fast',
        'badge_it': 'Festa della Fine del Digiuno',
        'title_en': 'Eid al-Fitr',
        'title_it': 'Eid al-Fitr',
        'meta_desc_en': 'Learn about Eid al-Fitr — the joyous Festival of Breaking the Fast marking the end of Ramadan, Zakat al-Fitr, morning Eid prayer, and celebrating in Milan.',
        'meta_desc_it': 'Scopri l’Eid al-Fitr: la gioiosa festa che segna la fine del Ramadan, la Zakat al-Fitr, la preghiera mattutina e come celebrarla a Milano.',
        'lead_en': 'The joyous celebration marking the completion of Ramadan — a day of gratitude, morning congregational prayer, charity, sweets, and togetherness.',
        'lead_it': 'La gioiosa ricorrenza che segna la fine del Ramadan: una giornata di gratitudine, preghiera comunitaria mattutina, carità, dolci e condivisione.',
        'overview_en': [
            'Eid al-Fitr — literally the "Festival of Breaking the Fast" — begins on the first day of Shawwal, immediately following the end of Ramadan. After a full month of fasting and spiritual devotion, Muslims gather to thank Allah for the strength to complete the fast.',
            'It is a day where fasting is forbidden and joy is encouraged: families and friends dress in their best attire, exchange greetings ("Eid Mubarak!"), share festive meals and sweets, and ensure the less fortunate are included through Zakat al-Fitr.'
        ],
        'overview_it': [
            'L’Eid al-Fitr — letteralmente la «Festa della Rottura del Digiuno» — inizia il primo giorno di Shawwal, subito dopo la conclusione del Ramadan. Dopo un intero mese di digiuno e dedizione spirituale, i musulmani si riuniscono per ringraziare Allah per la forza ricevuta.',
            'È una giornata in cui il digiuno è proibito e la gioia è incoraggiata: famiglie e amici indossano i loro abiti migliori, si scambiano gli auguri («Eid Mubarak!»), condividono pasti festivi e dolci, e si assicurano che anche i più bisognosi possano festeggiare grazie alla Zakat al-Fitr.'
        ],
        'practices': [
            {
                'icon': '🤲',
                'title_en': 'Zakat al-Fitr (Charity Before Prayer)',
                'title_it': 'Zakat al-Fitr (Carità Prima della Preghiera)',
                'text_en': 'A small charitable contribution given on behalf of every household member before the Eid prayer so that those in need can enjoy the festival without hardship.',
                'text_it': 'Un piccolo contributo caritatevole versato per ogni membro della famiglia prima della preghiera dell’Eid, affinché anche chi è in difficoltà possa vivere la festa con serenità.'
            },
            {
                'icon': '🕌',
                'title_en': 'Morning Eid Congregational Prayer',
                'title_it': 'Preghiera Comunitaria Mattutina dell’Eid',
                'text_en': 'Shortly after sunrise, the community gathers at mosques or large halls for the special two-rak‘ah Eid prayer followed by a celebratory sermon (Khutbah).',
                'text_it': 'Poco dopo l’alba, la comunità si riunisce nelle moschee o in ampi spazi per la speciale preghiera dell’Eid di due rak‘ah seguita dal sermone festivo (Khutbah).'
            },
            {
                'icon': '🌴',
                'title_en': 'Sunnah of the Morning',
                'title_it': 'Sunnah del Mattino',
                'text_en': 'It is Sunnah to take a shower (Ghusl), wear clean or new clothes, eat an odd number of dates before heading to prayer, and recite the joyous Takbirat.',
                'text_it': 'È Sunnah fare la doccia (Ghusl), indossare abiti puliti o nuovi, mangiare un numero dispari di datteri prima di recarsi alla preghiera e recitare i Takbirat.'
            },
            {
                'icon': '🎉',
                'title_en': 'Greetings, Sweets & Family Visits',
                'title_it': 'Auguri, Dolci e Incontri',
                'text_en': 'People greet one another with "Eid Mubarak" or "Taqabbal Allahu minna wa minkum" (May Allah accept from us and from you), share traditional desserts, and visit loved ones.',
                'text_it': 'Ci si saluta con «Eid Mubarak» o «Taqabbal Allahu minna wa minkum» (Che Allah accetti da noi e da voi), si condividono dolci tradizionali e si visitano amici e familiari.'
            }
        ],
        'quote_arabic': 'وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ',
        'quote_en': '“…that you may complete the period and glorify Allah for that to which He has guided you; and perhaps you will be grateful.”',
        'quote_it': '«…affinché completiate il numero dei giorni e proclamiate la grandezza di Allah per avervi guidato, e affinché possiate essere riconoscenti.»',
        'quote_ref': 'Surah Al-Baqarah (2:185)',
        'polimi_tips_en': [
            'Check ASM Polimi announcements and Instagram the evening before Eid for confirmed moon-sighting dates and Milan Eid prayer times.',
            'Explore our Milan Mosques map to find the closest mosque hosting Eid prayer — many Milan centers hold multiple morning shifts so students can attend.',
            'Even if you are studying away from family, join fellow students for breakfast or an ASM Eid gathering so nobody spends Eid alone!'
        ],
        'polimi_tips_it': [
            'Controlla gli annunci di ASM Polimi e il nostro Instagram la sera prima dell’Eid per la conferma della data e gli orari della preghiera a Milano.',
            'Esplora la nostra mappa delle moschee di Milano per trovare quella più vicina: molti centri organizzano più turni mattutini per facilitare gli studenti.',
            'Anche se studi lontano dalla famiglia, unisciti agli altri studenti per una colazione o un incontro di Eid: nessuno dovrebbe festeggiare da solo!'
        ]
    },
    {
        'id': 'arafah',
        'slug': 'arafah',
        'icon': '⛰️',
        'arabic': 'يوم عرفة',
        'theme_gradient': 'linear-gradient(135deg, #312e81 0%, #4338ca 52%, #b45309 100%)',
        'accent': '#f59e0b',
        'accent_bg': 'rgba(245, 158, 11, 0.14)',
        'accent_border': 'rgba(245, 158, 11, 0.35)',
        'hijri_default': '9 Dhu al-Hijjah 1448 AH',
        'greg_default': '~ May 2027',
        'duration_en': '9th day of Dhu al-Hijjah (the day before Eid al-Adha)',
        'duration_it': '9° giorno di Dhu al-Hijjah (il giorno prima dell’Eid al-Adha)',
        'badge_en': 'Pinnacle of Hajj',
        'badge_it': 'Culmine del Pellegrinaggio Hajj',
        'title_en': 'Day of Arafah',
        'title_it': 'Giorno di Arafah',
        'meta_desc_en': 'Learn about the Day of Arafah (9 Dhu al-Hijjah) — the pinnacle of Hajj, the immense reward of fasting for non-pilgrims, and the best supplications (Dua).',
        'meta_desc_it': 'Scopri il Giorno di Arafah (9 Dhu al-Hijjah): il culmine dell’Hajj, la grande ricompensa del digiuno per chi non è in pellegrinaggio e le migliori invocazioni (Dua).',
        'lead_en': 'The ninth day of Dhu al-Hijjah — the spiritual pinnacle of the Hajj pilgrimage and one of the most blessed days of the entire Islamic year for forgiveness and supplication.',
        'lead_it': 'Il nono giorno di Dhu al-Hijjah: il culmine spirituale del pellegrinaggio Hajj e uno dei giorni più benedetti dell’intero anno islamico per il perdono e le invocazioni.',
        'overview_en': [
            'The Day of Arafah falls on the 9th day of Dhu al-Hijjah, the twelfth month of the Islamic calendar, directly preceding Eid al-Adha. On this day, millions of pilgrims performing Hajj gather on the plain of Mount Arafat near Makkah, standing in humble supplication, remembrance, and repentance.',
            'It was also on the Day of Arafah that Prophet Muhammad (peace be upon him) delivered his Farewell Sermon and the verse marking the perfection of Islam (Quran 5:3) was revealed. For Muslims worldwide who are not on Hajj, it is a treasured day of voluntary fasting and heartfelt prayer.'
        ],
        'overview_it': [
            'Il Giorno di Arafah cade il 9° giorno di Dhu al-Hijjah, il dodicesimo mese del calendario islamico, esattamente il giorno prima dell’Eid al-Adha. In questa giornata milioni di pellegrini dell’Hajj si radunano nella piana del Monte Arafat, vicino alla Mecca, in umile supplica, ricordo di Allah e pentimento.',
            'Fu proprio nel Giorno di Arafah che il Profeta Muhammad (pace su di lui) pronunciò il Sermone dell’Addio e fu rivelato il versetto sul completamento della religione (Corano 5:3). Per i musulmani di tutto il mondo che non svolgono l’Hajj, è un giorno prezioso di digiuno volontario e preghiera sincera.'
        ],
        'practices': [
            {
                'icon': '🌙',
                'title_en': 'Fasting for Non-Pilgrims',
                'title_it': 'Digiuno per i Non Pellegrini',
                'text_en': 'Fasting on the Day of Arafah is strongly recommended for those not performing Hajj. The Prophet (pbuh) taught that it expiates the minor sins of the previous year and the coming year.',
                'text_it': 'Digiunare nel Giorno di Arafah è fortemente raccomandato per chi non compie l’Hajj. Il Profeta (pace su di lui) insegnò che espia i peccati minori dell’anno passato e di quello futuro.'
            },
            {
                'icon': '🤲',
                'title_en': 'Sincere Dua (Supplication)',
                'title_it': 'Dua Sincera (Invocazione)',
                'text_en': 'The Prophet (pbuh) said: "The best supplication is the supplication of the Day of Arafah." Prepare a personal list of duas for yourself, your family, your studies, and the Ummah.',
                'text_it': 'Il Profeta (pace su di lui) disse: «La migliore invocazione è l’invocazione del Giorno di Arafah». Prepara una lista personale di dua per te, la tua famiglia, gli studi e la comunità.'
            },
            {
                'icon': '📿',
                'title_en': 'Dhikr & Takbirat',
                'title_it': 'Dhikr e Takbirat',
                'text_en': 'Fill the day with remembrance of Allah — especially “La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ‘ala kulli shay’in qadir” and the Takbirat of Eid.',
                'text_it': 'Riempi la giornata con il ricordo di Allah, in particolare «La ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa huwa ‘ala kulli shay’in qadir» e i Takbirat dell’Eid.'
            },
            {
                'icon': '🌟',
                'title_en': 'The Best Ten Days of the Year',
                'title_it': 'I Dieci Giorni Migliori dell’Anno',
                'text_en': 'Arafah is the crown of the first ten days of Dhu al-Hijjah, during which good deeds — charity, Quran reading, kindness, and extra prayers — carry immense spiritual weight.',
                'text_it': 'Arafah è il culmine dei primi dieci giorni di Dhu al-Hijjah, durante i quali le buone azioni — carità, lettura del Corano, gentilezza e preghiere — hanno un valore spirituale immenso.'
            }
        ],
        'quote_arabic': 'صِيَامُ يَوْمِ عَرَفَةَ أَحْتَسِبُ عَلَى اللَّهِ أَنْ يُكَفِّرَ السَّنَةَ الَّتِي قَبْلَهُ وَالسَّنَةَ الَّتِي بَعْدَهُ',
        'quote_en': '“Fasting the Day of Arafah, I hope from Allah that it will expiate for the year before it and the year after it.”',
        'quote_it': '«Per il digiuno del Giorno di Arafah, spero da Allah che esso espii i peccati dell’anno precedente e di quello successivo.»',
        'quote_ref': 'Sahih Muslim (1162)',
        'polimi_tips_en': [
            'Mark the date on your academic calendar early — Arafah often falls near exam season, and planning a light study schedule helps you dedicate quiet time to Dua before Maghrib.',
            'Invite Muslim friends on campus to break the Arafah fast together at sunset — it’s a wonderful way to welcome Eid al-Adha the next morning.',
            'Use our homepage Prayer Times widget to check exact Fajr and Maghrib times in Milan.'
        ],
        'polimi_tips_it': [
            'Segna la data sul calendario universitario in anticipo: Arafah cade spesso vicino alla sessione d’esami e organizzare una giornata più leggera aiuta a dedicare tempo tranquillo alla Dua prima del Maghrib.',
            'Invita gli amici musulmani del campus a rompere insieme il digiuno di Arafah al tramonto: è un modo bellissimo per accogliere l’Eid al-Adha la mattina seguente.',
            'Usa il widget degli orari di preghiera nella nostra homepage per verificare gli orari esatti di Fajr e Maghrib a Milano.'
        ]
    },
    {
        'id': 'eid-adha',
        'slug': 'eid-adha',
        'icon': '🕋',
        'arabic': 'عيد الأضحى',
        'theme_gradient': 'linear-gradient(135deg, #124a61 0%, #0f3b4d 55%, #92400e 100%)',
        'accent': '#f59e0b',
        'accent_bg': 'rgba(245, 158, 11, 0.14)',
        'accent_border': 'rgba(245, 158, 11, 0.35)',
        'hijri_default': '10 Dhu al-Hijjah 1448 AH',
        'greg_default': '~ May 2027',
        'duration_en': '10th–13th of Dhu al-Hijjah (Eid + Days of Tashreeq)',
        'duration_it': '10–13 Dhu al-Hijjah (Eid + Giorni di Tashreeq)',
        'badge_en': 'Feast of the Sacrifice',
        'badge_it': 'Festa del Sacrificio',
        'title_en': 'Eid al-Adha',
        'title_it': 'Eid al-Adha',
        'meta_desc_en': 'Learn about Eid al-Adha — the Feast of the Sacrifice honoring Prophet Ibrahim (AS), Qurbani charity, morning Eid prayer, and celebrating with ASM Polimi.',
        'meta_desc_it': 'Scopri l’Eid al-Adha: la Festa del Sacrificio che ricorda il Profeta Ibrahim (AS), la carità del Qurbani, la preghiera mattutina e come celebrarla a Milano.',
        'lead_en': 'The Feast of the Sacrifice — honoring Prophet Ibrahim’s (AS) unwavering devotion to Allah through morning Eid prayer, charitable sharing (Qurbani), and community joy.',
        'lead_it': 'La Festa del Sacrificio: celebra la profonda devozione del Profeta Ibrahim (AS) verso Allah attraverso la preghiera mattutina dell’Eid, la condivisione caritatevole (Qurbani) e la gioia comunitaria.',
        'overview_en': [
            'Eid al-Adha, known as the "Feast of the Sacrifice" or the "Greater Eid," begins on the 10th day of Dhu al-Hijjah, marking the culmination of the annual Hajj pilgrimage. It commemorates the profound faith and obedience of Prophet Ibrahim (Abraham, peace be upon him) and his son Ismail (peace be upon him).',
            'When Ibrahim was tested by Allah and showed complete willingness to submit to His command, Allah mercifully replaced the sacrifice with a ram. Today, Eid al-Adha reminds Muslims of the spirit of selfless devotion, gratitude, and caring for neighbors and those in need.'
        ],
        'overview_it': [
            'L’Eid al-Adha, conosciuta come la «Festa del Sacrificio» o «Grande Festa», inizia il 10° giorno di Dhu al-Hijjah e segna il culmine del pellegrinaggio annuale dell’Hajj. Commemora la profonda fede e obbedienza del Profeta Ibrahim (Abramo, pace su di lui) e di suo figlio Ismail (pace su di lui).',
            'Quando Ibrahim fu messo alla prova da Allah e dimostrò totale sottomissione al Suo comando, Allah nella Sua misericordia sostituì il sacrificio con un ariete. Oggi l’Eid al-Adha ricorda ai musulmani lo spirito di devozione disinteressata, gratitudine e attenzione verso il prossimo e i bisognosi.'
        ],
        'practices': [
            {
                'icon': '🕌',
                'title_en': 'Morning Eid Prayer & Takbirat',
                'title_it': 'Preghiera dell’Eid e Takbirat',
                'text_en': 'Muslims gather early in the morning for the congregational Eid prayer, reciting Takbirat aloud. Unlike Eid al-Fitr, it is Sunnah to delay eating until after returning from the Eid prayer.',
                'text_it': 'I musulmani si riuniscono al mattino presto per la preghiera comunitaria recitando i Takbirat. A differenza dell’Eid al-Fitr, è Sunnah fare colazione dopo il rientro dalla preghiera.'
            },
            {
                'icon': '❤️',
                'title_en': 'Qurbani / Udhiyah (Charitable Sharing)',
                'title_it': 'Qurbani / Udhiyah (Condivisione Caritatevole)',
                'text_en': 'Those who are financially able perform Qurbani (or arrange it through trusted humanitarian charities). Traditionally, the meat is shared in three parts: one for the needy, one for relatives/friends, and one for the household.',
                'text_it': 'Chi ne ha la possibilità economica compie il Qurbani (o lo affida a enti umanitari affidabili). Tradizionalmente la carne viene divisa in tre parti: una per i bisognosi, una per parenti e amici e una per la famiglia.'
            },
            {
                'icon': '🍲',
                'title_en': 'Community Feasts & Hospitality',
                'title_it': 'Pranzi Comunitari e Ospitalità',
                'text_en': 'Families, students, and neighbors gather over warm meals, exchange gifts, and celebrate together across the festive days of Tashreeq (11th–13th of Dhu al-Hijjah).',
                'text_it': 'Famiglie, studenti e vicini si riuniscono per pasti condivisi, si scambiano doni e festeggiano insieme durante i giorni festivi di Tashreeq (11–13 Dhu al-Hijjah).'
            },
            {
                'icon': '🤲',
                'title_en': 'Sincerity & Piety (Taqwa)',
                'title_it': 'Sincerità e Devozione (Taqwa)',
                'text_en': 'The Quran reminds us that the essence of sacrifice is not the ritual alone, but the sincerity, humility, and God-consciousness (Taqwa) in our hearts.',
                'text_it': 'Il Corano ci ricorda che l’essenza del sacrificio non è solo l’atto esteriore, ma la sincerità, l’umiltà e la consapevolezza di Allah (Taqwa) nei nostri cuori.'
            }
        ],
        'quote_arabic': 'لَن يَنَالَ اللَّهَ لُحُومُهَا وَلَا دِمَاؤُهَا وَلَٰكِن يَنَالُهُ التَّقْوَىٰ مِنكُمْ',
        'quote_en': '“Their meat will not reach Allah, nor will their blood, but what reaches Him is piety (Taqwa) from you.”',
        'quote_it': '«Né le loro carni né il loro sangue giungono ad Allah, ma a Lui giunge la vostra devozione (Taqwa).»',
        'quote_ref': 'Surah Al-Hajj (22:37)',
        'polimi_tips_en': [
            'Check our Milan Mosques map on the Jumu’ah page to find the nearest mosque or Islamic center hosting Eid al-Adha morning prayers.',
            'Students wishing to give Qurbani abroad can coordinate through reputable international charities before the Eid prayer.',
            'Watch the ASM Polimi Events page for student Eid lunches, picnics, and community celebrations in Milan.'
        ],
        'polimi_tips_it': [
            'Consulta la mappa delle moschee di Milano nella pagina Jumu’ah per trovare la moschea o il centro islamico più vicino per la preghiera dell’Eid al-Adha.',
            'Gli studenti che desiderano donare il Qurbani all’estero possono rivolgersi ad associazioni umanitarie affidabili prima della preghiera dell’Eid.',
            'Segui la pagina Eventi di ASM Polimi per pranzi studenteschi, picnic e celebrazioni comunitarie a Milano.'
        ]
    }
]
