import { AuditItem, FutureSuggestion, PreviewPost, ThemeConfig } from '../types/template';

export const USER_ASSETS = {
  logoUrl:
    'https://blogger.googleusercontent.com/img/a/AVvXsEhYahCbz0KY1kc3nAbViI8kw7zn1cXUQOo3_6v2SmDHmqvhnHpzHFURpprFHmByE47BGS6mCSNkV1Qhh2itaIaOGgZEdOTYMYYwTRPC0fte0PQBE3Spk7V_-BceWd5Zi0u_Yx_qZQnBkr1bQwVWkqoND-rKCwYNmq_gVtHTEo-bzH1I7mDTr-9BGvInmyI=s150',
  heroUrl:
    'https://blogger.googleusercontent.com/img/a/AVvXsEgaH1LjODric07AhnCdPt715nh9q2iokV9XHLq0e8EpvLziOCO3ccoKK_NzD9wHbXYOj3amL47nJQGIZEG8UxMVVIPdcqQSAtosSHDRh3aMoGwzgSHx6Oj3-wRTYPYQjUms3zzhi-Dgc4nlsrw0I0DL_HfDPNCVwpY3V3Mb0qcBJO-8S-mQkV0JQvr5QXY=s1080',
  sarkariIcon:
    'https://play-lh.googleusercontent.com/U2oVKQVMT5KxL3ZlSiZPAQMUYEKDXUsILrE-lZ_VOxocM1N7UwvKobkiC5vzJjOUQg=s512',
  ecardIcon: 'https://www.easycardmaker.com/assets/images/all-smart-cards.png',
  moodApkIcon:
    'https://w7.pngwing.com/pngs/596/75/png-transparent-download-now-download-icon-download-button-download-logo-flat-icon-flat-logo-flat-image-button-flat-round.png',
  storeIcon: 'https://cdn-icons-png.freepik.com/512/4654/4654643.png',
  videoIcon:
    'https://raxadesign.com/wp-content/uploads/2023/04/Dedicated-Video-Editing-Support-Services.png',
  passbookIcon: 'https://cdn-icons-png.freepik.com/512/18371/18371264.png',
  movieBanner:
    'https://fossbytes.com/wp-content/uploads/2019/10/free-movies-no-sign-up.jpg',
  cafeBanner:
    'https://us.123rf.com/450wm/aldonat/aldonat2411/aldonat241100009/237995603-internet-cafe-flat-minimalist-logo-design.jpg?ver=6',
};

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  blogName: 'Shekhar Hacker',
  blogTagline: 'All Project Kashyap — Online E-Store & Digital Hub',
  blogUrl: 'https://allprojcetkashyap.blogspot.com/',
  heroTitle: 'Shekhar Hacker - Online E-Store & Digital Hub',
  heroCaption:
    'एक ऑनलाइन स्टोर और डिजिटल हब — जहां आपको लेटेस्ट सरकारी नौकरी, एडमिट कार्ड, साइबर कैफे टूल्स, e-Card Cutter और फ्री रिसोर्सेज एक ही जगह पर मिलते हैं।',
  headerBgColor: '#e0f4ff',
  accentColor: '#0ea5e9',
  menuBgColor: '#070b14',
  footerBgColor: '#070b14',
  whatsappNumber: '916398819086',
  telegramHandle: 'shekharhacker',
  adsensePubId: 'ca-pub-7546812989182455',
  darkModeDefault: false,
  heroStyle: 'aqua-crystal',
  mascotEnabled: true,
  mascotFps: 20,
  features: {
    readingProgressBar: true,
    autoTableOfContents: true,
    smartRoyalLoader: true,
    whatsappTelegramBar: true,
    sarkariBreakingTicker: false,
    copyCodeShortcodes: true,
    clsSafeAdSlots: true,
    seoSchemaBooster: true,
  },
};

export const CATEGORY_STRIP_ITEMS = [
  {
    id: 'cat-job',
    title: 'Sarkari Job Notification',
    label: 'Sarkari Job',
    image: USER_ASSETS.sarkariIcon,
    count: 14,
  },
  {
    id: 'cat-ecard',
    title: 'e Card Cutter Software',
    label: 'Cyber Cafe Tools',
    image: USER_ASSETS.ecardIcon,
    count: 8,
  },
  {
    id: 'cat-apk',
    title: 'Mod & Utility Apps',
    label: 'Utility APK',
    image: USER_ASSETS.moodApkIcon,
    count: 11,
  },
  {
    id: 'cat-store',
    title: 'Online Store',
    label: 'Online Store',
    image: USER_ASSETS.storeIcon,
    count: 9,
  },
  {
    id: 'cat-video',
    title: 'Video Editor',
    label: 'CapCut Template',
    image: USER_ASSETS.videoIcon,
    count: 7,
  },
  {
    id: 'cat-passbook',
    title: 'Passbook Print',
    label: 'Cyber Cafe Tools',
    image: USER_ASSETS.passbookIcon,
    count: 5,
  },
];

export const HIGHLIGHTED_TINT_CARDS = [
  {
    id: 'tint-1',
    title: 'Digital Media & Templates',
    subtitle: 'Video Presets, Reels & Free Resources',
    label: 'CapCut Template',
    image: USER_ASSETS.movieBanner,
    tag: 'Media Hub',
  },
  {
    id: 'tint-2',
    title: 'Cyber Cafe Tools',
    subtitle: 'Aadhar, PAN, Passport & Smart Card Print',
    label: 'Cyber Cafe Tools',
    image: USER_ASSETS.cafeBanner,
    tag: 'Pro Tools',
  },
  {
    id: 'tint-3',
    title: 'सरकारी नौकरी',
    subtitle: 'सरकारी नौकरी फॉर्म ऑनलाइन — डायरेक्ट लिंक यहां',
    label: 'Sarkari Job',
    image: USER_ASSETS.sarkariIcon,
    tag: 'Live Updates',
  },
];

export const PREVIEW_POSTS: PreviewPost[] = [
  {
    id: 'post-ecard',
    title: 'e-Card Cutter Software All Type ID Card — Photoshop Action & 1-Click Print',
    excerpt:
      'आयुष्मान कार्ड, आधार कार्ड, ई-श्रम, वोटर ID और PAN कार्ड को 1 क्लिक में A4 शीट पर क्रॉप व प्रिंट करने का पूरा साइबर कैफे सॉल्यूशन।',
    category: 'Cyber Cafe Tools',
    date: 'March 28, 2026',
    readMinutes: 4,
    commentsCount: 12,
    author: 'Shekhar Kashyap',
    thumbnail: USER_ASSETS.ecardIcon,
    badge: 'Cyber Cafe Best',
    sections: [
      {
        id: 'overview',
        heading: '1. e-Card Cutter Software क्या है और क्यों जरूरी है?',
        paragraphs: [
          'अगर आप Cyber Cafe या CSC Center चलाते हैं, तो हर दिन Aadhar, Ayushman Bharat, ABHA, E-Shram और Voter ID कार्ड प्रिंट करने में काफी समय लगता है। यह 1-Click Action और Web Cutter टूल किसी भी PDF को ऑटो-क्रॉप करके 300 DPI पर तैयार कर देता है।',
        ],
        keyPoints: [
          '1 क्लिक में 5 Cards एक साथ A4 PVC शीट पर सेट',
          'Photoshop CC से लेकर 7.0 तक सभी वर्जन में सपोर्ट',
          'ऑटो बॉर्डर और क्रिस्टल-क्लियर टेक्स्ट शार्पनिंग',
        ],
      },
      {
        id: 'shortcut-config',
        heading: '2. Photoshop Action शॉर्टकट व प्रिंट सेटअप',
        paragraphs: [
          'नीचे दिए गए स्निपेट या एक्शन पैरामीटर को अपने Cyber Cafe प्रिंट प्रीसेट में इस्तेमाल करें ताकि कार्ड साइज बिल्कुल 85.6mm x 54mm (CR80 स्टैंडर्ड) रहे:',
        ],
        codeSnippet: {
          label: 'CR80 Card Print Preset (CSS / Dimensions)',
          code: `.id-card-cr80 {\n  width: 85.6mm;\n  height: 53.98mm;\n  border-radius: 3.18mm;\n  padding: 2mm;\n  print-color-adjust: exact;\n}`,
        },
      },
      {
        id: 'download-steps',
        heading: '3. सेफ डाउनलोड और इस्तेमाल करने का तरीका',
        paragraphs: [
          'हमने पुराने टेम्पलेट के टूटे हुए कॉपी-बॉक्स को हटाकर आधुनिक 1-Click Clipboard और सुरक्षित डाउनलोड बटन जोड़ा है। अब आपके विज़िटर्स को किसी रीडायरेक्ट या फेक पॉपअप का सामना नहीं करना पड़ेगा।',
        ],
      },
    ],
  },
  {
    id: 'post-sarkari-job',
    title: 'UP Police & SSC Multi-Tasking Recruitment 2026 — Apply Online & Admit Card',
    excerpt:
      'सरकारी नौकरी की ताज़ा अपडेट: पात्रता, आयु सीमा, आवेदन शुल्क और ऑफिशियल नोटिफिकेशन PDF डायरेक्ट लिंक एक जगह।',
    category: 'Sarkari Job',
    date: 'March 25, 2026',
    readMinutes: 3,
    commentsCount: 8,
    author: 'Shekhar Kashyap',
    thumbnail: USER_ASSETS.sarkariIcon,
    badge: 'New Vacancy',
    sections: [
      {
        id: 'job-highlights',
        heading: '1. महत्वपूर्ण तिथियां और आवेदन शुल्क',
        paragraphs: [
          'आवेदन प्रक्रिया शुरू हो चुकी है। अंतिम तिथि से पहले अपना फॉर्म ऑनलाइन सबमिट करें और प्रिंटआउट सुरक्षित रखें।',
        ],
        keyPoints: [
          'General / OBC / EWS शुल्क: ₹400',
          'SC / ST / महिला अभ्यर्थी: ₹100 (ऑनलाइन UPI / डेबिट कार्ड)',
          'न्यूनतम आयु: 18 वर्ष | अधिकतम आयु: 28 वर्ष (नियमानुसार छूट)',
        ],
      },
      {
        id: 'how-to-apply',
        heading: '2. ऑनलाइन आवेदन कैसे करें (Step-by-Step)',
        paragraphs: [
          'नवीनतम फोटोग्राफ (सफेद बैकग्राउंड), हस्ताक्षर और 10वीं/12वीं की मार्कशीट स्कैन करके तैयार रखें। फॉर्म सबमिट करने से पहले सभी विवरण दोबारा जांचें।',
        ],
      },
    ],
  },
  {
    id: 'post-ippb',
    title: 'India Post Payments Bank (IPPB) Passbook Print Format — Free Tool',
    excerpt:
      'IPPB और Airtel Payments Bank के कस्टमर्स के लिए रेडी-टू-प्रिंट पासबुक फ्रंट पेज और ट्रांजेक्शन स्लिप फॉर्मेट।',
    category: 'Cyber Cafe Tools',
    date: 'March 21, 2026',
    readMinutes: 3,
    commentsCount: 5,
    author: 'Shekhar Kashyap',
    thumbnail: USER_ASSETS.passbookIcon,
    sections: [
      {
        id: 'ippb-format',
        heading: '1. IPPB Passbook Print क्यों खास है?',
        paragraphs: [
          'गांव और कस्बों में कई ग्राहकों को बैंक पासबुक की जरूरत होती है। इस टेम्पलेट की मदद से आप अकाउंट नंबर, IFSC, CIF और QR कोड साफ-सुथरे लेआउट में प्रिंट कर सकते हैं।',
        ],
      },
      {
        id: 'printer-tip',
        heading: '2. बेस्ट पेपर और प्रिंटर सेटिंग',
        paragraphs: [
          '180 GSM मैट फोटो पेपर या प्री-प्रिंटेड पासबुक बुकलेट पर High Quality मोड में प्रिंट करें।',
        ],
      },
    ],
  },
  {
    id: 'post-capcut',
    title: 'Trending CapCut & Video Editor Reels Presets — 4K Smooth Slow-Mo Pack',
    excerpt:
      'इंस्टाग्राम रील्स और यूट्यूब शॉर्ट्स के लिए हाई-क्वालिटी कलर ग्रेडिंग LUTs और स्मूथ ट्रांज़िशन टेम्पलेट्स।',
    category: 'CapCut Template',
    date: 'March 18, 2026',
    readMinutes: 2,
    commentsCount: 6,
    author: 'Shekhar Kashyap',
    thumbnail: USER_ASSETS.videoIcon,
    sections: [
      {
        id: 'preset-pack',
        heading: '1. 4K Export और Velocity Beat Sync',
        paragraphs: [
          'इन टेम्पलेट्स को खास तौर पर 60FPS रील एडिटिंग के लिए ट्यून किया गया है ताकि बिना क्वालिटी लॉस के प्रोफेशनल आउटपुट मिले।',
        ],
      },
    ],
  },
  {
    id: 'post-store',
    title: 'Shekhar Digital Store — Electronics, Biometric Mantra RD & CSC Accessories',
    excerpt:
      'Mantra MFS110 L1 फिंगरप्रिंट स्कैनर, PVC कार्ड ट्रे, लैमिनेशन पाउच और बेस्ट बजट ऑफर्स की पूरी लिस्ट।',
    category: 'Online Store',
    date: 'March 14, 2026',
    readMinutes: 3,
    commentsCount: 4,
    author: 'Shekhar Kashyap',
    thumbnail: USER_ASSETS.storeIcon,
    sections: [
      {
        id: 'store-items',
        heading: '1. वेरिफाइड साइबर कैफे हार्डवेयर डील्स',
        paragraphs: [
          'CSC और AEPS ट्रांजेक्शन के लिए केवल L1 सर्टिफाइड बायोमेट्रिक डिवाइस ही खरीदें।',
        ],
      },
    ],
  },
  {
    id: 'post-utility',
    title: 'Top 5 Cyber Cafe PDF Splitter, Photo Resizer & Background Remover Tools',
    excerpt:
      'सरकारी फॉर्म अपलोड करने के लिए 20KB-50KB में फोटो और सिग्नेचर रीसाइज करने वाले सबसे तेज ऑफलाइन/ऑनलाइन टूल्स।',
    category: 'Utility APK',
    date: 'March 10, 2026',
    readMinutes: 4,
    commentsCount: 9,
    author: 'Shekhar Kashyap',
    thumbnail: USER_ASSETS.moodApkIcon,
    sections: [
      {
        id: 'resizer-guide',
        heading: '1. 20KB से 50KB के बीच सही साइज कैसे बनाएं?',
        paragraphs: [
          'SSC, UPSC और UPPSC पोर्टल के लिए अलग-अलग DPI की जरूरत होती है। सही कम्प्रेशन रेशियो से फोटो धुंधली नहीं होती।',
        ],
      },
    ],
  },
];

export const TEMPLATE_STATS = {
  originalSizeKb: 731,
  originalLines: 10390,
  originalTotalWidgets: 232,
  originalHiddenWidgets: 210,
  renovatedSizeKb: 58,
  renovatedActiveWidgets: 17,
  bugsFixedCount: 16,
};

export const AUDIT_ITEMS: AuditItem[] = [
  {
    id: 'audit-malware',
    severity: 'critical',
    status: 'fixed',
    titleEn: 'Obfuscated Copyright-Lock & Forced Redirect Script Removed',
    titleHi: 'खतरनाक Obfuscated Redirect स्क्रिप्ट (Piki Lock) हटाई गई',
    location: 'Footer JavaScript (_0x255d / _0x31c4)',
    summaryHi:
      'आपके पुराने टेम्पलेट के अंत में लगभग 58 KB का एन्क्रिप्टेड/ओबफस्केटेड JavaScript था, जो हर 2.8 सेकंड में `#pikitemplates` लिंक को चेक करता था और छूने/छुपाने पर पेज को रीडायरेक्ट कर देता था। साथ ही आपने फुटर में `opacity:0; font-size:1px` से इसे छुपाया था जो Google AdSense और SEO के लिए Red Flag है। हमने इसे पूरी तरह हटाकर Clean Vanilla JS लगा दिया है।',
    beforeCode: `function _0x255d(_0x3e6a8d,_0x3a645a)...
setInterval(function(){ $("#pikitemplates:visible").length || (window.location.href=...) }, 2800);`,
    afterCode: `// Clean Vanilla JS — zero obfuscated code, zero forced redirects
document.querySelectorAll('.piki-menu-toggle').forEach(...);`,
  },
  {
    id: 'audit-hidden-widgets',
    severity: 'critical',
    status: 'fixed',
    titleEn: '210 Dead & Leaked Hidden Widgets Stripped (731 KB → ~58 KB)',
    titleHi: '210 बेकार छिपे हुए (visible="false") और लीक हुए विजेट्स हटाए गए',
    location: 'Sections & Hidden Widgets (Image14–Image129, HTML1–HTML32)',
    summaryHi:
      'आपकी XML फाइल में कुल 232 विजेट्स में से 210 विजेट्स बंद (`visible="false"`) पड़े थे — जिनमें पुराने SoraTemplates, ULA Themes Leaked और MegaTools के डेमो लिंक व टूटी AdSense स्क्रिप्ट्स थीं। इससे XML साइज 731 KB हो गया था और Blogger Theme Editor स्लो हो रहा था। अब केवल आपके 17 असली, साफ विजेट्स रखे गए हैं।',
    beforeCode: `<b:widget id='HTML17' visible='false'> <!-- "Premium Leaked By ULA THEMES" + broken </body></html> -->`,
    afterCode: `<!-- Removed 210 dead widgets; retained 17 clean active Shekhar Hacker widgets -->`,
  },
  {
    id: 'audit-html23',
    severity: 'critical',
    status: 'fixed',
    titleEn: 'Broken Sidebar Newsletter Form (HTML23 Nested <!doctype> Crash)',
    titleHi: 'साइडबार ईमेल सब्सक्रिप्शन फॉर्म (HTML23) की बड़ी गलती ठीक की गई',
    location: 'Footer / Sidebar Subscribe Includable (sibForm)',
    summaryHi:
      '`sibForm` में `<form expr:action="data:content">` सिर्फ एक URL की उम्मीद करता है, लेकिन आपके कोड के `HTML23` में पूरा दूसरा `<!doctype html>` पेज भरा हुआ था! इस वजह से सब्सक्रिप्शन फॉर्म बिल्कुल काम नहीं कर रहा था और HTML वैलिडेशन टूट रहा था। अब इसे क्लीन और काम करने वाले फ़ॉर्म में बदल दिया गया है।',
    beforeCode: `<form expr:action='data:content'> <!-- data:content contained a full <!doctype html> document! -->`,
    afterCode: `<form action='https://follow.it/shekharhacker' method='post' target='_blank'>`,
  },
  {
    id: 'audit-months',
    severity: 'bug',
    status: 'fixed',
    titleEn: 'monthsName Array Typo ("May" Repeated Twice Instead of "March")',
    titleHi: 'तारीख दिखाने वाले JS में "March" की जगह दो बार "May" लिखा था',
    location: 'Theme JS (monthsName array)',
    summaryHi:
      'पोस्ट की तारीख और आर्काइव पार्स करने वाले जावास्क्रिप्ट ऐरे में 3rd महीने "March" की जगह गलती से "May" लिखा हुआ था (`"January", "February", "May", "April", "May"`), जिससे मार्च की पोस्ट की तारीख गलत दिखती थी। इसे ठीक कर दिया गया है।',
    beforeCode: `var monthsName = ["January", "February", "May", "April", "May", "June", ...];`,
    afterCode: `const MONTHS = ["January", "February", "March", "April", "May", "June", ...];`,
  },
  {
    id: 'audit-darkmode',
    severity: 'bug',
    status: 'fixed',
    titleEn: 'Incomplete Dark Mode CSS Variables & Dual Toggle Selector Conflict',
    titleHi: 'Dark Mode में कार्ड, कमेंट्स और इनपुट्स का रंग ठीक से नहीं बदलता था',
    location: 'Bottom <style> vs <b:skin> CSS Variables',
    summaryHi:
      'आपके डार्क मोड में केवल 6 CSS वेरिएबल ओवरराइड किए गए थे, जबकि `--paint-cards`, `--black-text`, `--post-snip-data`, `--comment-content`, और `--box-posts-share` लाइट मोड में ही अटक जाते थे (जिससे डार्क मोड में काला टेक्स्ट दिखना बंद हो जाता था)। साथ ही `body` पर `.dark` और `.dark-mode` दोनों का कन्फ्यूजन था। अब पूरा Dark Mode पैलेट 100% सिंक है।',
    beforeCode: `.dark { --body-color-main: #15202b !important; /* 14 other card/text variables missing! */ }`,
    afterCode: `#mainContent.dark { --body-color-main:#0f172a; --bg-cards:#1e293b; --paint-cards:#1e293b; --black-text:#f1f5f9; ... }`,
  },
  {
    id: 'audit-css-syntax',
    severity: 'bug',
    status: 'fixed',
    titleEn: 'CSS Typos (magin:auto, ! important, Double Semicolons, Unclosed @media)',
    titleHi: 'CSS में कई टाइपिंग और सिंटैक्स एरर (magin, ! important, अधूरे @media)',
    location: '<b:skin> & Layout Skin & Inline Ad Boxes',
    summaryHi:
      'कोड में `magin:auto`, `.fa{color:#FFF! important}` (स्पेस की गलती), `body#layout .add_widget a{...!important;!important;}`, `font-size:auto`, बिना बंद किए `@media` ब्रेसेस और `.rtl .bottom-widget .widget-title hr` (`h3` की जगह `hr`) जैसी गलतियां थीं। सभी CSS नियम वैलिडेट करके ठीक कर दिए गए हैं।',
    beforeCode: `style='display:block;magin:auto;'
.xXvi-mainmenu .fa{color:#FFF! important}
.rtl .bottom-widget .widget-title hr`,
    afterCode: `style='display:block;margin:auto;'
.xXvi-mainmenu .fa{color:#ffffff!important}
.rtl .bottom-widget .widget-title h3`,
  },
  {
    id: 'audit-fonts',
    severity: 'bug',
    status: 'fixed',
    titleEn: 'Missing RemixIcon CSS & Clashing Font Awesome 5.13/5.15 Imports',
    titleHi: 'Font Awesome वर्जन टकराव और RemixIcon गायब होने की समस्या ठीक की गई',
    location: '<head> & <b:skin> @font-face',
    summaryHi:
      '`<head>` में केवल `fontawesome.min.css` लोड हो रहा था (`solid`/`brands` गायब), `<b:skin>` में 5.15.1 `@font-face` दो-दो `font-display` के साथ था, और कुछ विजेट्स `ri-*` (RemixIcon) इस्तेमाल कर रहे थे जबकि RemixIcon लोड ही नहीं था! अब सिंगल क्लीन Font Awesome 6.5.2 All CSS + Playfair Display + Plus Jakarta Sans लोड होता है।',
    beforeCode: `<link href='.../font-awesome/5.15.2/css/fontawesome.min.css' rel='stylesheet'/>
<!-- Missing solid/brands + missing RemixIcon + double font-display -->`,
    afterCode: `<link href='https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css' rel='stylesheet'/>
<link href='https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap' rel='stylesheet'/>`,
  },
  {
    id: 'audit-readtime',
    severity: 'bug',
    status: 'fixed',
    titleEn: '0 Minute Read Bug, Header h1 Section Typo & Duplicate id="showlink"',
    titleHi: '0 Minute Read बग, हेडर H1 कंडीशन और डुप्लीकेट ID ठीक की गई',
    location: 'Blog1 Includables & Image21 Header',
    summaryHi:
      'छोटी पोस्ट (<100 शब्द) पर `Math.round(counted)` हमेशा `0 minute read` दिखाता था और स्टैटिक पेज पर crash करता था। साथ ही `Image21` में `sectionId == "header-room"` चेक हो रहा था जबकि सेक्शन का नाम `header-room1` है! दोनों को ठीक कर दिया गया है।',
    beforeCode: `maincount=Math.round(counted); // outputs "0 minute read"
<b:if cond='data:widget.sectionId == "header-room"'>`,
    afterCode: `var mins = Math.max(1, Math.ceil(words.trim().split(/\\s+/).length / 200));
<b:if cond='data:widget.sectionId == "header-room1"'>`,
  },
  {
    id: 'audit-seo',
    severity: 'seo',
    status: 'fixed',
    titleEn: 'Duplicate og:title Tags, Broken Schema & Maximum-Scale Accessibility Fix',
    titleHi: 'SEO मेटा टैग्स, JSON-LD Schema और Mobile Zoom Accessibility सुधारी गई',
    location: '<head> meta tags & Blog1 Schema Markup',
    summaryHi:
      '1) `viewport` में `maximum-scale=1` था जो Lighthouse में Accessibility स्कोर गिराता है। 2) एक साथ 3 `<meta property="og:title">` बन रहे थे। 3) `og:locale` में `id_ID` (इंडोनेशियन) पड़ा था जबकि ब्लॉग `hi_IN / en_IN` है। 4) `NewsArticle` JSON-LD में Blogger का डिफ़ॉल्ट Google logo लगा था और बिना लेबल वाली पोस्ट पर `BreadcrumbList` क्रैश होता था। अब सब परफेक्ट SEO-ready है।',
    beforeCode: `<meta content='width=device-width,initial-scale=1,maximum-scale=1' name='viewport'/>
<meta content='id_ID' property='og:locale'/>`,
    afterCode: `<meta content='width=device-width, initial-scale=1.0' name='viewport'/>
<meta content='hi_IN' property='og:locale'/>
<meta content='en_IN' property='og:locale:alternate'/>`,
  },
  {
    id: 'audit-loader-lcp',
    severity: 'seo',
    status: 'fixed',
    titleEn: 'Blocking Royal Preloader & 74px Lazy-Blur Placeholder Replaced',
    titleHi: 'पेज को स्लो करने वाला Royal Loader और 74px ब्लर थंबनेल ठीक किया गया',
    location: '#kashyap-loader & Post Thumbnails',
    summaryHi:
      'पुराना `#kashyap-loader` हर पेज विज़िट पर स्क्रीन को 2–3 सेकंड तक ब्लॉक रखता था और Google PageSpeed में LCP/FCP को खराब करता था। अब इसमें `sessionStorage` (प्रति सेशन केवल 1 बार दिखेगा), **Skip Loader** बटन और स्मूथ 400ms फेड है — और Layout Mode में यह बिल्कुल नहीं दिखेगा। साथ ही 74x74 थंबनेल की जगह `resizeImage(..., 640, "16:9")` + नेटिव `loading="lazy"` लगाया गया है।',
    beforeCode: `resizeImage(data:post.featuredImage, 74, "1:1") // waits for jQuery lazyimg()
// Loader blocks every single page load for 2-3s`,
    afterCode: `resizeImage(data:post.featuredImage, 640, "16:9") with loading='lazy'
// Smart sessionStorage Royal Loader + Skip button + fast fade`,
  },
  {
    id: 'audit-links',
    severity: 'seo',
    status: 'fixed',
    titleEn: 'Dead Links, Missing https://, & Broken URLs Repaired',
    titleHi: 'टूटे हुए लिंक्स (WA.ME, "s" URL, डेड Sitemap/http://) सुधारे गए',
    location: 'LinkList12 & Social/Footer Links',
    summaryHi:
      'मेन मेन्यू में Resume का लिंक सिर्फ `"s"` लिखा था, `/pikitemplates` 404 पर ले जाता था, और WhatsApp लिंक बिना `https://` के था। अब सभी लिंक्स वैलिड `https://` फॉर्मेट में हैं और फुटर कॉपीराइट में `"All Right Reseved"` स्पेलिंग भी सही कर दी गई है।',
  },
  {
    id: 'strength-layout',
    severity: 'strength',
    status: 'preserved',
    titleEn: 'Modern Blogger Layout v3 & Customizer Variables Preserved',
    titleHi: 'Blogger Layout v3 और Theme Designer वेरिएबल्स पहले से बहुत मजबूत हैं',
    location: 'b:layoutsVersion="3" & <b:skin> Variables',
    summaryHi:
      'आपका बेस ढांचा Blogger के लेटेस्ट Layout v3 (`b:templateVersion="1.3.0"`) पर है जिसमें `Theme Designer` से रंग, फॉन्ट और चौड़ाई बदलने के `<Variable>` पहले से सेट हैं। हमने इसे 100% सुरक्षित रखा है।',
  },
  {
    id: 'strength-visuals',
    severity: 'strength',
    status: 'preserved',
    titleEn: 'Distinctive SVG Wave Hero, 6-Category Pill Grid & 3 Spotlight Cards',
    titleHi: 'SVG Wave हीरो सेक्शन, 6 कैटेगरी स्ट्रिप और 3 स्पॉटलाइट कार्ड्स का डिज़ाइन शानदार है',
    location: '#mega-wrap, #paint-category, #tint-category1',
    summaryHi:
      'आपके ब्लॉग की ब्रांड पहचान — ऊपर SVG वेव वाला हीरो सेक्शन, उसके नीचे 6 आइकॉन कैटेगरी (Sarkari Job, e Card Cutter, Mood apk, Online Store, Video Editor, Passbook Print) और 3 बड़े हाइलाइटेड कार्ड्स — बहुत आकर्षक हैं। रेनोवेशन में इस पूरे विज़ुअल को और शार्प व रिस्पॉन्सिव बनाया गया है।',
  },
  {
    id: 'strength-loader-brand',
    severity: 'strength',
    status: 'preserved',
    titleEn: 'Kashyap Royal Loader Branding & Bilingual Hindi/English Niche Focus',
    titleHi: 'Kashyap Royal Loader की ब्रांडिंग और हिंदी-इंग्लिश टारगेट ऑडियंस बहुत सही है',
    location: '#kashyap-loader & Text3 Intro',
    summaryHi:
      'आपका गोल्डन रिंग वाला "SHEKHAR KASHYAP" लोडर और साइबर कैफे + सरकारी नौकरी का कंटेंट कॉम्बिनेशन बहुत यूनिक है। हमने आपकी इस ब्रांडिंग को बिना नुकसान पहुंचाए परफॉर्मेंस-फ्रेंडली बना दिया है।',
  },
];

export const FUTURE_SUGGESTIONS: FutureSuggestion[] = [
  {
    id: 'adv-job-table',
    title: 'Sarkari Job Quick-Facts Table & Status Badges',
    titleHi: 'सरकारी नौकरी के लिए ऑटोमेटेड "Last Date / Fees / Apply Link" टेबल जनरेटर',
    impact: 'High',
    descriptionHi:
      'हर Sarkari Job पोस्ट के ऊपर एक सुंदर स्टिकी बॉक्स (Application Start, Last Date, Exam Date, Official Link) जोड़ने से यूज़र्स का टाइम ऑन पेज और AdSense CTR 35%+ बढ़ सकता है।',
    implementationHint: 'Use clean CSS Grid (.sarkari-info-box) inside Blogger post editor.',
  },
  {
    id: 'adv-pwa',
    title: 'PWA Installable App ("Install Shekhar Hacker App")',
    titleHi: 'ब्लॉग को मोबाइल ऐप (PWA) बनाएं — ब्राउज़र से 1-क्लिक इंस्टॉल',
    impact: 'High',
    descriptionHi:
      'Blogger कस्टम डोमेन या GitHub Pages मिरर के साथ Web App Manifest जोड़कर विज़िटर्स को बिना Play Store के "Add to Home Screen" का ऑप्शन दिया जा सकता है।',
    implementationHint: 'Add manifest link + lightweight Service Worker on custom domain.',
  },
  {
    id: 'adv-faq-schema',
    title: 'JSON-LD FAQPage & HowTo Schema for Cyber Cafe Posts',
    titleHi: 'Google Search में FAQ रिच स्निपेट (ज़्यादा क्लिक पाने के लिए)',
    impact: 'High',
    descriptionHi:
      'e-Card Cutter या Aadhar/PAN टूल्स वाले आर्टिकल में FAQ Schema जोड़ने पर Google सर्च में आपके लिंक के नीचे सवाल-जवाब दिखते हैं जिससे CTR दोगुना होता है।',
    implementationHint: 'Embed <script type="application/ld+json"> FAQPage block in tutorials.',
  },
  {
    id: 'adv-push',
    title: 'OneSignal / Web Push Notifications for Admit Card Alerts',
    titleHi: 'नई सरकारी नौकरी आते ही यूज़र के फोन पर फ्री पुश नोटिफिकेशन',
    impact: 'Medium',
    descriptionHi:
      'ईमेल सब्सक्रिप्शन के साथ-साथ फ्री Web Push जोड़ने से एडमिट कार्ड और रिजल्ट आने पर तुरंत 1000+ वापस ट्रैफिक मिलता है।',
    implementationHint: 'Free OneSignal Blogger snippet loaded lazily after page scroll.',
  },
];

export interface GlassThemePreset {
  id: string;
  name: string;
  badge: string;
  heroStyle: 'aqua-crystal' | 'brand-gradient';
  headerBgColor: string;
  accentColor: string;
  menuBgColor: string;
  footerBgColor: string;
}

export const GLASS_THEME_PRESETS: GlassThemePreset[] = [
  {
    id: 'aqua-crystal',
    name: 'Aqua Crystal',
    badge: 'Icy Frosted',
    heroStyle: 'aqua-crystal',
    headerBgColor: '#e0f4ff',
    accentColor: '#0ea5e9',
    menuBgColor: '#070b14',
    footerBgColor: '#070b14',
  },
  {
    id: 'ocean-sapphire',
    name: 'Ocean Sapphire',
    badge: 'Deep Navy',
    heroStyle: 'brand-gradient',
    headerBgColor: '#0f4c81',
    accentColor: '#38bdf8',
    menuBgColor: '#09111f',
    footerBgColor: '#070b14',
  },
  {
    id: 'crimson-glass',
    name: 'Crimson Glass',
    badge: 'Classic Red',
    heroStyle: 'brand-gradient',
    headerBgColor: '#eb340e',
    accentColor: '#ff6b1a',
    menuBgColor: '#d92b08',
    footerBgColor: '#181b22',
  },
  {
    id: 'midnight-emerald',
    name: 'Emerald Cyber',
    badge: 'Pro Mint',
    heroStyle: 'brand-gradient',
    headerBgColor: '#0f5132',
    accentColor: '#10b981',
    menuBgColor: '#092418',
    footerBgColor: '#0b111a',
  },
];

export const SARKARI_BOARD_COLUMNS = [
  {
    id: 'latest-jobs',
    title: 'Latest Jobs',
    accent: '#ef4444',
    items: [
      { title: 'UP Police Constable & SI 2026 Online Form', meta: 'Last Date: 18 Apr', postId: 'post-sarkari-job' },
      { title: 'SSC MTS & Havaldar Recruitment 2026', meta: 'Last Date: 24 Apr', postId: 'post-sarkari-job' },
      { title: 'Railway RRB Group D 32,000+ Posts', meta: 'Apply Active', postId: 'post-sarkari-job' },
      { title: 'India Post GDS Cycle Schedule II', meta: '10th Pass Merit', postId: 'post-sarkari-job' },
    ],
  },
  {
    id: 'admit-card',
    title: 'Admit Card',
    accent: '#0ea5e9',
    items: [
      { title: 'UPSSSC PET & Junior Assistant Admit Card', meta: 'Out Now', postId: 'post-sarkari-job' },
      { title: 'SSC GD Constable Physical PET/PST Call Letter', meta: 'Download PDF', postId: 'post-sarkari-job' },
      { title: 'NTA CUET UG City Intimation Slip 2026', meta: 'Link Active', postId: 'post-sarkari-job' },
      { title: 'Army Agniveer CEE Exam Hall Ticket', meta: 'Server I & II', postId: 'post-sarkari-job' },
    ],
  },
  {
    id: 'results',
    title: 'Results & Answer Key',
    accent: '#10b981',
    items: [
      { title: 'UP Board Class 10th / 12th Result 2026', meta: 'Declared', postId: 'post-sarkari-job' },
      { title: 'SSC CGL Tier-1 Final Merit List PDF', meta: 'Check Roll No.', postId: 'post-sarkari-job' },
      { title: 'CTET January Score Card & Certificate', meta: 'DigiLocker Sync', postId: 'post-sarkari-job' },
      { title: 'Bihar Police Constable Final Selection List', meta: 'PDF Ready', postId: 'post-sarkari-job' },
    ],
  },
];

export const ECARD_PRINT_SPECS = [
  {
    id: 'aadhaar',
    name: 'Aadhaar PVC',
    size: '85.6 × 53.98 mm',
    dpi: '300 DPI CMYK',
    paper: 'CR80 Dragon Sheet',
    shortcut: 'F2 (Auto Crop + 5 Cards)',
    note: 'A4 PVC ट्रे में एक साथ 5 आधार कार्ड बिना बॉर्डर कटे फिट होते हैं।',
  },
  {
    id: 'pan',
    name: 'PAN e-Card',
    size: '85.6 × 53.98 mm',
    dpi: '300 DPI RGB',
    paper: 'CR80 PVC Tray',
    shortcut: 'F3 (NSDL / UTI Auto)',
    note: 'NSDL और UTIITSL दोनों e-PAN PDF के फ्रंट-बैक एक क्लिक में सेट।',
  },
  {
    id: 'ayushman',
    name: 'Ayushman',
    size: '85.6 × 54.0 mm',
    dpi: '300 DPI Sharp',
    paper: '800 Micron PVC',
    shortcut: 'F4 (PMJAY BIS 2.0)',
    note: 'नए PMJAY पोर्टल की हाई-कंट्रास्ट गोल्डन हेडलाइन के साथ क्रिस्टल प्रिंट।',
  },
  {
    id: 'eshram',
    name: 'e-Shram',
    size: '85.6 × 53.98 mm',
    dpi: '300 DPI',
    paper: 'CR80 Glossy PVC',
    shortcut: 'F5 (UAN Card Pack)',
    note: 'QR कोड शार्पनिंग ऑटो-इनेबल्ड ताकि स्कैन करने में कोई दिक्कत न हो।',
  },
  {
    id: 'voter',
    name: 'Voter e-EPIC',
    size: '85.6 × 54.0 mm',
    dpi: '300 DPI',
    paper: 'CR80 PVC Sheet',
    shortcut: 'F6 (NVSP New Format)',
    note: 'रंगीन होलोग्राम फ्रेम और साफ एड्रेस अलाइनमेंट के साथ।',
  },
  {
    id: 'ippb',
    name: 'IPPB Passbook',
    size: '148 × 210 mm (A5)',
    dpi: '300 DPI Matte',
    paper: '180 GSM Matte Card',
    shortcut: 'Ctrl+P (Borderless A5)',
    note: 'खाता संख्या, CIF, IFSC और QR ब्लॉक सटीक 180 GSM पासबुक लेआउट में।',
  },
];

export const MOD_APK_CATALOG = [
  {
    id: 'apk-resizer',
    name: 'Sarkari Photo & Sign Resizer Pro',
    version: 'v4.8.2',
    size: '14.6 MB',
    android: 'Android 8 – 15',
    badge: 'Verified Safe',
    postId: 'post-utility',
  },
  {
    id: 'apk-pdf',
    name: 'Cyber PDF Merge, Split & Unlock',
    version: 'v3.4.0',
    size: '18.2 MB',
    android: 'Android 9 – 15',
    badge: 'Offline Fast',
    postId: 'post-utility',
  },
  {
    id: 'apk-bg',
    name: 'Passport Size Auto BG Remover',
    version: 'v2.9.5',
    size: '22.4 MB',
    android: 'Android 10 – 15',
    badge: 'No Watermark',
    postId: 'post-ecard',
  },
  {
    id: 'apk-scanner',
    name: 'HD Document Cam Scanner Lite',
    version: 'v5.1.0',
    size: '16.0 MB',
    android: 'Android 8 – 15',
    badge: '300 DPI Output',
    postId: 'post-utility',
  },
];

