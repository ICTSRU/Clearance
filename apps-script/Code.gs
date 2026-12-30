/**
 * منصة إخلاء الطرف — ICTD Employee Clearance Platform (HR03P)
 * Sulaiman Al Rajhi University · ICTD · ITOC
 * Back end: Google Apps Script + Google Sheet + Google Drive (one folder per request)
 *
 * Flow:  1) إدارة رأس المال البشري تُنشئ الطلب وتستكمل البيانات الأساسية
 *        2) توقيع الجهات (متوازٍ / متتالٍ)
 *        3) توقيع الموظف  →  4) المدير المالي  →  5) مدير الموارد البشرية  →  6) مكتمل + PDF
 */
const APP_VERSION = '3.9';

const CONFIG = {
  APP_TITLE: 'منصة إخلاء الطرف',
  APP_TITLE_EN: 'Employee Clearance Platform',
  SPREADSHEET_ID: '1c53P0jWiS0DgDyUodWAO2Eom7CqdFthrxQRk_0uThJE',
  ROOT_FOLDER_ID: '1GhjP2LNgyYbQBTQuNnJGez6riJehlRw5',
  REQ_FOLDER_ID: '1Z20ZrPhNHeerUMD4Vc0TERboK871Na7h',
  DOMAIN: 'sr.edu.sa',
  OWNER: 'm.elmahdy@sr.edu.sa',
  SENDER_ALIAS: 'itoc@sr.edu.sa',
  SENDER_NAME: 'ITOC — IT Operations Center',
  SUPPORT_EMAIL: 'itoc@sr.edu.sa',
  FORMS_HUB: 'https://ictsru.github.io/ITOC/#forms',
  GUIDE_VIDEO: 'https://ictsru.github.io/Clearance/assets/video/clearance-guide.mp4', // platform walkthrough (help menu · guide page)
  TZ: 'Asia/Riyadh',
  LOGOS: {
    sru: 'https://ictsru.github.io/Clearance/assets/logos/logo-sru.png',
    ictd: 'https://ictsru.github.io/Clearance/assets/logos/logo-ictd.png',
    itoc: 'https://ictsru.github.io/Clearance/assets/logos/logo-itoc.png'
  }
};

/** Official SRU department list — verbatim copy of sru-departments.json (assets/sru-departments.json). Do not retype names. */
const SRU_DEPARTMENTS = {
 "source": "القائمة المحدّثة المعتمدة من إدارة التحول الرقمي — أكتوبر 2026 (تحل محل نسخة التقرير السنوي 2024/2025)",
 "groups": [
  {
   "label": "مكتب رئيس الجامعة",
   "items": [
    "مكتب رئيس الجامعة",
    "وحدة التوعية الفكرية",
    "مركز القيم والسلوك المهني",
    "مكتب إدارة الاستراتيجية",
    "إدارة التميز المؤسسي",
    "إدارة الاتصال المؤسسي",
    "إدارة المسؤولية المجتمعية",
    "إدارة المراجعة الداخلية",
    "مكتب الحوكمة وإدارة المخاطر والالتزام",
    "إدارة الشؤون القانونية"
   ]
  },
  {
   "label": "الإدارة التنفيذية لتطوير الأعمال",
   "items": [
    "الإدارة التنفيذية لتطوير الأعمال",
    "إدارة التدريب والاستشارات",
    "مركز التدريب",
    "مركز الاستشارات",
    "إدارة الشراكات",
    "إدارة تطوير المنتجات والخدمات",
    "مركز الابتكار وريادة الأعمال"
   ]
  },
  {
   "label": "عمداء الكليات",
   "items": [
    "عمداء الكليات",
    "كلية الطب",
    "كلية التمريض",
    "كلية الأعمال",
    "كلية العلوم التطبيقية"
   ]
  },
  {
   "label": "نائب الرئيس للشؤون الأكاديمية",
   "items": [
    "نائب الرئيس للشؤون الأكاديمية",
    "النائب المساعد لتجربة الطالب",
    "مكتب القبول",
    "سند",
    "مكتب المنح والحلول المالية",
    "مكتب التسجيل والإرشاد الأكاديمي",
    "إدارة الحياة الجامعية",
    "مكتب رعاية الخريجين",
    "النائب المساعد للتميز الأكاديمي",
    "مركز التعليم والتعلم",
    "قسم المهارات والمعارف الأساسية",
    "مركز التقييم والقياس",
    "إدارة التجهيزات التعليمية",
    "مكتب الاعتماد الأكاديمي",
    "النائب المساعد للدراسات العليا والبحث العلمي",
    "مكتب الدراسات العليا",
    "مكتب البحث العلمي"
   ],
   "parents": {
    "سند": "مكتب القبول"
   }
  },
  {
   "label": "المجلس العلمي",
   "items": [
    "المجلس العلمي"
   ]
  },
  {
   "label": "المشرفة على القسم النسائي",
   "items": [
    "المشرفة على القسم النسائي",
    "شطر الطالبات"
   ]
  },
  {
   "label": "الإدارة التنفيذية للاتصالات وتقنية المعلومات",
   "items": [
    "الإدارة التنفيذية للاتصالات وتقنية المعلومات",
    "إدارة الأمن السيبراني",
    "إدارة التحول الرقمي",
    "إدارة تقنية المعلومات",
    "مكتب إدارة البيانات"
   ]
  },
  {
   "label": "الإدارة التنفيذية للخدمات المشتركة",
   "items": [
    "الإدارة التنفيذية للخدمات المشتركة",
    "إدارة الشؤون المالية",
    "إدارة رأس المال البشري",
    "إدارة المرافق",
    "الإدارة الهندسية",
    "إدارة المشتريات",
    "إدارة المستودعات"
   ]
  }
 ]
};
function departmentsFlat_() {
  const out = [];
  SRU_DEPARTMENTS.groups.forEach(function (g) { g.items.forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); });
  return out;
}

/** Sheet schema — must match the Google Sheet tabs (setup() repairs headers). */
const HEAD = {"Requests": ["ReqID", "CreatedAt", "CreatedBy", "Status", "Mode", "EmpName", "EmpNo", "EmpEmail", "EmpMobile", "JobTitle", "Dept", "Section", "JoiningDate", "LastWorkDay", "ClearanceStartDate", "Reason", "ReasonDetails", "ActingEmployee", "ActingEmail", "HRNotes", "StepsTotal", "StepsSigned", "CurrentStepLabel", "CompletedAt", "PdfUrl", "FolderId", "FolderUrl", "CancelledReason", "UpdatedAt", "AppVersion", "FormRef", "EmpPersonalEmail"], "Steps": ["StepID", "ReqID", "Phase", "Key", "LabelAr", "LabelEn", "Seq", "SignerName", "SignerTitle", "SignerEmail", "Status", "Decision", "Remarks", "RequestedAt", "SignedAt", "SignedByAccount", "Method", "FileId", "Hash", "Token", "RemindedAt", "UpdatedAt", "Parent", "AltEmail", "Stage", "AltName", "AltTitle"], "SubItems": ["ItemID", "Parent", "Seq", "LabelAr", "SignerName", "SignerEmail", "AltEmail", "Active", "SignerTitle", "Stage"], "Directory": ["Key", "LabelAr", "LabelEn", "Phase", "Seq", "Included", "SignerName", "SignerTitle", "SignerEmail", "QuickRemarks", "PerRequest", "SubAltName", "SubAltTitle", "SubAltEmail", "AltName", "AltTitle", "AltEmail"], "Users": ["Email", "Name", "Role", "Active", "AddedAt", "Department", "UpdatedAt", "UpdatedBy"], "AccessRequests": ["Timestamp", "Email", "Note", "Status", "Role", "DecidedBy", "DecidedAt"], "SavedSignatures": ["Email", "Name", "FileId", "UpdatedAt", "PinHash", "PinSalt", "FailCount", "LockedUntil", "PinSetAt"], "Settings": ["Key", "Value", "Description"], "AuditLog": ["Timestamp", "ReqID", "Action", "By", "Details"], "AccessLog": ["Timestamp", "Email", "Date", "Time", "Action"]};
const DIRECTORY_SEED = [
 [
  "LINE_MANAGER",
  "الرئيس المباشر",
  "Line manager",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "تم استلام المهام والملفات|تم تسليم الأعمال للقائم بالأعمال",
  "TRUE"
 ],
 [
  "ACADEMIC",
  "الإدارة الأكاديمية",
  "Academic Dept",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "لا توجد التزامات أكاديمية|تم تسليم المقررات ونتائج الطلاب",
  "TRUE"
 ],
 [
  "FACILITIES",
  "إدارة المرافق",
  "Facility Dept",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "تم استلام المكتب والمفاتيح|تم استلام بطاقة الدخول|لا توجد عهد",
  "FALSE"
 ],
 [
  "IT",
  "إدارة تقنية المعلومات",
  "IT Dept",
  "DEPT",
  "1",
  "TRUE",
  "د. ناصر ابو نار",
  "الرئيس التنفيذي للإدارة التنفيذية للاتصالات وتقنية المعلومات",
  "nabounar@sr.edu.sa",
  "تم سحب الجهاز وملحقاته|تم إغلاق الحسابات الجامعية|لا توجد عهد تقنية",
  "FALSE"
 ],
 [
  "FINANCE",
  "إدارة الشؤون المالية",
  "Finance Dept",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "لا توجد مستحقات مالية|لا توجد سلف أو عهد مالية",
  "FALSE"
 ],
 [
  "HR",
  "إدارة رأس المال البشري",
  "HR Dept",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "تم استلام البطاقة الوظيفية|تم استكمال ملف الموظف",
  "FALSE"
 ],
 [
  "PROCUREMENT",
  "إدارة المشتريات",
  "Purchase Dept",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "لا توجد عهد أو طلبات شراء مفتوحة",
  "FALSE"
 ],
 [
  "LIBRARY",
  "المكتبة",
  "Library",
  "DEPT",
  "1",
  "TRUE",
  "",
  "",
  "",
  "لا توجد كتب أو مواد مستعارة",
  "FALSE"
 ],
 [
  "EMPLOYEE",
  "الموظف",
  "Employee",
  "FINAL",
  "1",
  "TRUE",
  "",
  "",
  "",
  "",
  "TRUE"
 ],
 [
  "FINANCE_MANAGER",
  "المدير المالي",
  "Finance Manager",
  "FINAL",
  "2",
  "TRUE",
  "",
  "",
  "",
  "",
  "FALSE"
 ],
 [
  "HR_MANAGER",
  "مدير الموارد البشرية",
  "HR Manager",
  "FINAL",
  "3",
  "TRUE",
  "",
  "",
  "",
  "",
  "FALSE"
 ]
];
/** Sub-items signed BEFORE their department's head. Editable in Settings.
 *  [parent, seq, label, signerName, signerEmail, altEmail, signerTitle, stage] — stage 2 opens after every stage-1 item is signed. */
const SUBITEMS_SEED_V = '3';
const SUBITEMS_SEED = [
  ['IT', 1, 'تم سحب الجهاز وملحقاته، لا توجد عهد تقنية', 'م. محمد حسانين', 'm.omar@sr.edu.sa', '', 'مدير الدعم والخدمات الرقمية', 1],
  ['IT', 2, 'تم إيقاف الحسابات الجامعية', 'م. محمد نواز', 'n.nawaz@sr.edu.sa', '', 'مدير الشبكات والأمن السيبراني', 1],
  ['IT', 3, 'تمت المراجعة والتحقق مما سبق', 'م. محمد المهدي', 'm.elmahdy@sr.edu.sa', '', 'مدير التشغيل', 2]
];
/** Default signer of a department, filled into the live Directory only where it is still empty. */
const DIRECTORY_DEFAULTS = { IT: { SignerName: 'د. ناصر ابو نار', SignerTitle: 'الرئيس التنفيذي للإدارة التنفيذية للاتصالات وتقنية المعلومات', SignerEmail: 'nabounar@sr.edu.sa' } };
const PARENT_LABEL = {}; DIRECTORY_SEED.forEach(function (x) { PARENT_LABEL[x[0]] = x[1]; });
function subLabel_(s) { return s.Phase === 'SUB' ? (PARENT_LABEL[s.Parent] || s.Parent) + ' › ' + s.LabelAr : s.LabelAr; }
const SETTINGS_SEED = [
 [
  "ACCESS_MODE",
  "DOMAIN",
  "DOMAIN = كل منسوبي الجامعة يدخلون بدور «منسوب» (طلباتهم وتواقيعهم فقط) · LIST = المضافون فقط"
 ],
 [
  "REQ_PREFIX",
  "CL",
  "بادئة رقم الطلب (CL-2026-0001)"
 ],
 [
  "DEFAULT_MODE",
  "PARALLEL",
  "مسار توقيع الجهات الافتراضي: PARALLEL متوازي · SEQUENTIAL متتالي"
 ],
 [
  "REMIND_AFTER_DAYS",
  "2",
  "إرسال تذكير تلقائي للموقّع إذا بقي التوقيع معلقاً أكثر من هذا العدد من الأيام (0 = إيقاف)"
 ],
 [
  "NOTIFY_EMPLOYEE",
  "yes",
  "إرسال نسخة PDF للموظف عند اكتمال إخلاء الطرف"
 ],
 [
  "NOTIFY_ON_HOLD",
  "yes",
  "إشعار منشئ الطلب عند تعليق جهة للإخلاء بسبب مستحقات/ملاحظات"
 ],
 [
  "BETA_BADGE",
  "yes",
  "yes = يظهر شعار «نسخة تجريبية» في كل صفحات المنصة · no = إخفاؤه عند انتهاء الفترة التجريبية"
 ],
 [
  "SIG_DISPLAY",
  "image",
  "image = صورة التوقيع في النموذج · stamp = ختم «موقّع إلكترونياً»"
 ],
 [
  "FORM_REF",
  "HR03P",
  "رمز النموذج"
 ],
 [
  "FORM_EFFECTIVE",
  "01-11-2022",
  "تاريخ السريان"
 ],
 [
  "FORM_REVISION",
  "1",
  "رقم التعديل"
 ],
 [
  "FORM_REVIEW",
  "بعد سنتين",
  "استحقاق المراجعة"
 ],
 [
  "FORM_SCOPE",
  "جميع موظفي جامعة سليمان الراجحي والجهات ذات العلاقة",
  "يتم التطبيق على"
 ]
];

const REQ_STATUS_AR = {
  IN_DEPTS: 'بانتظار توقيعات الجهات', IN_FINAL: 'بانتظار الاعتماد النهائي',
  COMPLETED: 'مكتمل — تم إخلاء الطرف', CANCELLED: 'ملغى'
};
const STEP_STATUS_AR = {
  WAITING: 'في الانتظار', PENDING: 'بانتظار التوقيع', HOLD: 'معلّق — توجد ملاحظات/مستحقات',
  SIGNED: 'تم التوقيع', NA: 'لا ينطبق'
};
const MODE_AR = { PARALLEL: 'متوازٍ — جميع الجهات معاً', SEQUENTIAL: 'متتالٍ — جهة بعد جهة', MIXED: 'مختلط — حسب رقم المرحلة' };
const METHOD_AR = { DRAW: 'توقيع مرسوم', UPLOAD: 'صورة توقيع', SAVED: 'توقيع محفوظ', IN_PERSON: 'توقيع حضوري لدى رأس المال البشري' };
const REASONS = ['استقالة', 'انتهاء عقد العمل', 'إنهاء عقد العمل', 'تقاعد', 'نقل خارج الجامعة', 'أخرى'];

/* ============================ Web entry ============================ */
function autoMigrate_() {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('SCHEMA_VERSION') === APP_VERSION) return;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return;
  try {
    if (props.getProperty('SCHEMA_VERSION') !== APP_VERSION) { setup(); props.setProperty('SCHEMA_VERSION', APP_VERSION); }
  } catch (err) { console.error('autoMigrate', err); } finally { lock.releaseLock(); }
}

function doGet(e) {
  autoMigrate_();
  const p = (e && e.parameter) || {};
  /* UI language / theme forced by the link (?lang=en|ar · ?theme=dark|light) — otherwise the browser keeps the user's last choice */
  UI_PREFS_ = { lang: /^(en|ar)$/.test(p.lang || '') ? p.lang : '', theme: /^(dark|light)$/.test(p.theme || '') ? p.theme : '' };
  const email = currentEmail_();
  if (!email || !isDomain_(email)) return page_('Denied', { reason: 'domain', email: email || '' }, 'غير مصرح');
  logAccess_(email, p.sign ? 'sign-link' : (p.req ? 'open-request' : 'app'));
  if (p.sign) return page_('Sign', { token: String(p.sign), email: email, name: nameOf_(email) }, 'توقيع إخلاء طرف');
  if (p.page === 'mysig') return page_('MySig', { email: email, name: nameOf_(email) }, 'توقيعي');
  if (p.page === 'howto') return page_('HowTo', { email: email, name: nameOf_(email) }, 'كيفية التوقيع');
  const role = roleOf_(email);
  if (!role) return page_('Denied', { reason: 'list', email: email }, 'طلب صلاحية');
  return page_('Index', { email: email, role: role, name: nameOf_(email), openReq: String(p.req || ''), help: String(p.help || '').replace(/[^a-z]/g, '') }, CONFIG.APP_TITLE);
}

let UI_PREFS_ = { lang: '', theme: '' };
function page_(file, data, title) {
  const t = HtmlService.createTemplateFromFile(file);
  t.prefs = JSON.stringify(UI_PREFS_);
  const boot = Object.assign({ version: APP_VERSION, config: publicConfig_() }, data);
  t.boot = JSON.stringify(boot).replace(/</g, '\\u003c');
  return t.evaluate()
    .setTitle(title + ' · ITOC')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function getAppUrl() { return ScriptApp.getService().getUrl(); }
/** Google account chooser limited to the university domain, returning to the platform. */
function switchUrl_() { return 'https://accounts.google.com/AccountChooser?hd=' + CONFIG.DOMAIN + '&continue=' + encodeURIComponent(getAppUrl()); }
function include(f) { return HtmlService.createHtmlOutputFromFile(f).getContent(); }
/* ---- Font: Khalid Art bold for Arabic text (licensed by SRU, embedded from Fonts.gs); Latin text, e-mails and digits stay in Cairo ---- */
const AR_RANGE = 'U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF';
const FONT_STACK = "'Khalid Art',Cairo,Tahoma,Arial,sans-serif";
const LATIN_RANGE = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
/** @font-face rules. withCairo: also embed Cairo (Latin) so the document never depends on Google Fonts — screen, print and PDF render the same. */
function fontFace_(withCairo) {
  const F = (typeof FONT_DATA !== 'undefined') ? FONT_DATA : {};
  const kh = F.khalidWoff2 ? ",url('" + F.khalidWoff2 + "') format('woff2')" : '';
  return "@font-face{font-family:'Khalid Art';src:local('Khalid Art bold')" + kh + ";font-weight:100 900;font-style:normal;font-display:block;unicode-range:" + AR_RANGE + "}" +
    (withCairo && F.cairoLatin ? "@font-face{font-family:'Cairo';src:url('" + F.cairoLatin + "') format('woff2');font-weight:200 1000;font-style:normal;font-display:block;unicode-range:" + LATIN_RANGE + "}" : '');
}
/** Small inline icons (SVG) — identical in every renderer, unlike ✔ / ↳ characters that fall back to emoji or other fonts. */
const ICO = {
  ok: '<svg class="ico" viewBox="0 0 16 16"><path d="M2.5 8.5l3.6 3.6L13.5 4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  x: '<svg class="ico" viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  dot: '<svg class="ico" viewBox="0 0 16 16"><circle cx="8" cy="8" r="4.5" fill="currentColor"/></svg>',
  sub: '<svg class="ico" viewBox="0 0 16 16"><path d="M13 3v6H4M7 5.5L3.5 9 7 12.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function fontCss_() { return '<style>' + fontFace_(false) + 'html{font-synthesis:none}</style>'; }
function publicConfig_() {
  return {
    appTitle: CONFIG.APP_TITLE, appTitleEn: CONFIG.APP_TITLE_EN, domain: CONFIG.DOMAIN,
    formsHub: CONFIG.FORMS_HUB, support: CONFIG.SUPPORT_EMAIL, logos: (function (l) { return { sru: l.sru, ictd: l.ictd, itoc: l.itoc }; })(logoSet_()),
    appUrl: getAppUrl(), switchUrl: switchUrl_(), guideVideo: CONFIG.GUIDE_VIDEO,
    beta: String(setting_('BETA_BADGE') || 'yes').trim().toLowerCase() !== 'no' // «نسخة تجريبية» badge on every page
  };
}

/* ============================ Setup ============================ */
/** Run once from the editor (then runs automatically after each new version): sheets, directory, settings, owner. */
function setup() {
  const s = ss_();
  Object.keys(HEAD).forEach(function (n) {
    const sh = sh_(n);
    sh.getRange(1, 1, 1, HEAD[n].length).setValues([HEAD[n]])
      .setFontWeight('bold').setBackground('#501e8c').setFontColor('#ffffff');
    sh.getRange(1, 1, sh.getMaxRows(), HEAD[n].length).setNumberFormat('@');
    sh.setFrozenRows(1);
    try { sh.setRightToLeft(true); } catch (e) { }
  });
  s.getSheets().forEach(function (sh) {
    if (!HEAD[sh.getName()] && sh.getLastRow() <= 1 && s.getSheets().length > 1) s.deleteSheet(sh);
  });
  if (!readAll_('Users').some(function (u) { return lc_(u.Email) === CONFIG.OWNER; })) {
    append_('Users', { Email: CONFIG.OWNER, Name: 'Mohamed ElMahdy', Role: 'Admin', Active: 'TRUE', AddedAt: nowIso_(), UpdatedBy: 'setup' });
  }
  const haveKeys = readAll_('Directory').map(function (r) { return r.Key; });
  DIRECTORY_SEED.forEach(function (r) {
    if (haveKeys.indexOf(r[0]) > -1) return;
    const o = {}; HEAD.Directory.forEach(function (k, i) { o[k] = r[i]; });
    append_('Directory', o);
  });
  const pr = PropertiesService.getScriptProperties();
  // default sub-items: written once per seed version (v3 = names corrected in v2.7)
  if (pr.getProperty('SUBITEMS_SEED_V') !== SUBITEMS_SEED_V) {
    const ss = sh_('SubItems'), last = ss.getLastRow();
    if (last > 1) ss.getRange(2, 1, last - 1, HEAD.SubItems.length).clearContent();
    SUBITEMS_SEED.forEach(function (x) {
      append_('SubItems', { ItemID: Utilities.getUuid().slice(0, 8), Parent: x[0], Seq: x[1], LabelAr: x[2], SignerName: x[3], SignerEmail: x[4], AltEmail: x[5], Active: 'TRUE', SignerTitle: x[6], Stage: x[7] });
    });
    pr.setProperty('SUBITEMS_SEED_V', SUBITEMS_SEED_V); pr.setProperty('SUBITEMS_SEEDED', '1');
  }
  readAll_('Directory').forEach(function (d) {
    const def = DIRECTORY_DEFAULTS[d.Key]; if (!def) return;
    const fill = {}; Object.keys(def).forEach(function (k) { if (!String(d[k] || '').trim()) fill[k] = def[k]; });
    if (Object.keys(fill).length) update_('Directory', d._row, fill);
  });
  const have = readAll_('Settings').map(function (r) { return r.Key; });
  SETTINGS_SEED.forEach(function (d) { if (have.indexOf(d[0]) < 0) append_('Settings', { Key: d[0], Value: d[1], Description: d[2] }); });
  _settings = null;
  savedFolder_();
  return 'Setup complete · v' + APP_VERSION;
}

/** Installs the daily reminder trigger (run once from the editor, or from Settings). */
function installTriggers() {
  if (currentEmail_() && currentEmail_() !== CONFIG.OWNER) needPerm_('settings');
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'sendReminders') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sendReminders').timeBased().everyDays(1).atHour(8).inTimezone(CONFIG.TZ).create();
  return 'تم تفعيل التذكير اليومي (8:00 صباحاً)';
}
function triggerInstalled_() {
  try { return ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'sendReminders'; }); } catch (e) { return false; }
}

/* ============================ Auth ============================ */
function currentEmail_() { return lc_(Session.getActiveUser().getEmail()); }
function isDomain_(e) { return /@/.test(e) && e.split('@')[1] === CONFIG.DOMAIN; }
function lc_(s) { return String(s || '').trim().toLowerCase(); }
function isActive_(u) { return !(u.Active === false || String(u.Active).toUpperCase() === 'FALSE'); }

const PERMS = {
  view: 'استعراض جميع الطلبات ولوحة المتابعة',
  create: 'إنشاء طلبات إخلاء الطرف (رأس المال البشري)',
  manage: 'متابعة الطلبات: إعادة الإرسال، تغيير الموقّع، الإلغاء، التوقيع الحضوري للموظف',
  users: 'إدارة المستخدمين وطلبات الوصول',
  settings: 'الإعدادات ودليل الموقّعين وسجل الدخول',
  own: 'استعراض الطلبات المطلوب توقيعه عليها والتوقيع'
};
const ROLE_PERMS = {
  Admin: ['view', 'create', 'manage', 'users', 'settings'],
  HR: ['view', 'create', 'manage'],
  Viewer: ['view'],
  Member: ['own']
};
const ROLE_LABELS = { Admin: 'مسؤول (Admin)', HR: 'رأس المال البشري (HR)', Viewer: 'مشاهد (Viewer)', Member: 'منسوب / موقّع (Member)' };

function domainRole_() { return setting_('ACCESS_MODE') === 'LIST' ? '' : 'Member'; }
function userRec_(email) { return readAll_('Users').find(function (x) { return lc_(x.Email) === email; }); }
function roleOf_(email) {
  if (email === CONFIG.OWNER) return 'Admin';
  const u = userRec_(email);
  if (u) return isActive_(u) ? (ROLE_PERMS[u.Role] ? u.Role : 'Viewer') : null;
  return domainRole_() || null;
}
function permsOf_(email) { const r = roleOf_(email); return r ? ROLE_PERMS[r].slice() : []; }
function nameOf_(email) { const u = userRec_(email); return (u && u.Name) || String(email).split('@')[0]; }
function needPerm_(perm) {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح: يلزم الدخول بحساب @' + CONFIG.DOMAIN);
  const perms = permsOf_(e), list = [].concat(perm);
  if (!list.some(function (p) { return perms.indexOf(p) > -1; })) throw new Error('لا تملك صلاحية: ' + list.map(function (p) { return PERMS[p] || p; }).join(' / '));
  return { email: e, role: roleOf_(e), name: nameOf_(e), perms: perms };
}
function anyDomainUser_() {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح: يلزم الدخول بحساب @' + CONFIG.DOMAIN);
  return { email: e, role: roleOf_(e), name: nameOf_(e), perms: permsOf_(e) };
}

function logAccess_(email, action) {
  try {
    const d = new Date();
    append_('AccessLog', { Timestamp: nowIso_(), Email: email, Date: Utilities.formatDate(d, CONFIG.TZ, 'yyyy-MM-dd'), Time: Utilities.formatDate(d, CONFIG.TZ, 'HH:mm:ss'), Action: action });
  } catch (e) { }
}
function audit_(id, action, by, details) {
  try { append_('AuditLog', { Timestamp: nowIso_(), ReqID: id, Action: action, By: by, Details: details || '' }); } catch (e) { }
}

function requestAccess(note) {
  const e = currentEmail_();
  if (!e || !isDomain_(e)) throw new Error('غير مصرح');
  const pend = readAll_('AccessRequests').find(function (r) { return lc_(r.Email) === e && r.Status === 'PENDING'; });
  if (pend) update_('AccessRequests', pend._row, { Note: note || pend.Note, Timestamp: nowIso_() });
  else append_('AccessRequests', { Timestamp: nowIso_(), Email: e, Note: note || '', Status: 'PENDING' });
  const admins = [CONFIG.OWNER].concat(readAll_('Users').filter(function (u) { return isActive_(u) && u.Role === 'Admin'; }).map(function (u) { return lc_(u.Email); }))
    .filter(function (x, i, a) { return a.indexOf(x) === i; });
  sendMail_(admins.join(','), 'طلب صلاحية — ' + CONFIG.APP_TITLE,
    mailWrap_('طلب صلاحية دخول', '<p>يطلب المستخدم <b>' + esc_(e) + '</b> صلاحية الدخول إلى منصة إخلاء الطرف.</p>' +
      (note ? '<p>ملاحظة: ' + esc_(note) + '</p>' : '') + '<p><a href="' + getAppUrl() + '">فتح المنصة</a> ← تبويب «المستخدمون والصلاحيات».</p>'));
  logAccess_(e, 'access-request');
  return true;
}

/* ============================ Sheet helpers ============================ */
let _ss = null, _settings = null;
function ss_() { return _ss || (_ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)); }
function sh_(name) {
  const s = ss_();
  let sh = s.getSheetByName(name);
  if (!sh) {
    sh = s.insertSheet(name);
    sh.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight('bold').setBackground('#501e8c').setFontColor('#ffffff');
    sh.getRange(1, 1, sh.getMaxRows(), HEAD[name].length).setNumberFormat('@');
    sh.setFrozenRows(1);
  }
  return sh;
}
function readAll_(name) {
  const sh = sh_(name), last = sh.getLastRow();
  if (last < 2) return [];
  const h = HEAD[name], v = sh.getRange(2, 1, last - 1, h.length).getValues(), out = [];
  v.forEach(function (r, i) {
    if (r.join('') === '') return;
    const o = { _row: i + 2 };
    h.forEach(function (k, j) { o[k] = norm_(r[j]); });
    out.push(o);
  });
  return out;
}
function norm_(x) {
  if (x instanceof Date) return Utilities.formatDate(x, CONFIG.TZ, "yyyy-MM-dd'T'HH:mm:ss");
  return x === null || x === undefined ? '' : x;
}
function append_(name, obj) {
  const sh = sh_(name);
  sh.appendRow(HEAD[name].map(function (k) { return obj[k] === undefined || obj[k] === null ? '' : String(obj[k]); }));
  return sh.getLastRow();
}
function update_(name, row, obj) {
  const sh = sh_(name), h = HEAD[name], r = sh.getRange(row, 1, 1, h.length);
  const v = r.getValues()[0].map(norm_);
  Object.keys(obj).forEach(function (k) { const i = h.indexOf(k); if (i > -1) v[i] = obj[k] === null ? '' : String(obj[k]); });
  r.setValues([v]);
}
function strip_(o) { const c = Object.assign({}, o); delete c._row; delete c.Token; return c; }
function setting_(k) {
  if (!_settings) { _settings = {}; readAll_('Settings').forEach(function (r) { _settings[r.Key] = String(r.Value); }); }
  return _settings[k];
}
function settingsObj_() { setting_('x'); return Object.assign({}, _settings); }
function nowIso_() { return Utilities.formatDate(new Date(), CONFIG.TZ, "yyyy-MM-dd'T'HH:mm:ss"); }
function esc_(s) {
  return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}
/** "2026/12/14، 9:00 ص" — date and 12-hour time for the e-signature stamp. */
function stampTime_(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (!m) return '';
  const h = Number(m[4]), h12 = (h % 12) || 12;
  return m[1] + '/' + m[2] + '/' + m[3] + '، ' + h12 + ':' + m[5] + ' ' + (h < 12 ? 'ص' : 'م');
}
function fmtDT_(s) { s = String(s || ''); return s ? s.replace('T', ' ').slice(0, 16) : ''; }
function d10_(s) { return String(s || '').slice(0, 10); }
function hijri_(iso) {
  try {
    if (!iso) return '';
    const d = new Date(String(iso).slice(0, 10) + 'T12:00:00');
    return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
  } catch (e) { return ''; }
}

/* ============================ Directory (default signers) ============================ */
function directory_() {
  return readAll_('Directory').map(function (d) {
    return {
      key: d.Key, labelAr: d.LabelAr, labelEn: d.LabelEn, phase: d.Phase, seq: Number(d.Seq) || 1,
      included: String(d.Included).toUpperCase() !== 'FALSE', name: d.SignerName, title: d.SignerTitle, email: lc_(d.SignerEmail),
      quick: String(d.QuickRemarks || '').split('|').map(function (x) { return x.trim(); }).filter(String),
      perRequest: String(d.PerRequest).toUpperCase() === 'TRUE',
      subAlt: { name: d.SubAltName || '', title: d.SubAltTitle || '', email: lc_(d.SubAltEmail) }, // one alternate for all sub-items of the department
      alt: { name: d.AltName || '', title: d.AltTitle || '', email: lc_(d.AltEmail) }, // optional alternate who may sign instead of the main signer
      _row: d._row
    };
  }).sort(function (a, b) {
    if (a.phase !== b.phase) return a.phase === 'DEPT' ? -1 : 1;
    return DIRECTORY_SEED.map(function (x) { return x[0]; }).indexOf(a.key) - DIRECTORY_SEED.map(function (x) { return x[0]; }).indexOf(b.key);
  });
}

function saveDirectory(rows) {
  const me = needPerm_('settings');
  const cur = directory_();
  (rows || []).forEach(function (r) {
    const d = cur.find(function (x) { return x.key === r.key; });
    if (!d) return;
    const email = lc_(r.email);
    if (email && !isDomain_(email)) throw new Error('البريد يجب أن يكون @' + CONFIG.DOMAIN + ': ' + d.labelAr);
    const up = {
      SignerName: r.name || '', SignerTitle: r.title || '', SignerEmail: email, Included: r.included === false ? 'FALSE' : 'TRUE',
      Seq: d.phase === 'FINAL' ? d.seq : (Number(r.seq) || 1), QuickRemarks: (r.quick || []).join('|'), LabelAr: r.labelAr || d.labelAr
    };
    if (r.subAlt) {
      const ae = lc_(r.subAlt.email);
      if (ae && !isDomain_(ae)) throw new Error('بريد البديل يجب أن يكون @' + CONFIG.DOMAIN + ': ' + d.labelAr);
      up.SubAltName = String(r.subAlt.name || '').trim(); up.SubAltTitle = String(r.subAlt.title || '').trim(); up.SubAltEmail = ae;
    }
    if (r.alt && d.key !== 'EMPLOYEE') {
      const ae = lc_(r.alt.email);
      if (ae && !isDomain_(ae)) throw new Error('بريد بديل الموقّع يجب أن يكون @' + CONFIG.DOMAIN + ': ' + d.labelAr);
      up.AltName = String(r.alt.name || '').trim(); up.AltTitle = String(r.alt.title || '').trim(); up.AltEmail = ae;
    }
    update_('Directory', d._row, up);
  });
  audit_('—', 'DIRECTORY_UPDATED', me.email, rows.length + ' rows');
  return directory_().map(function (d) { delete d._row; return d; });
}

function subItems_() {
  return readAll_('SubItems').map(function (x) {
    return { id: x.ItemID, parent: x.Parent, seq: Number(x.Seq) || 1, label: x.LabelAr, name: x.SignerName, title: x.SignerTitle || '', email: lc_(x.SignerEmail), alt: lc_(x.AltEmail), stage: Math.max(1, Number(x.Stage) || 1), active: String(x.Active).toUpperCase() !== 'FALSE' };
  }).sort(function (a, b) { return a.parent === b.parent ? a.seq - b.seq : (a.parent < b.parent ? -1 : 1); });
}
/** Replaces the sub-items list (Settings). rows: [{parent,label,name,email,alt,active}] */
function saveSubItems(rows) {
  const me = needPerm_('settings');
  const keys = DIRECTORY_SEED.filter(function (x) { return x[3] === 'DEPT'; }).map(function (x) { return x[0]; });
  const clean = (rows || []).filter(function (r) { return r && String(r.label || '').trim(); }).map(function (r) {
    const email = lc_(r.email), alt = lc_(r.alt);
    if (keys.indexOf(r.parent) < 0) throw new Error('جهة غير صالحة للبند: ' + r.label);
    if (!isDomain_(email)) throw new Error('بريد موقّع البند يجب أن يكون @' + CONFIG.DOMAIN + ': ' + r.label);
    if (alt && !isDomain_(alt)) throw new Error('حقل «البديل» يقبل بريداً جامعياً فقط (@' + CONFIG.DOMAIN + ') — المنصب يُكتب في حقل المنصب: ' + r.label);
    return r;
  });
  const sh = sh_('SubItems'), last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, HEAD.SubItems.length).clearContent();
  const seqs = {};
  clean.forEach(function (r) {
    seqs[r.parent] = (seqs[r.parent] || 0) + 1;
    append_('SubItems', { ItemID: r.id || Utilities.getUuid().slice(0, 8), Parent: r.parent, Seq: seqs[r.parent], LabelAr: String(r.label).trim(), SignerName: r.name || '', SignerEmail: lc_(r.email), AltEmail: lc_(r.alt), Active: r.active === false ? 'FALSE' : 'TRUE', SignerTitle: String(r.title || '').trim(), Stage: Math.max(1, Math.min(9, Number(r.stage) || 1)) });
  });
  audit_('—', 'SUBITEMS_UPDATED', me.email, clean.length + ' items');
  return subItems_();
}

/** Saves the whole Settings directory in ONE step: validates every row (departments, sub-items, alternates) first,
 *  writes only if all are valid, then reads the sheet back so the page can verify what was stored. */
function saveDirectoryAll(rows, subs) {
  const me = needPerm_('settings');
  const errs = [], cur = directory_(), DOM = '@' + CONFIG.DOMAIN;
  const bad = function (e) { e = lc_(e); return e && !isDomain_(e); };
  (rows || []).forEach(function (r) {
    const d = cur.find(function (x) { return x.key === r.key; }); if (!d) return;
    if (bad(r.email)) errs.push({ ref: 'd:' + r.key + ':email', msg: d.labelAr + ' — البريد يجب أن يكون ' + DOM });
    if (r.alt && bad(r.alt.email)) errs.push({ ref: 'h:' + r.key + ':email', msg: d.labelAr + ' — بريد بديل الموقّع يجب أن يكون ' + DOM });
    if (r.subAlt && bad(r.subAlt.email)) errs.push({ ref: 'a:' + r.key + ':email', msg: d.labelAr + ' — بريد البديل يجب أن يكون ' + DOM });
  });
  (subs || []).forEach(function (x, j) {
    const label = String(x.label || '').trim(), email = lc_(x.email);
    if (!label && !email && !String(x.name || '').trim()) return;
    if (!label) errs.push({ ref: 's:' + j + ':label', msg: 'بند فرعي بدون نص — اكتب نص البند أو احذفه' });
    if (!email) errs.push({ ref: 's:' + j + ':email', msg: 'البند «' + label + '» — بريد الموقّع مطلوب' });
    else if (!isDomain_(email)) errs.push({ ref: 's:' + j + ':email', msg: 'البند «' + label + '» — البريد يجب أن يكون ' + DOM });
  });
  if (errs.length) throw new Error('VALIDATION' + JSON.stringify(errs)); // nothing is written
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    saveDirectory(rows);
    saveSubItems((subs || []).filter(function (x) { return String(x.label || '').trim(); }));
  } finally { lock.releaseLock(); }
  audit_('—', 'DIRECTORY_SAVED', me.email, (rows || []).length + ' جهات · ' + (subs || []).length + ' بنود فرعية');
  return { directory: directory_().map(function (d) { delete d._row; return d; }), subItems: subItems_(), savedAt: nowIso_() };
}

/* ============================ Bootstrap & reads ============================ */
function getBootstrap() {
  const me = anyDomainUser_();
  if (!me.perms.length) throw new Error('لا تملك صلاحية الدخول');
  return {
    me: me, perms: me.perms, permLabels: PERMS, roleLabels: ROLE_LABELS,
    directory: directory_().map(function (d) { delete d._row; return d; }), subItems: subItems_(),
    settings: settingsObj_(), deptGroups: SRU_DEPARTMENTS.groups, reasons: REASONS,
    saved: savedInfo_(me.email), url: getAppUrl(), version: APP_VERSION,
    sheetUrl: me.perms.indexOf('settings') > -1 ? ss_().getUrl() : '',
    folderUrl: me.perms.indexOf('view') > -1 ? DriveApp.getFolderById(CONFIG.REQ_FOLDER_ID).getUrl() : '',
    reminders: me.perms.indexOf('settings') > -1 ? triggerInstalled_() : null
  };
}

function involves_(r, email, steps) {
  return lc_(r.EmpEmail) === email || lc_(r.CreatedBy) === email ||
    steps.some(function (s) { return s.ReqID === r.ReqID && (lc_(s.SignerEmail) === email || (s.AltEmail && lc_(s.AltEmail) === email)) && s.Status !== 'NA'; });
}
function lightStep_(s) {
  return {
    StepID: s.StepID, ReqID: s.ReqID, Phase: s.Phase, Key: s.Key, LabelAr: s.LabelAr, LabelEn: s.LabelEn, Seq: s.Seq,
    SignerName: s.SignerName, SignerTitle: s.SignerTitle, SignerEmail: s.SignerEmail, Status: s.Status, Decision: s.Decision,
    Remarks: s.Remarks, RequestedAt: s.RequestedAt, SignedAt: s.SignedAt, Method: s.Method, SignedByAccount: s.SignedByAccount,
    Parent: s.Parent || '', ParentLabel: s.Parent ? (PARENT_LABEL[s.Parent] || s.Parent) : '', AltEmail: s.AltEmail || '', AltName: s.AltName || ''
  };
}
function listRequests() {
  const me = anyDomainUser_();
  const steps = readAll_('Steps');
  let reqs = readAll_('Requests');
  const all = me.perms.indexOf('view') > -1;
  if (!all) reqs = reqs.filter(function (r) { return involves_(r, me.email, steps); });
  const ids = {}; reqs.forEach(function (r) { ids[r.ReqID] = true; });
  return { scope: all ? 'all' : 'own', reqs: reqs.map(strip_).reverse(), steps: steps.filter(function (s) { return ids[s.ReqID]; }).map(lightStep_) };
}

function req_(id) {
  const r = readAll_('Requests').find(function (x) { return x.ReqID === id; });
  if (!r) throw new Error('الطلب غير موجود: ' + id);
  return r;
}
function stepsOf_(id) {
  return readAll_('Steps').filter(function (s) { return s.ReqID === id; }).sort(function (a, b) {
    const P = { DEPT: 0, SUB: 1, FINAL: 2 };
    if (a.Phase !== b.Phase) return (P[a.Phase] || 0) - (P[b.Phase] || 0);
    return (Number(a.Seq) || 1) - (Number(b.Seq) || 1) || a._row - b._row;
  });
}
function canSign_(s, email) { return lc_(s.SignerEmail) === email || (!!s.AltEmail && lc_(s.AltEmail) === email); }
function full_(id, withImages) {
  const r = req_(id), steps = stepsOf_(id);
  if (withImages) steps.forEach(function (s) {
    if (s.FileId && s.Status === 'SIGNED') { try { s.dataUrl = 'data:image/png;base64,' + Utilities.base64Encode(DriveApp.getFileById(s.FileId).getBlob().getBytes()); } catch (e) { } }
  });
  return { r: r, steps: steps };
}

/** One request with pipeline, steps and the HR03P document preview. */
function getRequest(id) {
  const me = anyDomainUser_();
  const f = full_(id, true);
  if (me.perms.indexOf('view') < 0 && !involves_(f.r, me.email, f.steps)) throw new Error('لا تملك صلاحية عرض هذا الطلب');
  const mine = f.steps.filter(function (s) { return canSign_(s, me.email) && (s.Status === 'PENDING' || s.Status === 'HOLD'); }).map(lightStep_);
  return {
    req: strip_(f.r), steps: f.steps.map(lightStep_), pipeline: pipeline_(f.r, f.steps), html: docHtml_(f),
    mine: mine, quick: quickMap_(), canManage: me.perms.indexOf('manage') > -1
  };
}
function quickMap_() { const m = {}; directory_().forEach(function (d) { m[d.key] = d.quick; }); return m; }

/* ============================ Pipeline (المسار والخطوات التالية) ============================ */
function pipeline_(r, steps) {
  const live = steps.filter(function (s) { return s.Status !== 'NA'; });
  const dept = live.filter(function (s) { return s.Phase === 'DEPT'; });
  const fin = live.filter(function (s) { return s.Phase === 'FINAL'; });
  const signed = function (l) { return l.filter(function (s) { return s.Status === 'SIGNED'; }).length; };
  const cancelled = r.Status === 'CANCELLED';
  const stages = [{ key: 'HR', label: 'البيانات الأساسية', sub: 'رأس المال البشري', state: 'done', who: r.CreatedBy, at: r.CreatedAt }];
  const deptDone = dept.length && signed(dept) === dept.length;
  stages.push({
    key: 'DEPTS', label: 'توقيعات الجهات', sub: (MODE_AR[r.Mode] || '').split(' — ')[0] + ' · ' + signed(dept) + '/' + dept.length,
    state: deptDone ? 'done' : (r.Status === 'IN_DEPTS' ? (dept.some(function (s) { return s.Status === 'HOLD'; }) ? 'hold' : 'active') : 'todo')
  });
  fin.forEach(function (s) {
    stages.push({
      key: s.Key, label: s.LabelAr, sub: s.SignerName || (s.Key === 'EMPLOYEE' ? r.EmpName : ''),
      state: s.Status === 'SIGNED' ? 'done' : (s.Status === 'PENDING' ? 'active' : (s.Status === 'HOLD' ? 'hold' : 'todo')), at: s.SignedAt
    });
  });
  stages.push({ key: 'DONE', label: 'مكتمل', sub: r.CompletedAt ? fmtDT_(r.CompletedAt) : 'إصدار النموذج PDF', state: r.Status === 'COMPLETED' ? 'done' : 'todo' });
  if (cancelled) stages.forEach(function (s) { if (s.state !== 'done') s.state = 'cancel'; });

  // current + next
  const pend = live.filter(function (s) { return s.Status === 'PENDING' || s.Status === 'HOLD'; });
  const current = pend.map(function (s) { return { label: subLabel_(s), who: s.SignerName || s.SignerEmail || '', status: s.Status }; });
  const next = [];
  if (r.Status === 'IN_DEPTS') {
    const waitSeqs = dept.filter(function (s) { return s.Status === 'WAITING'; }).map(function (s) { return Number(s.Seq) || 1; })
      .filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
    waitSeqs.forEach(function (q) {
      next.push({ label: 'المرحلة ' + q + ': ' + dept.filter(function (s) { return s.Status === 'WAITING' && (Number(s.Seq) || 1) === q; }).map(function (s) { return s.LabelAr; }).join('، ') });
    });
  }
  if (r.Status === 'IN_DEPTS' || r.Status === 'IN_FINAL') {
    fin.filter(function (s) { return s.Status === 'WAITING'; }).forEach(function (s) { next.push({ label: s.LabelAr + (s.SignerName ? ' — ' + s.SignerName : '') }); });
    next.push({ label: 'اكتمال إخلاء الطرف وإصدار النموذج PDF وإرساله' });
  }
  // dept groups for the diagram
  const seqs = dept.map(function (s) { return Number(s.Seq) || 1; }).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort(function (a, b) { return a - b; });
  const groups = seqs.map(function (q) {
    return { seq: q, items: dept.filter(function (s) { return (Number(s.Seq) || 1) === q; }).map(function (s) {
      const subs = live.filter(function (x) { return x.Phase === 'SUB' && x.Parent === s.Key; });
      const sd = subs.filter(function (x) { return x.Status === 'SIGNED'; }).length;
      const subOpen = subs.length && sd < subs.length;
      const subHold = subs.some(function (x) { return x.Status === 'HOLD'; });
      return { label: s.LabelAr, status: subHold ? 'HOLD' : (subOpen && subs.some(function (x) { return x.Status === 'PENDING'; }) ? 'PENDING' : s.Status),
        who: subOpen ? 'البنود الفرعية ' + sd + '/' + subs.length : s.SignerName, at: s.SignedAt };
    }) };
  });
  return { stages: stages, current: current, next: next, groups: groups, mode: r.Mode, status: r.Status, signed: signed(live), total: live.length };
}

/* ============================ Create request (HR) ============================ */
function nextId_() {
  const prefix = setting_('REQ_PREFIX') || 'CL';
  const year = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy');
  const re = new RegExp('^' + prefix + '-' + year + '-(\\d+)$');
  let max = 0;
  readAll_('Requests').forEach(function (t) { const m = String(t.ReqID).match(re); if (m) max = Math.max(max, Number(m[1])); });
  return prefix + '-' + year + '-' + ('000' + (max + 1)).slice(-4);
}

/**
 * p = { emp:{name,empNo,email,mobile,jobTitle,dept,section,joiningDate}, lastWorkDay, clearanceStartDate, reason, reasonDetails,
 *       acting:{name,email}, notes, mode:'PARALLEL'|'SEQUENTIAL'|'MIXED',
 *       steps:[{key, included, seq, name, title, email}], employeeSig:{method,dataUrl}? }
 */
function createRequest(p) {
  const me = needPerm_('create');
  p = p || {};
  const e = p.emp || {};
  if (!e.name) throw new Error('اسم الموظف مطلوب');
  if (!e.empNo) throw new Error('الرقم الوظيفي مطلوب');
  if (!e.dept) throw new Error('الإدارة مطلوبة');
  if (!e.jobTitle) throw new Error('الوظيفة مطلوبة');
  if (!p.lastWorkDay) throw new Error('تاريخ آخر يوم عمل مطلوب');
  if (!p.clearanceStartDate) throw new Error('تاريخ البدء بإخلاء الطرف مطلوب');
  if (!p.reason) throw new Error('سبب ترك العمل مطلوب');
  if (p.reason === 'أخرى' && !p.reasonDetails) throw new Error('وضّح سبب ترك العمل');
  if (e.email && !/@/.test(e.email)) throw new Error('بريد الموظف غير صحيح');
  if (e.personalEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e.personalEmail).trim())) throw new Error('البريد الشخصي للموظف غير صحيح');
  // new requests: PARALLEL or SEQUENTIAL only («مختلط» removed in v3.6; older MIXED requests still advance by their stage numbers)
  const mode = p.mode === 'SEQUENTIAL' ? 'SEQUENTIAL' : 'PARALLEL';
  const dir = directory_();
  const given = {}; (p.steps || []).forEach(function (s) { given[s.key] = s; });
  const rows = [];
  let order = 0;
  // department steps keep the order the HR officer arranged them in
  const deptOrder = (p.steps || []).filter(function (s) { return dir.some(function (d) { return d.key === s.key && d.phase === 'DEPT'; }); }).map(function (s) { return s.key; });
  dir.filter(function (d) { return d.phase === 'DEPT' && deptOrder.indexOf(d.key) < 0; }).forEach(function (d) { deptOrder.push(d.key); });
  deptOrder.forEach(function (k) {
    const d = dir.find(function (x) { return x.key === k; }), g = given[k] || {};
    const inc = g.included === undefined ? d.included : !!g.included;
    let seq = 1;
    if (inc) { order++; seq = mode === 'PARALLEL' ? 1 : (mode === 'SEQUENTIAL' ? order : Math.max(1, Number(g.seq) || 1)); }
    rows.push(withAlt_({ d: d, inc: inc, seq: seq, name: g.name !== undefined ? g.name : d.name, title: g.title !== undefined ? g.title : d.title, email: lc_(g.email !== undefined ? g.email : d.email) }, g.alt || d.alt));
    // sub-items of this department (signed before its head)
    const subs = p.subItems ? p.subItems.filter(function (x) { return x.parent === k; })
      : subItems_().filter(function (x) { return x.parent === k && x.active; }).map(function (x) { return { parent: k, label: x.label, name: x.name, title: x.title, email: x.email, alt: x.alt, stage: x.stage, included: true }; });
    const ga = (p.subAlts || {})[k], da = d.subAlt || {};
    const alt = ga ? { name: ga.name || '', title: ga.title || '', email: lc_(ga.email) } : da;
    if (alt.email && !isDomain_(alt.email)) throw new Error('بريد البديل يجب أن يكون @' + CONFIG.DOMAIN + ': ' + d.labelAr);
    subs.forEach(function (x, n) {
      const aEmail = alt.email || lc_(x.alt);
      rows.push({ d: { phase: 'SUB', key: k + '.' + (n + 1), labelAr: x.label, labelEn: 'Sub-item · ' + d.labelEn }, inc: inc && x.included !== false, seq: seq,
        name: x.name || nameOf_(lc_(x.email)), title: x.title || '', email: lc_(x.email), alt: aEmail, altName: alt.email ? alt.name : '', altTitle: alt.email ? alt.title : '', parent: k, stage: Math.max(1, Number(x.stage) || 1) });
    });
  });
  dir.filter(function (d) { return d.phase === 'FINAL'; }).forEach(function (d) {
    const g = given[d.key] || {};
    const inc = d.key === 'EMPLOYEE' ? (g.included === undefined ? d.included : !!g.included) : true;
    rows.push(withAlt_({
      d: d, inc: inc, seq: d.seq, name: d.key === 'EMPLOYEE' ? e.name : (g.name !== undefined ? g.name : d.name),
      title: d.key === 'EMPLOYEE' ? e.jobTitle : (g.title !== undefined ? g.title : d.title),
      email: lc_(d.key === 'EMPLOYEE' ? e.email : (g.email !== undefined ? g.email : d.email))
    }, d.key === 'EMPLOYEE' ? null : (g.alt || d.alt)));
  });
  if (!rows.some(function (x) { return x.d.phase === 'DEPT' && x.inc; })) throw new Error('اختر جهة واحدة على الأقل للتوقيع');
  rows.forEach(function (x) {
    if (!x.inc || x.d.key === 'EMPLOYEE') return;
    if (x.alt && !isDomain_(x.alt)) throw new Error('بريد البديل يجب أن يكون @' + CONFIG.DOMAIN + ': ' + x.d.labelAr);
    if (!x.email) throw new Error('حدد البريد الجامعي لموقّع: ' + x.d.labelAr);
    if (!isDomain_(x.email)) throw new Error('بريد الموقّع يجب أن يكون @' + CONFIG.DOMAIN + ': ' + x.d.labelAr);
  });
  if (p.employeeSig && p.employeeSig.method) { if (p.employeeSig.method === 'saved') throw new Error('توقيع الموظف يكون حضورياً فقط'); checkSigVal_(p.employeeSig, 'توقيع الموظف'); }

  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  let id;
  try {
    id = nextId_();
    const now = nowIso_();
    const folder = DriveApp.getFolderById(CONFIG.REQ_FOLDER_ID).createFolder(id + ' — ' + e.name);
    append_('Requests', {
      ReqID: id, CreatedAt: now, CreatedBy: me.email, Status: 'IN_DEPTS', Mode: mode,
      EmpName: e.name, EmpNo: e.empNo, EmpEmail: lc_(e.email), EmpMobile: e.mobile, JobTitle: e.jobTitle, Dept: e.dept, Section: e.section,
      JoiningDate: e.joiningDate, LastWorkDay: p.lastWorkDay, ClearanceStartDate: p.clearanceStartDate, Reason: p.reason, ReasonDetails: p.reasonDetails,
      ActingEmployee: (p.acting || {}).name, ActingEmail: lc_((p.acting || {}).email), HRNotes: p.notes,
      FolderId: folder.getId(), FolderUrl: folder.getUrl(), UpdatedAt: now, AppVersion: APP_VERSION, FormRef: setting_('FORM_REF') || 'HR03P',
      EmpPersonalEmail: lc_(e.personalEmail)
    });
    rows.forEach(function (x) {
      append_('Steps', {
        StepID: Utilities.getUuid().slice(0, 8), ReqID: id, Phase: x.d.phase, Key: x.d.key, LabelAr: x.d.labelAr, LabelEn: x.d.labelEn,
        Seq: x.seq, SignerName: x.name, SignerTitle: x.title, SignerEmail: x.email, Status: x.inc ? 'WAITING' : 'NA', UpdatedAt: now,
        Parent: x.parent || '', AltEmail: x.alt || '', Stage: x.parent ? x.stage || 1 : '', AltName: x.altName || '', AltTitle: x.altTitle || ''
      });
    });
    audit_(id, 'CREATED', me.email, MODE_AR[mode]);
    // optional: employee signs in person at HR while the request is created
    if (p.employeeSig && p.employeeSig.method) {
      const st = stepsOf_(id).find(function (s) { return s.Key === 'EMPLOYEE' && s.Status !== 'NA'; });
      if (st) {
        applySignature_(st, sigBlob_(p.employeeSig, me.email), p.employeeSig.method === 'saved' ? 'SAVED' : 'IN_PERSON', me.email, folder);
        update_('Steps', st._row, { Decision: 'ACK', Remarks: 'إقرار الموظف — وُقّع حضورياً لدى رأس المال البشري' });
        audit_(id, 'EMPLOYEE_SIGNED_IN_PERSON', me.email, '');
      }
    }
    advance_(id);
  } finally { lock.releaseLock(); }
  return getRequest(id);
}

/* ============================ Workflow engine ============================ */
/** Attaches a department's optional alternate (may sign instead of the main signer) to a step row. */
function withAlt_(row, alt) {
  const ae = alt ? lc_(alt.email) : '';
  if (!ae || ae === lc_(row.email)) return row;
  if (!isDomain_(ae)) throw new Error('بريد بديل الموقّع يجب أن يكون @' + CONFIG.DOMAIN + ': ' + row.d.labelAr);
  row.alt = ae; row.altName = alt.name || ''; row.altTitle = alt.title || '';
  return row;
}
/** Activates the next group of signers, closes phases, completes the request. Safe to call any time. */
function advance_(id) {
  const r = req_(id);
  if (r.Status === 'COMPLETED' || r.Status === 'CANCELLED') return r.Status;
  const steps = stepsOf_(id);
  const live = steps.filter(function (s) { return s.Status !== 'NA'; });
  const notify = [];
  const activate = function (list) {
    const open = list.filter(function (s) { return s.Status !== 'SIGNED'; });
    if (!open.length) return false;
    const minSeq = Math.min.apply(null, open.map(function (s) { return Number(s.Seq) || 1; }));
    const on = function (s) {
      s.Status = 'PENDING'; s.Token = Utilities.getUuid(); s.RequestedAt = nowIso_();
      update_('Steps', s._row, { Status: 'PENDING', Token: s.Token, RequestedAt: s.RequestedAt, UpdatedAt: s.RequestedAt });
      notify.push(s);
    };
    open.filter(function (s) { return (Number(s.Seq) || 1) === minSeq && s.Status === 'WAITING'; }).forEach(function (s) {
      // a department with open sub-items waits until they are all signed; its sub-items are requested first
      const subsOpen = live.filter(function (x) { return x.Phase === 'SUB' && x.Parent === s.Key && x.Status !== 'SIGNED'; });
      if (subsOpen.length) {
        // sub-items open stage by stage (e.g. «review & verification» after the other items)
        const st = Math.min.apply(null, subsOpen.map(function (x) { return Number(x.Stage) || 1; }));
        subsOpen.filter(function (x) { return x.Status === 'WAITING' && (Number(x.Stage) || 1) === st; }).forEach(on);
      }
      else on(s);
    });
    return true;
  };
  let status;
  if (activate(live.filter(function (s) { return s.Phase === 'DEPT'; }))) status = 'IN_DEPTS';
  else if (activate(live.filter(function (s) { return s.Phase === 'FINAL'; }))) status = 'IN_FINAL';
  else status = 'COMPLETED';
  const pend = live.filter(function (s) { return s.Status === 'PENDING' || s.Status === 'HOLD'; });
  const now = nowIso_();
  update_('Requests', r._row, {
    Status: status, StepsTotal: live.length, StepsSigned: live.filter(function (s) { return s.Status === 'SIGNED'; }).length,
    CurrentStepLabel: status === 'COMPLETED' ? 'مكتمل' : pend.map(subLabel_).join('، '), UpdatedAt: now
  });
  if (status !== r.Status) audit_(id, 'STATUS', 'system', (REQ_STATUS_AR[r.Status] || r.Status) + ' → ' + REQ_STATUS_AR[status]);
  const fresh = req_(id);
  notify.forEach(function (s) { sendSignRequest_(s, fresh); });
  if (status === 'COMPLETED') finalize_(id);
  return status;
}

function finalize_(id) {
  const r = req_(id), now = nowIso_();
  update_('Requests', r._row, { CompletedAt: now, UpdatedAt: now });
  const file = makePdf_(id);
  update_('Requests', r._row, { PdfUrl: file.getUrl() });
  writeJson_(id);
  audit_(id, 'COMPLETED', 'system', file.getUrl());
  const fr = req_(id);
  const to = [fr.CreatedBy].concat(stepsOf_(id).filter(function (s) { return s.Phase === 'FINAL' && s.Key !== 'EMPLOYEE'; }).map(function (s) { return s.SignerEmail; }));
  if ((setting_('NOTIFY_EMPLOYEE') || 'yes') === 'yes' && fr.EmpEmail) to.push(fr.EmpEmail);
  if (fr.EmpPersonalEmail) to.push(fr.EmpPersonalEmail); // personal copy of the completed clearance (also after the university account is closed)
  const list = to.map(lc_).filter(function (x, i, a) { return x && a.indexOf(x) === i && /@/.test(x); });
  if (!list.length) return;
  sendMail_(list.join(','), 'اكتمال إخلاء الطرف — ' + fr.EmpName + ' · ' + id,
    mailWrap_('اكتمل إخلاء الطرف', '<p>اكتملت جميع التوقيعات والاعتمادات على نموذج إخلاء الطرف <b>' + esc_(id) + '</b> للموظف <b>' + esc_(fr.EmpName) +
      '</b> (' + esc_(fr.EmpNo) + ') — ' + esc_(fr.Dept) + '.</p><p>مرفق نسخة PDF من النموذج المعتمد.</p><p><a href="' + getAppUrl() + '?req=' + encodeURIComponent(id) + '">عرض الطلب في المنصة</a></p>'),
    [file.getBlob()]);
}

/* ============================ Signing ============================ */
function checkSigVal_(v, label) {
  if (!v || !v.method) throw new Error('التوقيع مطلوب: ' + label);
  if (v.method === 'draw' && !/^data:image\/png;base64,/.test(v.dataUrl || '')) throw new Error('التوقيع مطلوب: ' + label);
}
function sigBlob_(v, email) {
  if (v.method === 'saved') return Utilities.newBlob(unlockSaved_(email, v.pin).bytes, 'image/png', 'sig.png');
  if (!/^data:image\/png;base64,/.test(v.dataUrl || '')) throw new Error('التوقيع مطلوب');
  if (v.dataUrl.length > 2800000) throw new Error('حجم صورة التوقيع كبير');
  return Utilities.newBlob(Utilities.base64Decode(String(v.dataUrl).split(',')[1]), 'image/png', 'sig.png');
}
function applySignature_(st, blob, method, account, folder) {
  folder = folder || DriveApp.getFolderById(req_(st.ReqID).FolderId);
  const bytes = blob.getBytes(), signedAt = nowIso_();
  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    bytes.concat(Utilities.newBlob([st.ReqID, st.Key, account, signedAt].join('|')).getBytes()));
  const hash = digest.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
  const file = folder.createFile(Utilities.newBlob(bytes, 'image/png', st.ReqID + '_' + st.Key + '.png'));
  update_('Steps', st._row, { Status: 'SIGNED', Method: method, SignedAt: signedAt, SignedByAccount: account, FileId: file.getId(), Hash: hash, Token: '', UpdatedAt: signedAt });
  st.Status = 'SIGNED';
}
function stepById_(sid) {
  const s = readAll_('Steps').find(function (x) { return x.StepID === sid; });
  if (!s) throw new Error('خطوة التوقيع غير موجودة');
  return s;
}

/**
 * Core signing action.
 * a = { decision:'CLEARED'|'HOLD', remarks, sig:{method:'draw'|'saved', dataUrl, uploaded} }
 * - CLEARED: signature required → SIGNED, workflow advances.
 * - HOLD   : no signature, remarks required → step stays open (HOLD) and HR is notified.
 */
function signStep_(s, a, email, inPerson) {
  const r = req_(s.ReqID);
  if (r.Status === 'COMPLETED' || r.Status === 'CANCELLED') throw new Error('الطلب ' + REQ_STATUS_AR[r.Status]);
  if (s.Status !== 'PENDING' && s.Status !== 'HOLD') throw new Error(s.Status === 'SIGNED' ? 'تم التوقيع مسبقاً' : 'لم يحن دور هذه الجهة بعد في مسار التوقيع');
  a = a || {};
  const remarks = String(a.remarks || '').trim().slice(0, 1000);
  if (a.decision === 'HOLD') {
    if (!remarks) throw new Error('اكتب الملاحظات / المستحقات التي تمنع الإخلاء');
    update_('Steps', s._row, { Status: 'HOLD', Decision: 'HOLD', Remarks: remarks, UpdatedAt: nowIso_() });
    audit_(s.ReqID, 'HOLD', email, subLabel_(s) + ': ' + remarks);
    advance_(s.ReqID);
    if ((setting_('NOTIFY_ON_HOLD') || 'yes') === 'yes') {
      sendMail_(r.CreatedBy, 'تعليق إخلاء طرف — ' + s.LabelAr + ' · ' + r.ReqID,
        mailWrap_('تعليق إخلاء الطرف لدى جهة', '<p>علّقت <b>' + esc_(subLabel_(s)) + '</b> (' + esc_(s.SignerName || email) + ') إخلاء طرف الموظف <b>' + esc_(r.EmpName) +
          '</b> في الطلب <b>' + esc_(r.ReqID) + '</b>.</p><p><b>الملاحظات / المستحقات:</b><br>' + esc_(remarks).replace(/\n/g, '<br>') +
          '</p><p>يستكمل الطلب بعد معالجتها وتوقيع الجهة بالإخلاء.</p><p><a href="' + getAppUrl() + '?req=' + encodeURIComponent(r.ReqID) + '">فتح الطلب</a></p>'));
    }
    return 'HOLD';
  }
  checkSigVal_(a.sig, s.LabelAr);
  const method = a.sig.method === 'saved' ? 'SAVED' : (inPerson ? 'IN_PERSON' : (a.sig.uploaded ? 'UPLOAD' : 'DRAW'));
  const blob = sigBlob_(a.sig, email); // PIN is checked here, before anything is written
  update_('Steps', s._row, { Decision: s.Phase === 'DEPT' ? 'CLEARED' : (s.Phase === 'SUB' ? 'DONE' : (s.Key === 'EMPLOYEE' ? 'ACK' : 'APPROVED')), Remarks: remarks });
  applySignature_(s, blob, method, email);
  audit_(s.ReqID, 'SIGNED', email, subLabel_(s) + (inPerson ? ' (حضوري)' : '') + (s.AltEmail && lc_(s.AltEmail) === email && lc_(s.SignerEmail) !== email ? ' (بالإنابة)' : ''));
  return advance_(s.ReqID);
}

/** Signer signs from inside the platform. */
function signStep(stepId, a) {
  const me = anyDomainUser_();
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const s = stepById_(stepId);
    const inPerson = !!(a && a.inPerson);
    if (inPerson) {
      if (me.perms.indexOf('manage') < 0) throw new Error('التوقيع الحضوري متاح لرأس المال البشري فقط');
      if (s.Key !== 'EMPLOYEE') throw new Error('التوقيع الحضوري متاح لخطوة الموظف فقط');
      if (a.decision === 'HOLD') throw new Error('غير متاح');
      if (a.sig && a.sig.method === 'saved') throw new Error('توقيع الموظف الحضوري يكون بالرسم أو صورة التوقيع');
    } else if (!canSign_(s, me.email)) throw new Error('هذا التوقيع مخصص لحساب آخر (' + maskEmail_(s.SignerEmail) + ')');
    signStep_(s, a, me.email, inPerson);
    return getRequest(s.ReqID);
  } finally { lock.releaseLock(); }
}

/** Secure e-mail link (?sign=token). */
function getSignRequest(token) {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  const s = readAll_('Steps').find(function (x) { return x.Token && x.Token === token; });
  if (!s) {
    return { state: 'invalid' };
  }
  if (!canSign_(s, email)) return { state: 'mismatch', expected: maskEmail_(s.SignerEmail) };
  if (s.Status !== 'PENDING' && s.Status !== 'HOLD') return { state: 'done' };
  const f = full_(s.ReqID, true);
  return {
    state: 'ok', step: lightStep_(s), req: strip_(f.r), pipeline: pipeline_(f.r, f.steps), html: docHtml_(f),
    quick: (directory_().find(function (d) { return d.key === s.Key; }) || {}).quick || [], saved: savedInfo_(email)
  };
}
function submitSign(token, a) {
  const email = currentEmail_();
  if (!email || !isDomain_(email)) throw new Error('غير مصرح');
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const s = readAll_('Steps').find(function (x) { return x.Token && x.Token === token; });
    if (!s) throw new Error('رابط التوقيع غير صالح أو تم التوقيع مسبقاً');
    if (!canSign_(s, email)) throw new Error('هذا الرابط مخصص لحساب آخر');
    const res = signStep_(s, a, email, false);
    return { ok: true, result: res, ReqID: s.ReqID };
  } finally { lock.releaseLock(); }
}
function maskEmail_(e) { const p = String(e || '').split('@'); return p[0] ? p[0].slice(0, 2) + '•••@' + (p[1] || '') : '—'; }

function sendSignRequest_(s, r) {
  if (!s.SignerEmail || !isDomain_(s.SignerEmail)) {
    if (s.Key === 'EMPLOYEE') sendMail_(r.CreatedBy, 'مطلوب توقيع الموظف حضورياً — ' + r.ReqID,
      mailWrap_('توقيع الموظف', '<p>اكتملت توقيعات الجهات على طلب إخلاء الطرف <b>' + esc_(r.ReqID) + '</b>، والمطلوب الآن توقيع الموظف <b>' + esc_(r.EmpName) +
        '</b>. لا يوجد بريد جامعي فعّال للموظف — يرجى أخذ توقيعه حضورياً من صفحة الطلب.</p><p><a href="' + getAppUrl() + '?req=' + encodeURIComponent(r.ReqID) + '">فتح الطلب</a></p>'));
    return;
  }
  const url = getAppUrl() + '?sign=' + encodeURIComponent(s.Token);
  const role = s.Phase === 'SUB' ? 'تأكيد البند «' + s.LabelAr + '» قبل توقيع ' + (PARENT_LABEL[s.Parent] || '') : (s.Phase === 'DEPT' ? 'إخلاء طرف الموظف من جهتكم' : (s.Key === 'EMPLOYEE' ? 'الإقرار بنموذج إخلاء الطرف' : 'الاعتماد النهائي بصفتكم ' + s.LabelAr));
  const body = '<p>السلام عليكم ' + esc_(s.SignerName || '') + '،</p>' +
    '<p>مطلوب منكم <b>' + role + '</b> في طلب إخلاء الطرف رقم <b>' + esc_(r.ReqID) + '</b>.</p>' +
    '<table style="border-collapse:collapse;font-size:13px;margin:8px 0">' +
    [['الموظف', r.EmpName + ' (' + r.EmpNo + ')'], ['الإدارة', r.Dept], ['الوظيفة', r.JobTitle], ['آخر يوم عمل', d10_(r.LastWorkDay)], ['سبب ترك العمل', r.Reason], [s.Phase === 'SUB' ? 'البند المطلوب' : 'الجهة المطلوبة', subLabel_(s)]]
      .map(function (x) { return '<tr><td style="padding:3px 10px;color:#6b5a80">' + x[0] + '</td><td style="padding:3px 10px;font-weight:bold">' + esc_(x[1]) + '</td></tr>'; }).join('') + '</table>' +
    '<p style="margin:22px 0"><a href="' + url + '" style="background:#501e8c;color:#fff;padding:11px 22px;border-radius:4px;text-decoration:none;font-weight:bold">مراجعة الطلب والتوقيع</a></p>' +
    '<p style="font-size:12px;color:#6b5a80">أول مرة؟ <a href="' + getAppUrl() + '?page=howto" style="color:#0a6eaa">شاهد كيفية التوقيع</a> (دليل مصوّر بالخطوات).</p>' +
    '<p style="color:#6b5a80;font-size:12px">لا يُفتح الرابط إلا بالدخول بالحساب الجامعي ' + esc_(s.SignerEmail) + (s.AltEmail ? ' أو حساب البديل ' + esc_(s.AltEmail) : '') + '. إن وُجدت مستحقات أو ملاحظات تمنع الإخلاء يمكنكم «تعليق الإخلاء» مع ذكرها.</p>';
  sendMail_([s.SignerEmail].concat(s.AltEmail && isDomain_(s.AltEmail) ? [s.AltEmail] : []).join(','), 'مطلوب توقيعكم — إخلاء طرف ' + r.EmpName + ' · ' + r.ReqID, mailWrap_('طلب توقيع إخلاء طرف', body));
}

/* ============================ HR management ============================ */
function resendStep(stepId) {
  const me = needPerm_('manage');
  const s = stepById_(stepId);
  if (s.Status !== 'PENDING' && s.Status !== 'HOLD') throw new Error('لا يوجد توقيع معلّق لهذه الخطوة');
  s.Token = Utilities.getUuid();
  update_('Steps', s._row, { Token: s.Token, RequestedAt: nowIso_(), RemindedAt: nowIso_() });
  sendSignRequest_(s, req_(s.ReqID));
  audit_(s.ReqID, 'RESENT', me.email, s.LabelAr);
  return true;
}
function reassignStep(stepId, who) {
  const me = needPerm_('manage');
  const s = stepById_(stepId);
  if (s.Status === 'SIGNED' || s.Status === 'NA') throw new Error('لا يمكن تغيير موقّع خطوة مكتملة');
  const email = lc_(who && who.email);
  if (s.Key !== 'EMPLOYEE' && !isDomain_(email)) throw new Error('البريد يجب أن يكون @' + CONFIG.DOMAIN);
  const patch = { SignerName: who.name || '', SignerTitle: who.title || '', SignerEmail: email, UpdatedAt: nowIso_() };
  if (s.Status === 'PENDING' || s.Status === 'HOLD') patch.Token = Utilities.getUuid();
  update_('Steps', s._row, patch);
  audit_(s.ReqID, 'REASSIGNED', me.email, s.LabelAr + ': ' + s.SignerEmail + ' → ' + email);
  if (patch.Token) sendSignRequest_(stepById_(stepId), req_(s.ReqID));
  return getRequest(s.ReqID);
}
function cancelRequest(id, reason) {
  const me = needPerm_('manage');
  if (!reason) throw new Error('اكتب سبب الإلغاء');
  const r = req_(id);
  if (r.Status === 'COMPLETED') throw new Error('لا يمكن إلغاء طلب مكتمل');
  update_('Requests', r._row, { Status: 'CANCELLED', CancelledReason: reason, UpdatedAt: nowIso_(), CurrentStepLabel: 'ملغى' });
  stepsOf_(id).forEach(function (s) { if (s.Token) update_('Steps', s._row, { Token: '' }); });
  audit_(id, 'CANCELLED', me.email, reason);
  return getRequest(id);
}
function regeneratePdf(id) {
  needPerm_('manage');
  const r = req_(id);
  if (r.Status !== 'COMPLETED') throw new Error('يُصدر النموذج النهائي بعد اكتمال جميع التوقيعات');
  const file = makePdf_(id);
  update_('Requests', r._row, { PdfUrl: file.getUrl(), UpdatedAt: nowIso_() });
  return file.getUrl();
}
function getAudit(id) {
  needPerm_(['view']);
  return readAll_('AuditLog').filter(function (a) { return a.ReqID === id; }).map(strip_);
}

/* ============================ Reminders (automation) ============================ */
/** Daily trigger: re-sends the signing link to signers waiting longer than REMIND_AFTER_DAYS. */
function sendReminders() {
  const days = Number(setting_('REMIND_AFTER_DAYS') || 0);
  if (!days) return 0;
  const limit = Date.now() - days * 86400000;
  const reqs = {}; readAll_('Requests').forEach(function (r) { reqs[r.ReqID] = r; });
  let n = 0;
  readAll_('Steps').forEach(function (s) {
    if (s.Status !== 'PENDING' || !s.Token || !isDomain_(s.SignerEmail)) return;
    const r = reqs[s.ReqID];
    if (!r || (r.Status !== 'IN_DEPTS' && r.Status !== 'IN_FINAL')) return;
    const last = new Date(String(s.RemindedAt || s.RequestedAt).replace(' ', 'T') + '+03:00').getTime();
    if (!(last < limit)) return;
    sendSignRequest_(s, r);
    update_('Steps', s._row, { RemindedAt: nowIso_() });
    audit_(s.ReqID, 'REMINDER', 'system', s.LabelAr);
    n++;
  });
  return n;
}

/* ============================ Document (HR03P) & PDF ============================ */
function makePdf_(id) {
  const f = full_(id, true);
  const name = id + '_نموذج_إخلاء_طرف_' + String(f.r.EmpName).replace(/[\\/:*?"<>|]/g, '') + '.pdf';
  const pdf = Utilities.newBlob(docHtml_(f), 'text/html', id + '.html').getAs('application/pdf').setName(name);
  const folder = DriveApp.getFolderById(f.r.FolderId);
  const old = folder.getFilesByName(name);
  while (old.hasNext()) old.next().setTrashed(true);
  return folder.createFile(pdf);
}
function writeJson_(id) {
  const f = full_(id, false);
  const data = JSON.stringify({ appVersion: APP_VERSION, exportedAt: nowIso_(), request: strip_(f.r), steps: f.steps.map(strip_), audit: readAll_('AuditLog').filter(function (a) { return a.ReqID === id; }).map(strip_) }, null, 2);
  DriveApp.getFolderById(f.r.FolderId).createFile(id + '.json', data, 'application/json');
}
/** Official logos embedded in the project (Logos.gs, generated from assets/logos) — fallback: GitHub Pages links. */
function logoSet_() {
  const L = (typeof LOGO_DATA !== 'undefined') ? LOGO_DATA : {};
  return { sru: L.sru || CONFIG.LOGOS.sru, ictd: L.ictd || CONFIG.LOGOS.ictd, itoc: L.itoc || CONFIG.LOGOS.itoc, sideNote: L.sideNote || '' };
}
function logos_() { return logoSet_(); }

/** HR03P document — design (A) "Purchase-Requisition style", chosen 2026-12-14. Tables only (safe for the Apps Script PDF converter). */
function docHtml_(f) {
  // ONE rendering for the in-app preview, printing and the PDF (all Chromium, same HTML, same embedded fonts) → identical output.
  const forPdf = true;
  // Single A4 page: compact tables, signature + e-stamp side by side, full signature log only in the platform view.
  const r = f.r, L = logos_(), display = setting_('SIG_DISPLAY') || 'image';
  const ORDER = DIRECTORY_SEED.map(function (x) { return x[0]; });
  const S = function (k) { return f.steps.find(function (s) { return s.Key === k; }); };
  const whoOf = function (s) {
    if (s.AltEmail && s.SignedByAccount && lc_(s.SignedByAccount) === lc_(s.AltEmail) && lc_(s.SignerEmail) !== lc_(s.AltEmail)) return s.AltName || nameOf_(lc_(s.AltEmail));
    return s.SignerName || (s.Key === 'EMPLOYEE' ? r.EmpName : '') || String(s.SignedByAccount || '').split('@')[0];
  };
  const stamp = function (s) { return '<div class="est"><b>' + ICO.ok + ' موقّع إلكترونياً</b><br>' + esc_(whoOf(s)) + '<br><span class="en">' + esc_(stampTime_(s.SignedAt)) + '</span></div>'; };
  const sigCell = function (s) {
    if (!s) return '';
    if (s.Status === 'SIGNED') {
      if (display === 'image' && s.dataUrl) return '<table class="sw"><tr><td class="swi"><img class="si" src="' + s.dataUrl + '"></td><td class="sws">' + stamp(s) + '</td></tr></table>';
      return stamp(s);
    }
    if (s.Status === 'NA') return '<span class="na">—</span>';
    if (s.Status === 'HOLD') return '<span class="hold">معلّق</span>';
    if (s.Status === 'PENDING') return '<span class="pend">بانتظار التوقيع</span>';
    return '<span class="na">في الانتظار</span>';
  };
  const dateCell = function (s) { return s && s.Status === 'SIGNED' ? '<span class="en">' + d10_(s.SignedAt) + '</span>' + (hijri_(s.SignedAt) ? '<small>' + hijri_(s.SignedAt) + '</small>' : '') : ''; };
  const modeShort = (MODE_AR[r.Mode] || '').split(' — ')[0];
  const depts = f.steps.filter(function (s) { return s.Phase === 'DEPT'; }).sort(function (a, b) { return ORDER.indexOf(a.Key) - ORDER.indexOf(b.Key); });
  const rowsList = [];
  depts.forEach(function (d, i) {
    rowsList.push({ s: d, sub: false, num: String(i + 1) });
    f.steps.filter(function (x) { return x.Phase === 'SUB' && x.Parent === d.Key; }).forEach(function (x, k) { rowsList.push({ s: x, sub: true, num: (i + 1) + '.' + (k + 1) }); });
  });
  // ── Fill the A4 page (PDF only): estimate each block's natural height (px @96dpi) and share the spare height between the rows.
  const reasonTxt0 = r.Reason + (r.ReasonDetails ? ' — ' + r.ReasonDetails : '');
  const deptTxt0 = r.Dept + (r.Section && r.Section !== r.Dept ? ' — ' + r.Section : '');
  const wrap = function (t, n) { return String(t || '').split('\n').reduce(function (m, l) { return m + Math.max(1, Math.ceil(l.length / n)); }, 0); };
  // Size levels: normal → fit1 → fit2 (smaller remarks/signatures). Pick the first level whose natural height fits, then stretch rows to fill the page.
  const LEVELS = [{ fit: '', lh: 15, w: 46, min: 44 }, { fit: 'fit1', lh: 13, w: 50, min: 38 }, { fit: 'fit2', lh: 11.5, w: 58, min: 32 }];
  const estFor = function (lv) {
    return rowsList.map(function (o) {
      const s = o.s;
      if (o.sub) return Math.max(lv.min, 10 + lv.lh * wrap(s.LabelAr + (s.Remarks ? '\n' + s.Remarks : ''), lv.w));
      const rem = s.Status === 'NA' ? 1 : wrap(s.Remarks || 'لا توجد ملاحظات — تم الإخلاء', lv.w);
      const sig = 1 + (s.SignerTitle ? wrap(s.SignerTitle, 26) : 0);
      return Math.max(lv.min, 10 + lv.lh * rem, 10 + 13 * sig);
    });
  };
  // each stretched row renders ~7px taller than its height (cell padding); BUFFER was tuned for 9 rows
  const PAGE = 1062, BUFFER = 48 + 7 * Math.max(0, rowsList.length - 9), FIN_SIG = 60;
  const topH = 248 + (r.EmpPersonalEmail ? 14 : 0) + (deptTxt0.length > 44 ? 14 : 0) + (reasonTxt0.length > 60 ? 15 : 0) + (String(r.EmpName || '').length > 30 ? 18 : 0);
  const notesH = r.HRNotes ? 30 + 15 * wrap(r.HRNotes, 120) : 0;
  const finH = 104 + FIN_SIG;
  const fixedH = topH + 7 + 44 + 7 + finH + (notesH ? 7 + notesH : 0) + 8 + 18;
  const budget = PAGE - fixedH - BUFFER;
  let level = LEVELS[LEVELS.length - 1], est = estFor(level), natural = est.reduce(function (a, b) { return a + b; }, 0);
  for (let k = 0; k < LEVELS.length; k++) {
    const e = estFor(LEVELS[k]), n = e.reduce(function (a, b) { return a + b; }, 0);
    if (n <= budget) { level = LEVELS[k]; est = e; natural = n; break; }
  }
  const stretch = forPdf && natural <= budget;
  const rowH = est.map(function (h) { return stretch ? h + Math.floor((budget - natural) / est.length) : 0; });
  const deptRows = rowsList.map(function (o, i) {
    const s = o.s;
    const hs = rowH[i] ? ' style="height:' + rowH[i] + 'px"' : '';
    const proxy = s.Status === 'SIGNED' && s.AltEmail && lc_(s.SignedByAccount) === lc_(s.AltEmail) && lc_(s.SignerEmail) !== lc_(s.AltEmail);
    if (o.sub) {
      const rem = s.Status === 'NA' ? '<span class="na">لا ينطبق</span>' : '<b>' + esc_(s.LabelAr) + '</b>' + (s.Status === 'HOLD' ? '<br><b class="hold">معلّق:</b> ' : (s.Remarks ? '<br>' : '')) + esc_(s.Remarks || '').replace(/\n/g, '<br>');
      const signer = s.Status === 'NA' ? '<span class="na">—</span>' : (proxy ? esc_(s.AltName || nameOf_(lc_(s.AltEmail))) + (s.AltTitle ? '<small>' + esc_(s.AltTitle) + '</small>' : '') + '<small>بالإنابة عن ' + esc_(s.SignerName || s.SignerEmail) + '</small>' : esc_(s.SignerName || '') + (s.SignerTitle ? '<small>' + esc_(s.SignerTitle) + '</small>' : ''));
      return '<tr class="subr"><td class="num"' + hs + '>' + o.num + '</td><td class="dl"><span class="subtag">' + ICO.sub + ' بند فرعي</span></td><td class="rm">' + rem +
        '</td><td class="sn">' + signer + '</td><td class="dt">' + dateCell(s) + '</td><td class="sg">' + sigCell(s) + '</td></tr>';
    }
    let rem;
    if (s.Status === 'NA') rem = '<span class="na">لا ينطبق</span>';
    else {
      rem = esc_(s.Remarks || '').replace(/\n/g, '<br>');
      if (s.Status === 'SIGNED' && !rem) rem = 'لا توجد ملاحظات — تم الإخلاء';
      if (s.Status === 'HOLD') rem = '<b class="hold">معلّق:</b> ' + rem;
    }
    const signer = s.Status === 'NA' ? '<span class="na">—</span>' : (proxy ? esc_(s.AltName || nameOf_(lc_(s.AltEmail))) + (s.AltTitle ? '<small>' + esc_(s.AltTitle) + '</small>' : '') + '<small>بالإنابة عن ' + esc_(s.SignerName || s.SignerEmail) + '</small>' : esc_(s.SignerName || '') + (s.SignerTitle ? '<small>' + esc_(s.SignerTitle) + '</small>' : ''));
    return '<tr><td class="num"' + hs + '>' + o.num + '</td><td class="dl">' + esc_(s.LabelAr) + '<small class="en">' + esc_(s.LabelEn) + '</small></td><td class="rm">' + rem +
      '</td><td class="sn">' + signer + '</td><td class="dt">' + dateCell(s) + '</td><td class="sg">' + sigCell(s) + '</td></tr>';
  }).join('');
  const fin = ['EMPLOYEE', 'FINANCE_MANAGER', 'HR_MANAGER'].map(S);
  const finName = function (s) {
    if (!s) return '';
    if (s.Status === 'NA') return '<span class="na">غير مطلوب</span>';
    if (s.Key !== 'EMPLOYEE' && s.Status === 'SIGNED' && s.AltEmail && lc_(s.SignedByAccount) === lc_(s.AltEmail) && lc_(s.SignerEmail) !== lc_(s.AltEmail))
      return esc_(s.AltName || nameOf_(lc_(s.AltEmail))) + (s.AltTitle ? '<small>' + esc_(s.AltTitle) + '</small>' : '') + '<small>بالإنابة عن ' + esc_(s.SignerName || s.SignerEmail) + '</small>';
    const nm = s.Key === 'EMPLOYEE' ? r.EmpName : s.SignerName;
    const ti = s.Key === 'EMPLOYEE' ? r.JobTitle : s.SignerTitle;
    return esc_(nm || '') + (ti ? '<small>' + esc_(ti) + '</small>' : '');
  };
  const reasonTxt = r.Reason + (r.ReasonDetails ? ' — ' + r.ReasonDetails : '');
  const deptTxt = r.Dept + (r.Section && r.Section !== r.Dept ? ' — ' + r.Section : '');
  const statusTxt = REQ_STATUS_AR[r.Status] || r.Status;
  // Fit-to-one-page guard: long remarks / notes switch to a tighter scale.
  const lines = depts.reduce(function (n, s) {
    return n + String(s.Remarks || '').split('\n').reduce(function (m, l) { return m + Math.max(1, Math.ceil(l.length / 48)); }, 0) +
      Math.max(0, Math.ceil(String(s.SignerTitle || '').length / 28) - 1);
  }, 0) + (r.HRNotes ? 2 + Math.ceil(String(r.HRNotes).length / 110) : 0) + Math.ceil(reasonTxt.length / 70);
  const fit = forPdf ? level.fit : (lines > 30 ? 'fit2' : (lines > 20 ? 'fit1' : ''));
  const css =
    fontFace_(true) + '@page{size:A4;margin:0}html{font-synthesis:none}body{font-family:' + FONT_STACK + ';color:#111;font-size:10px;margin:0;padding:8mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.ico{width:1em;height:1em;vertical-align:-.15em;display:inline-block}table{width:100%;border-collapse:collapse}.en{direction:ltr;unicode-bidi:isolate}small{display:block;font-weight:500;color:#666;font-size:8px;line-height:1.25}' +
    '.pg>tbody>tr>td{vertical-align:top;border:none;padding:0}.side{width:15px;text-align:center;vertical-align:middle!important;border-left:1px dashed #bbb!important}.side img{width:12px}.main{padding-right:6px!important}' +
    // top (option 3)
    '.c3t td{border:none;vertical-align:middle;padding:0}.c3t img{height:40px}.c3ttl{text-align:left}.c3ttl b{display:block;font-size:18px;font-weight:800;color:#3a1464;line-height:1.2}.c3ttl i{display:block;font-style:normal;font-size:10.5px;color:#444;direction:ltr;font-weight:700}' +
    '.c3bar{height:5px;background:#501e8c;background:linear-gradient(90deg,#2b3f9e,#4a1f8a,#501e8c);margin:6px 0 5px;border-radius:2px}' +
    '.c3strip td{border:1px solid #cfc4e3;padding:3px 6px;text-align:center;font-size:8px;color:#6b5a80;font-weight:700;width:25%}.c3strip b{display:block;font-size:10.5px;color:#111;font-weight:800;line-height:1.3}' +
    '.c3strip .rq{background:#f7f1c9;border-color:#d8c870}.c3strip .ok{background:#e7f6ec;border-color:#bfe3cb}.c3strip .ok b{color:#1e7a3c}' +
    '.c3strip .wip{background:#fff4e0;border-color:#f0d3a0}.c3strip .wip b{color:#b26b00}.c3strip .cx{background:#eee;border-color:#ccc}.c3strip .cx b{color:#666}' +
    '.c3card{margin-top:5px;border:1px solid #cfc4e3;table-layout:fixed}.c3card>tbody>tr>td{border:none;vertical-align:top;padding:5px 9px}' +
    '.c3who{background:#f4f1f8;border-left:1px solid #cfc4e3!important}.c3nm{font-size:14px;font-weight:800;color:#3a1464;line-height:1.3}.c3jt{font-size:9.5px;font-weight:700}.c3dp{font-size:8.5px;color:#444}' +
    '.c3no{display:inline-block;margin-top:2px;background:#3a1464;color:#fff;border-radius:9px;padding:0 8px;font-size:8.5px;font-weight:700}.c3em{font-size:7.5px;color:#6b5a80;text-align:right}' +
    '.c3kv td{padding:2px 5px;border:none;border-bottom:1px dashed #ddd;font-size:10px;vertical-align:top;line-height:1.35}.c3kv tr:last-child td{border-bottom:none}' +
    '.c3k{color:#555;font-weight:700;width:22%;font-size:8.5px}.c3k .en{display:block;font-size:7px;color:#888;text-align:right;font-weight:600}.c3v{font-weight:800}' +
    '.c3grid{table-layout:fixed}.c3grid td{border:1px solid #666;padding:3px 6px;vertical-align:middle}.gk{background:#f4f1f8;color:#3a1464;font-weight:800;font-size:9px;line-height:1.2}' +
    '.gk .en{display:block;font-size:7px;color:#6b5a80;font-weight:600;text-align:right}.gv{font-weight:800;font-size:10px;line-height:1.3;word-wrap:break-word}.gnm{color:#3a1464;font-size:11px}' +
    '.c3grid .cap{background:#b4c7e7}' +
    // bands & tables
    '.band{margin-top:7px}.band th,.band td{border:1px solid #666;padding:3px 5px}.cap{font-size:10.5px;font-weight:800;padding:2px!important}' +
    '.blue .cap{background:#b4c7e7}.green .cap{background:#a9d08e}.grey .cap{background:#d9d9d9}' +
    '.sub th{font-size:8.5px;font-weight:700;padding:2px 3px;line-height:1.15}.blue .sub th{background:#dde6f3}.green .sub th{background:#e2efda}.grey .sub th{background:#f2f2f2}' +
    '.num{width:3%;text-align:center}.dl{text-align:center;font-weight:700;width:14%;line-height:1.25;font-size:10.5px}.sn{text-align:center;font-weight:700;width:15%;line-height:1.25}' +
    '.rm{color:#0a4d80;font-weight:600;line-height:1.45;font-size:10px}' +
    '.dt{text-align:center;width:10%;font-weight:700;line-height:1.2}.sg{width:27%;text-align:center;padding:1px 3px!important}' +
    '.sw{width:100%;border-collapse:collapse}.sw td{border:none!important;padding:0 2px!important;vertical-align:middle}.swi{text-align:center}.sws{width:1%;white-space:nowrap}' +
    '.si{max-height:40px;max-width:118px;display:block;margin:0 auto}' +
    '.est{display:inline-block;border:1px solid #2e7d32;background:#eef7ee;color:#1b5e20;border-radius:3px;padding:1px 5px;font-size:7.5px;line-height:1.3;font-weight:600;text-align:right}.est b{color:#2e7d32;font-weight:800}' +
    '.fin td{text-align:center;vertical-align:middle}.fin .lbl{background:#f2f2f2;font-weight:800;width:12%}.fin .who{font-weight:800;line-height:1.2}.fin .sg{width:29%}' +
    '.na{color:#888}.pend{color:#b26b00;font-weight:700}.hold{color:#b3261e;font-weight:700}' +
    '.subr td{background:#fafbf7}.subr .num{color:#6b5a80;font-size:9px}.subtag{font-size:9px;color:#6b5a80;font-weight:700}.subr .rm b{color:#1f5f2a}' +
    '.notes td{font-size:9.5px;line-height:1.35}' +
    '.foot{margin-top:6px;border-top:1px solid #999}.foot td{border:none;font-size:7.5px;color:#555;padding:2px 0 0}' +
    // automatic tightening for long content
    '.fit1 .rm,.fit1 .notes td{font-size:8.8px;line-height:1.25}.fit1 .si{max-height:26px}.fit1 .c3kv td{font-size:9px}' +
    '.fit2 .rm,.fit2 .notes td{font-size:7.8px;line-height:1.15}.fit2 .si{max-height:21px;max-width:84px}.fit2 small{font-size:7px}.fit2 .dl,.fit2 .sn{font-size:8.5px}.fit2 .est{font-size:6px}';
  // Top part — option 3 (identity band + info strip + employee card)
  const stCls = r.Status === 'COMPLETED' ? 'ok' : (r.Status === 'CANCELLED' ? 'cx' : 'wip');
  const stIcon = (r.Status === 'COMPLETED' ? ICO.ok : (r.Status === 'CANCELLED' ? ICO.x : ICO.dot)) + ' ';
  const cell = function (ar, en, v, span) { return '<td class="gk">' + ar + '<span class="en">' + en + '</span></td><td class="gv"' + (span ? ' colspan="' + span + '"' : '') + '>' + v + '</td>'; };
  const kv = function (ar, en, v, span) { return '<td class="c3k">' + ar + '<span class="en">' + en + '</span></td><td class="c3v"' + (span ? ' colspan="' + span + '"' : '') + '>' + v + '</td>'; };
  const main =
    '<table class="c3t"><tr><td>' + (L.sru ? '<img src="' + L.sru + '">' : '<b>جامعة سليمان الراجحي</b>') + '</td><td class="c3ttl"><b>نموذج إخلاء طرف</b><i>Employee Clearance Form</i></td></tr></table>' +
    '<div class="c3bar"></div>' +
    '<table class="c3strip"><tr>' +
      '<td class="rq">رقم الطلب · <span class="en">Request No.</span><b class="en">' + esc_(r.ReqID) + '</b></td>' +
      '<td>رمز النموذج · رقم التعديل<b><span class="en">' + esc_(r.FormRef || setting_('FORM_REF') || 'HR03P') + '</span> · ' + esc_(setting_('FORM_REVISION') || '') + '</b></td>' +
      '<td>تاريخ السريان · المراجعة<b><span class="en">' + esc_(setting_('FORM_EFFECTIVE') || '') + '</span> · ' + esc_(setting_('FORM_REVIEW') || '') + '</b></td>' +
      '<td class="' + stCls + '">الحالة · <span class="en">Status</span><b>' + stIcon + esc_(statusTxt) + '</b></td></tr></table>' +
    '<table class="band c3grid"><colgroup><col style="width:12%"><col style="width:22%"><col style="width:12%"><col style="width:21%"><col style="width:12%"><col style="width:21%"></colgroup>' +
      '<tr><th class="cap" colspan="6">بيانات الموظف وترك العمل / <span class="en">Employee &amp; Leaving Details</span></th></tr>' +
      '<tr>' + cell('اسم الموظف', 'Employee Name', '<span class="gnm">' + esc_(r.EmpName) + '</span>') + cell('الرقم الوظيفي', 'Emp No.', '<span class="en">' + esc_(r.EmpNo) + '</span>') + cell('الوظيفة', 'Job Title', esc_(r.JobTitle)) + '</tr>' +
      '<tr>' + (r.Section && r.Section !== r.Dept // the Section field was removed from the form (v3.5); older requests keep their section cell
        ? cell('الإدارة', 'Department', esc_(r.Dept), 3) + cell('القسم', 'Section', esc_(r.Section))
        : cell('الإدارة', 'Department', esc_(r.Dept), 5)) + '</tr>' +
      '<tr>' + cell('تاريخ التعيين', 'Joining Date', '<span class="en">' + esc_(d10_(r.JoiningDate) || '—') + '</span>') + cell('بدء إخلاء الطرف', 'Clearance Start', '<span class="en">' + esc_(d10_(r.ClearanceStartDate)) + '</span>') + cell('آخر يوم عمل', 'Last Work Day', '<span class="en">' + esc_(d10_(r.LastWorkDay)) + '</span>') + '</tr>' +
      '<tr>' + cell('سبب ترك العمل', 'Reason of Leaving', esc_(reasonTxt)) + cell('القائم بالأعمال', 'Acting Employee', esc_(r.ActingEmployee || '—')) + cell('البريد الجامعي / الشخصي', 'University / Personal Email', '<span class="en">' + esc_(r.EmpEmail || '—') + '</span>' + (r.EmpPersonalEmail ? '<small class="en" style="text-align:right">' + esc_(r.EmpPersonalEmail) + '</small>' : '')) + '</tr>' +
    '</table>' +
    '<table class="band green"><tr><th class="cap" colspan="6">إخلاء طرف الجهات / <span class="en">Departments Clearance</span> — مسار ' + esc_(modeShort) + '</th></tr>' +
    '<tr class="sub"><th>م</th><th>الإدارة · <span class="en">Dept</span></th><th>ملاحظات · <span class="en">Remarks</span></th><th>الموقّع · <span class="en">Signer</span></th><th>التاريخ · <span class="en">Date</span></th><th>التوقيع · <span class="en">Signature</span></th></tr>' + deptRows + '</table>' +
    '<table class="band blue fin"><tr><th class="cap" colspan="4">الاعتماد النهائي / <span class="en">Final Approval</span></th></tr>' +
    '<tr class="sub"><th></th><th>الموظف · <span class="en">Employee</span></th><th>المدير المالي · <span class="en">Finance Manager</span></th><th>مدير الموارد البشرية · <span class="en">HR Manager</span></th></tr>' +
    '<tr><td class="lbl">الاسم</td>' + fin.map(function (s) { return '<td class="who">' + finName(s) + '</td>'; }).join('') + '</tr>' +
    '<tr><td class="lbl"' + (stretch ? ' style="height:' + FIN_SIG + 'px"' : '') + '>التوقيع</td>' + fin.map(function (s) { return '<td class="sg">' + sigCell(s) + '</td>'; }).join('') + '</tr>' +
    '<tr><td class="lbl">التاريخ</td>' + fin.map(function (s) { return '<td class="dt">' + (s && s.Status === 'SIGNED' ? '<span class="en">' + d10_(s.SignedAt) + '</span>' + (hijri_(s.SignedAt) ? ' · ' + hijri_(s.SignedAt) : '') : '') + '</td>'; }).join('') + '</tr></table>' +
    (r.HRNotes ? '<table class="band grey notes"><tr><td><b>ملاحظات رأس المال البشري:</b> ' + esc_(r.HRNotes) + '</td></tr></table>' : '') +
    '<table class="foot"><tr><td>' + CONFIG.APP_TITLE + ' · v' + APP_VERSION + ' · ' + esc_(r.FormRef || 'HR03P') + '</td><td style="text-align:center">الحالة: ' + esc_(statusTxt) +
    '</td><td style="text-align:left">وثيقة إلكترونية — التواقيع موثقة بالحساب الجامعي والختم الزمني</td></tr></table>';
  return '<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><style>' + css + '</style></head><body class="' + fit + '">' +
    '<table class="pg"><tr><td class="side">' + (L.sideNote ? '<img src="' + L.sideNote + '" alt="">' : '') + '</td><td class="main">' + main + '</td></tr></table></body></html>';
}

/* ============================ Saved signatures ("توقيعي") — PIN-protected & encrypted ============================
 * - The saved signature is stored ENCRYPTED in the platform's private Drive folder (key derived from the user's PIN).
 * - The PIN itself is never stored: only a salted, iterated SHA-256 hash (+ a server-side pepper in Script Properties).
 * - Using or viewing the saved signature always needs the PIN. 5 wrong attempts lock it for 15 minutes and notify the owner.
 * - Forgot the PIN? Delete the saved signature and save a new one. */
const PIN_MIN = 4, PIN_MAX = 12, PIN_MAX_FAILS = 5, PIN_LOCK_MIN = 15, PIN_ITER = 1500;

function savedFolder_() {
  const root = DriveApp.getFolderById(CONFIG.ROOT_FOLDER_ID);
  const it = root.getFoldersByName('SavedSignatures - التواقيع المحفوظة');
  return it.hasNext() ? it.next() : root.createFolder('SavedSignatures - التواقيع المحفوظة');
}
function savedRec_(email) { return readAll_('SavedSignatures').find(function (x) { return lc_(x.Email) === email; }); }
function savedSigFileId_(email) { const r = savedRec_(email); return r && r.FileId ? r.FileId : ''; }
function pepper_() {
  const pr = PropertiesService.getScriptProperties();
  let v = pr.getProperty('PIN_PEPPER');
  if (!v) { v = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty('PIN_PEPPER', v); }
  return v;
}
function bytes_(str) { return Utilities.newBlob(String(str)).getBytes(); }
function hex_(b) { return b.map(function (x) { return ('0' + (x & 0xff).toString(16)).slice(-2); }).join(''); }
function unhex_(h) { const o = []; for (let i = 0; i < h.length; i += 2) { const v = parseInt(h.substr(i, 2), 16); o.push(v > 127 ? v - 256 : v); } return o; }
function randomBytes_(n) { let o = []; while (o.length < n) o = o.concat(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes_(Utilities.getUuid() + Date.now() + Math.random()))); return o.slice(0, n); }
/** Iterated, salted, peppered SHA-256 — label separates the verification hash from the encryption key. */
function kdf_(pin, saltHex, label) {
  let d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, bytes_(label + '|' + pepper_() + '|' + saltHex + '|' + pin));
  const salt = unhex_(saltHex);
  for (let i = 0; i < PIN_ITER; i++) d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, d.concat(salt));
  return d;
}
/** HMAC-SHA256 counter-mode stream cipher (nonce ‖ ciphertext ‖ 32-byte MAC). */
function xorStream_(data, key, nonce) {
  const out = new Array(data.length);
  for (let off = 0, ctr = 0; off < data.length; off += 32, ctr++) {
    const ks = Utilities.computeHmacSha256Signature(nonce.concat(bytes_('|' + ctr)), key);
    for (let j = 0; j < 32 && off + j < data.length; j++) out[off + j] = ((data[off + j] ^ ks[j]) << 24) >> 24;
  }
  return out;
}
function encrypt_(plain, key) {
  const nonce = randomBytes_(16), ct = xorStream_(plain, key, nonce);
  const mac = Utilities.computeHmacSha256Signature(nonce.concat(ct), key.concat(bytes_('mac')));
  return nonce.concat(ct, mac);
}
function decrypt_(blob, key) {
  const nonce = blob.slice(0, 16), ct = blob.slice(16, blob.length - 32), mac = blob.slice(blob.length - 32);
  const chk = Utilities.computeHmacSha256Signature(nonce.concat(ct), key.concat(bytes_('mac')));
  if (hex_(chk) !== hex_(mac)) throw new Error('تعذر فك تشفير التوقيع المحفوظ');
  return xorStream_(ct, key, nonce);
}
function checkPinFormat_(pin) {
  pin = String(pin || '');
  if (pin.length < PIN_MIN || pin.length > PIN_MAX) throw new Error('كلمة السر يجب أن تكون من ' + PIN_MIN + ' إلى ' + PIN_MAX + ' خانات');
  if (/^(.)\1+$/.test(pin)) throw new Error('كلمة السر ضعيفة: لا تستخدم خانة مكررة');
  if ('0123456789012345678909876543210'.indexOf(pin) > -1) throw new Error('كلمة السر ضعيفة: لا تستخدم أرقاماً متسلسلة');
  return pin;
}
function lockLeft_(r) { const t = r && r.LockedUntil ? new Date(String(r.LockedUntil).replace(' ', 'T') + '+03:00').getTime() - Date.now() : 0; return t > 0 ? Math.ceil(t / 60000) : 0; }
/** Verifies the PIN and returns the decrypted signature bytes. Counts failures and locks after PIN_MAX_FAILS. */
function unlockSaved_(email, pin) {
  const r = savedRec_(email);
  if (!r || !r.FileId) throw new Error('لا يوجد توقيع محفوظ لحسابك — احفظه من صفحة «توقيعي»');
  if (!r.PinHash) throw new Error('توقيعك المحفوظ غير محمي بكلمة سر — عيّن كلمة سر من صفحة «توقيعي» أولاً');
  const left = lockLeft_(r);
  if (left) throw new Error('التوقيع المحفوظ مقفل مؤقتاً بسبب محاولات خاطئة — حاول بعد ' + left + ' دقيقة');
  if (!pin) throw new Error('أدخل كلمة سر التوقيع المحفوظ');
  if (hex_(kdf_(String(pin), r.PinSalt, 'verify')) !== r.PinHash) {
    const n = (Number(r.FailCount) || 0) + 1;
    const lock = n >= PIN_MAX_FAILS;
    update_('SavedSignatures', r._row, { FailCount: lock ? 0 : n, LockedUntil: lock ? Utilities.formatDate(new Date(Date.now() + PIN_LOCK_MIN * 60000), CONFIG.TZ, "yyyy-MM-dd'T'HH:mm:ss") : '' });
    audit_('—', lock ? 'PIN_LOCKED' : 'PIN_FAIL', email, 'محاولة ' + n);
    if (lock) sendMail_(email, 'تنبيه أمني — قفل توقيعك المحفوظ', mailWrap_('قفل التوقيع المحفوظ مؤقتاً',
      '<p>أُدخلت كلمة سر خاطئة لتوقيعك المحفوظ ' + PIN_MAX_FAILS + ' مرات متتالية، فأُقفل لمدة ' + PIN_LOCK_MIN + ' دقيقة.</p><p>إن لم تكن أنت، غيّر كلمة السر من صفحة «توقيعي» أو احذف التوقيع المحفوظ، وأبلغ <b>' + CONFIG.SUPPORT_EMAIL + '</b>.</p>'));
    throw new Error(lock ? 'تم قفل التوقيع المحفوظ ' + PIN_LOCK_MIN + ' دقيقة بعد ' + PIN_MAX_FAILS + ' محاولات خاطئة' : 'كلمة السر غير صحيحة — المتبقي ' + (PIN_MAX_FAILS - n) + ' محاولات');
  }
  if (Number(r.FailCount) || r.LockedUntil) update_('SavedSignatures', r._row, { FailCount: 0, LockedUntil: '' });
  return { r: r, bytes: decrypt_(DriveApp.getFileById(r.FileId).getBlob().getBytes(), kdf_(String(pin), r.PinSalt, 'encrypt')) };
}
function storeEncrypted_(email, pngBytes, pin, existing) {
  const salt = hex_(randomBytes_(16));
  const enc = encrypt_(pngBytes, kdf_(pin, salt, 'encrypt'));
  const file = savedFolder_().createFile(Utilities.newBlob(enc, 'application/octet-stream', email + '.sig.enc'));
  const now = nowIso_(), patch = { FileId: file.getId(), UpdatedAt: now, PinHash: hex_(kdf_(pin, salt, 'verify')), PinSalt: salt, FailCount: 0, LockedUntil: '', PinSetAt: now };
  if (existing) { try { DriveApp.getFileById(existing.FileId).setTrashed(true); } catch (e) { } update_('SavedSignatures', existing._row, patch); }
  else append_('SavedSignatures', Object.assign({ Email: email, Name: nameOf_(email) }, patch));
}
function savedInfo_(email) {
  const r = savedRec_(email);
  return { has: !!(r && r.FileId), protected: !!(r && r.PinHash), lockedMin: lockLeft_(r), pinSetAt: r ? r.PinSetAt : '' };
}
function domainEmail_() { const e = currentEmail_(); if (!e || !isDomain_(e)) throw new Error('غير مصرح'); return e; }

/** Save (or replace) "my signature" — requires a new PIN (+ confirmation) and, when replacing a protected one, the current PIN. */
function saveMySignature(dataUrl, pin, pinConfirm, currentPin) {
  const email = domainEmail_();
  if (!/^data:image\/png;base64,/.test(dataUrl || '')) throw new Error('التوقيع غير صالح');
  if (dataUrl.length > 2800000) throw new Error('حجم صورة التوقيع كبير');
  checkPinFormat_(pin);
  if (String(pin) !== String(pinConfirm)) throw new Error('كلمة السر وتأكيدها غير متطابقين');
  const r = savedRec_(email);
  if (r && r.PinHash) unlockSaved_(email, currentPin);
  storeEncrypted_(email, Utilities.base64Decode(dataUrl.split(',')[1]), String(pin), r);
  audit_('—', r ? 'SIGNATURE_REPLACED' : 'SIGNATURE_SAVED', email, 'محمي بكلمة سر ومشفّر');
  return savedInfo_(email);
}
/** Protect an older saved signature (saved before v1.6, unencrypted) with a PIN. */
function protectMySignature(pin, pinConfirm) {
  const email = domainEmail_();
  const r = savedRec_(email);
  if (!r || !r.FileId) throw new Error('لا يوجد توقيع محفوظ');
  if (r.PinHash) throw new Error('توقيعك محمي بكلمة سر بالفعل');
  checkPinFormat_(pin);
  if (String(pin) !== String(pinConfirm)) throw new Error('كلمة السر وتأكيدها غير متطابقين');
  storeEncrypted_(email, DriveApp.getFileById(r.FileId).getBlob().getBytes(), String(pin), r);
  audit_('—', 'SIGNATURE_PROTECTED', email, '');
  return savedInfo_(email);
}
function changeMyPin(currentPin, pin, pinConfirm) {
  const email = domainEmail_();
  checkPinFormat_(pin);
  if (String(pin) !== String(pinConfirm)) throw new Error('كلمة السر وتأكيدها غير متطابقين');
  const u = unlockSaved_(email, currentPin);
  storeEncrypted_(email, u.bytes, String(pin), u.r);
  audit_('—', 'PIN_CHANGED', email, '');
  return savedInfo_(email);
}
/** Shows the saved signature only after the PIN is entered. */
function viewMySignature(pin) {
  const email = domainEmail_();
  return 'data:image/png;base64,' + Utilities.base64Encode(unlockSaved_(email, pin).bytes);
}
function getMySignature() { const email = domainEmail_(); return Object.assign({ email: email }, savedInfo_(email)); }
/** Delete — also the way to reset a forgotten PIN. */
function deleteMySignature() {
  const email = domainEmail_();
  const r = savedRec_(email);
  if (r) { try { DriveApp.getFileById(r.FileId).setTrashed(true); } catch (e) { } sh_('SavedSignatures').deleteRow(r._row); audit_('—', 'SIGNATURE_DELETED', email, ''); }
  return savedInfo_(email);
}

/* ============================ Admin ============================ */
function getAdminData() {
  const me = needPerm_(['users', 'settings']);
  return {
    users: me.perms.indexOf('users') > -1 ? readAll_('Users').map(strip_) : [],
    requests: me.perms.indexOf('users') > -1 ? readAll_('AccessRequests').filter(function (r) { return r.Status === 'PENDING'; }).map(strip_) : [],
    settings: me.perms.indexOf('settings') > -1 ? readAll_('Settings').map(strip_) : [],
    accessLog: me.perms.indexOf('settings') > -1 ? readAll_('AccessLog').slice(-150).reverse().map(strip_) : [],
    reminders: triggerInstalled_(), roleLabels: ROLE_LABELS
  };
}
function saveUser(u) {
  const me = needPerm_('users');
  const email = lc_(u && u.email);
  if (!isDomain_(email)) throw new Error('البريد يجب أن يكون @' + CONFIG.DOMAIN);
  if (!ROLE_PERMS[u.role]) throw new Error('دور غير صالح');
  const cur = userRec_(email), now = nowIso_();
  if (cur) update_('Users', cur._row, { Name: u.name || cur.Name, Role: u.role, Active: 'TRUE', Department: u.department || cur.Department, UpdatedAt: now, UpdatedBy: me.email });
  else append_('Users', { Email: email, Name: u.name || '', Role: u.role, Active: 'TRUE', AddedAt: now, Department: u.department || '', UpdatedAt: now, UpdatedBy: me.email });
  return getAdminData();
}
function removeUser(email) {
  needPerm_('users');
  email = lc_(email);
  if (email === CONFIG.OWNER) throw new Error('لا يمكن حذف المالك');
  const u = userRec_(email);
  if (u) sh_('Users').deleteRow(u._row);
  return getAdminData();
}
function decideAccessRequest(email, approve, role) {
  const me = needPerm_('users');
  email = lc_(email);
  const r = readAll_('AccessRequests').find(function (x) { return lc_(x.Email) === email && x.Status === 'PENDING'; });
  if (!r) throw new Error('لا يوجد طلب معلّق');
  update_('AccessRequests', r._row, { Status: approve ? 'APPROVED' : 'REJECTED', Role: approve ? role : '', DecidedBy: me.email, DecidedAt: nowIso_() });
  if (approve) saveUser({ email: email, role: role || 'Viewer' });
  return getAdminData();
}
function saveSetting(key, value) {
  needPerm_('settings');
  const s = readAll_('Settings').find(function (x) { return x.Key === key; });
  if (!s) throw new Error('إعداد غير معروف');
  update_('Settings', s._row, { Value: value });
  _settings = null;
  return getAdminData();
}

/* ============================ Mail ============================ */
function mailWrap_(title, inner) {
  return '<div dir="rtl" style="font-family:\'Khalid Art bold\',\'Khalid Art\',Tahoma,Arial;max-width:620px;margin:auto;border:1px solid #e3dcef;border-radius:6px;overflow:hidden">' +
    '<div style="background:linear-gradient(110deg,#501e8c,#4a1f8a,#2b3f9e);color:#fff;padding:16px 20px"><div style="font-size:12px;opacity:.85">جامعة سليمان الراجحي · منصة إخلاء الطرف · ITOC</div>' +
    '<div style="font-size:18px;font-weight:bold;margin-top:4px">' + esc_(title) + '</div></div>' +
    '<div style="padding:18px 20px;color:#241436;line-height:1.9">' + inner + '</div>' +
    '<div style="background:#3a1464;color:#d9cfee;font-size:11px;padding:10px 20px">' + CONFIG.APP_TITLE + ' · v' + APP_VERSION + ' · للدعم: ' + CONFIG.SUPPORT_EMAIL + '</div></div>';
}
function sendMail_(to, subject, html, attachments) {
  if (!to) return;
  const opts = { htmlBody: html, name: CONFIG.SENDER_NAME, attachments: attachments || [] };
  try { GmailApp.sendEmail(to, subject, 'يرجى عرض الرسالة بتنسيق HTML', Object.assign({ from: CONFIG.SENDER_ALIAS }, opts)); }
  catch (e) { try { MailApp.sendEmail(Object.assign({ to: to, subject: subject }, opts)); } catch (e2) { console.error('mail', e2); } }
}
