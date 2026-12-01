(() => {
  // js/core.js
  var GRADES = [
    { code: "M1", label: "\uC9111", year: 7 },
    { code: "M2", label: "\uC9112", year: 8 },
    { code: "M3", label: "\uC9113", year: 9 },
    { code: "H1", label: "\uACE01", year: 10 },
    { code: "H2", label: "\uACE02", year: 11 },
    { code: "H3", label: "\uACE03", year: 12 }
  ];
  var TYPES = [
    { code: "WORD", label: "\uB2E8\uC5B4" },
    { code: "PHRASE", label: "\uC219\uC5B4" },
    { code: "PHRASAL_VERB", label: "\uAD6C\uB3D9\uC0AC" }
  ];
  var LEVELS = [
    { code: "BASIC", label: "\uAE30\uCD08" },
    { code: "STANDARD", label: "\uD45C\uC900" },
    { code: "ADVANCED", label: "\uC2EC\uD654" }
  ];
  var STATUSES = {
    NEW: { code: "NEW", label: "\uC0C8 \uB2E8\uC5B4" },
    LEARNING: { code: "LEARNING", label: "\uD559\uC2B5 \uC911" },
    REVIEW: { code: "REVIEW", label: "\uBCF5\uC2B5 \uC911" },
    MASTERED: { code: "MASTERED", label: "\uC554\uAE30 \uC644\uB8CC" }
  };
  var QUESTION_TYPES = {
    FLASHCARD: { code: "FLASHCARD", label: "\uD50C\uB798\uC2DC\uCE74\uB4DC" },
    CHOICE_EN_TO_KO: { code: "CHOICE_EN_TO_KO", label: "\uC601\uC5B4 \u2192 \uD55C\uAE00" },
    CHOICE_KO_TO_EN: { code: "CHOICE_KO_TO_EN", label: "\uD55C\uAE00 \u2192 \uC601\uC5B4" },
    TYPING_EN: { code: "TYPING_EN", label: "\uC9C1\uC811 \uC785\uB825" }
  };
  var GOAL_OPTIONS = [5, 10, 15, 20];
  var NEW_LIMIT_OPTIONS = [5, 10, 15, 20, 30];
  var MAX_NAME_LENGTH = 20;
  var MAX_QUERY_LENGTH = 80;
  var MAX_ANSWER_LENGTH = 80;
  var REVIEW_DAYS = [1, 3, 7, 14, 30];
  var REVIEW_FROM_STEP = 2;
  var LAPSE_DELAY_MINUTES = 10;
  var REVIEW_FLOOD_FACTOR = 2;
  var STORAGE_KEY = "vocabloom.web.state.v1";
  var SEED_VERSION = 8;
  var BUILTIN_DECK_DEFS = [
    { key: "builtin:grade:M1", name: "\uC9111 \uB2E8\uC5B4", description: "\uC9111 \uC218\uC900\uC758 \uAE30\uBCF8 \uB2E8\uC5B4 \uBAA8\uC74C\uC785\uB2C8\uB2E4.", grade: "M1", type: "WORD", order: 0, tone: "tint-lavender" },
    { key: "builtin:grade:M2", name: "\uC9112 \uB2E8\uC5B4", description: "\uC9112 \uC218\uC900\uC758 \uAE30\uBCF8 \uB2E8\uC5B4 \uBAA8\uC74C\uC785\uB2C8\uB2E4.", grade: "M2", type: "WORD", order: 1, tone: "tint-mint" },
    { key: "builtin:grade:M3", name: "\uC9113 \uB2E8\uC5B4", description: "\uC9113 \uC218\uC900\uC758 \uAE30\uBCF8 \uB2E8\uC5B4 \uBAA8\uC74C\uC785\uB2C8\uB2E4.", grade: "M3", type: "WORD", order: 2, tone: "tint-pink" },
    { key: "builtin:type:PHRASE", name: "\uC219\uC5B4 \uBAA8\uC74C", description: "\uB450 \uB2E8\uC5B4 \uC774\uC0C1\uC774 \uD568\uAED8 \uC4F0\uC5EC \uD2B9\uBCC4\uD55C \uB73B\uC744 \uB9CC\uB4DC\uB294 \uD45C\uD604\uC785\uB2C8\uB2E4.", grade: null, type: "PHRASE", order: 4, tone: "tint-sky" },
    { key: "builtin:theme:ly_s", name: "-ly,-s \uD63C\uB3D9\uC5B4\uD718", description: "-ly/-s\uAC00 \uBD99\uC5B4 \uB73B\uC774 \uB2EC\uB77C\uC9C0\uB294 \uB2E8\uC5B4\uB97C \uC9DD\uC73C\uB85C \uC775\uD799\uB2C8\uB2E4.", grade: null, type: "WORD", theme: "ly_s", order: 5, tone: "tint-peach" },
    { key: "builtin:theme:affix", name: "\uC811\uC0AC \uD63C\uB3D9\uC5B4\uD718", description: "\uC811\uC0AC\uC5D0 \uB530\uB77C \uB73B\uC774 \uB2EC\uB77C\uC9C0\uB294 \uB2E8\uC5B4\uB97C \uD568\uAED8 \uC775\uD799\uB2C8\uB2E4.", grade: null, type: "WORD", theme: "affix", order: 6, tone: "tint-lemon" },
    { key: "builtin:theme:spelling", name: "\uCCA0\uC790 \uD63C\uB3D9\uC5B4\uD718", description: "\uCCA0\uC790\uAC00 \uBE44\uC2B7\uD574 \uD5F7\uAC08\uB9AC\uB294 \uB2E8\uC5B4\uB97C \uD568\uAED8 \uC775\uD799\uB2C8\uB2E4.", grade: null, type: "WORD", theme: "spelling", order: 7, tone: "tint-aqua" },
    { key: "builtin:grade:H1", name: "\uACE01 \uB2E8\uC5B4", description: "\uACE01 \uC218\uC900\uC758 \uAE30\uBCF8 \uB2E8\uC5B4 \uBAA8\uC74C\uC785\uB2C8\uB2E4.", grade: "H1", type: "WORD", order: 8, tone: "tint-lavender" },
    { key: "builtin:grade:H2", name: "\uACE02 \uB2E8\uC5B4", description: "\uACE02 \uC218\uC900\uC758 \uAE30\uBCF8 \uB2E8\uC5B4 \uBAA8\uC74C\uC785\uB2C8\uB2E4.", grade: "H2", type: "WORD", order: 9, tone: "tint-mint" },
    { key: "builtin:grade:H3", name: "\uACE03 \uB2E8\uC5B4", description: "\uACE03 \uC218\uC900\uC758 \uAE30\uBCF8 \uB2E8\uC5B4 \uBAA8\uC74C\uC785\uB2C8\uB2E4.", grade: "H3", type: "WORD", order: 10, tone: "tint-pink" },
    { key: "builtin:type:PHRASAL_VERB", name: "\uAD6C\uB3D9\uC0AC \uBAA8\uC74C", description: "\uB3D9\uC0AC\uC640 \uC804\uCE58\uC0AC\xB7\uBD80\uC0AC\uAC00 \uACB0\uD569\uD574 \uC0C8 \uB73B\uC744 \uB9CC\uB4DC\uB294 \uD45C\uD604\uC785\uB2C8\uB2E4.", grade: null, type: "PHRASAL_VERB", order: 3, tone: "tint-violet" }
  ];
  function escapeHtml(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function escapeAttr(value) {
    return escapeHtml(value).replace(/`/g, "&#96;");
  }
  function grade(code) {
    return GRADES.find((g) => g.code === code) || GRADES[0];
  }
  function gradeLabel(code) {
    return grade(code).label;
  }
  function schoolYear(code) {
    return grade(code).year;
  }
  function typeLabel(code) {
    return (TYPES.find((t) => t.code === code) || TYPES[0]).label;
  }
  function levelLabel(code) {
    return (LEVELS.find((l) => l.code === code) || LEVELS[1]).label;
  }
  function levelOrdinal(code) {
    return Math.max(0, LEVELS.findIndex((l) => l.code === code));
  }
  function statusLabel(code) {
    return (STATUSES[code] || STATUSES.NEW).label;
  }
  function questionTypeLabel(code) {
    return (QUESTION_TYPES[code] || QUESTION_TYPES.CHOICE_EN_TO_KO).label;
  }
  function percent(correct, total) {
    return total <= 0 ? 0 : Math.round(correct * 100 / total);
  }
  var EDGE_PUNCTUATION = /* @__PURE__ */ new Set([
    " ",
    ".",
    ",",
    "!",
    "?",
    ";",
    ":",
    '"',
    "'",
    "(",
    ")",
    "[",
    "]",
    "{",
    "}",
    "<",
    ">",
    "\u201C",
    "\u201D",
    "\u2018",
    "\u2019",
    "\u2026",
    "\xB7",
    "~",
    "\u2014",
    "\u2013"
  ]);
  function normalize(raw) {
    if (raw == null) return "";
    let value = String(raw).trim();
    if (!value) return "";
    value = value.replace(/\u2018/g, "'").replace(/\u2019/g, "'").replace(/\u02BC/g, "'").replace(/\u02BB/g, "'").replace(/`/g, "'").replace(/\u2013/g, "-").replace(/\u2014/g, "-").replace(/\u00A0/g, " ").replace(/\u3000/g, " ");
    value = value.replace(/\s+/g, " ");
    value = value.toLowerCase();
    let start = 0;
    let end = value.length;
    while (start < end && EDGE_PUNCTUATION.has(value[start])) start++;
    while (end > start && EDGE_PUNCTUATION.has(value[end - 1])) end--;
    value = value.slice(start, end);
    return value.replace(/\s+/g, " ").trim();
  }
  function looseKey(raw) {
    return normalize(raw).replace(/\s+/g, "");
  }
  function startOfDay(ms = Date.now()) {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  function endOfDay(ms = Date.now()) {
    const d = new Date(ms);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  function dayKey(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function relativeLabel(fromMillis, nowMillis = Date.now()) {
    const diff = Math.max(0, nowMillis - fromMillis);
    const minutes = Math.floor(diff / 6e4);
    const hours = Math.floor(diff / 36e5);
    const days = Math.floor(diff / 864e5);
    if (minutes < 1) return "\uBC29\uAE08 \uC804";
    if (minutes < 60) return `${minutes}\uBD84 \uC804`;
    if (hours < 24) return `${hours}\uC2DC\uAC04 \uC804`;
    if (days < 30) return `${days}\uC77C \uC804`;
    return `${Math.floor(days / 30)}\uAC1C\uC6D4 \uC804`;
  }
  function dueLabel(dueAt, now = Date.now()) {
    if (!dueAt) return "\uC608\uC815 \uC5C6\uC74C";
    const diff = dueAt - now;
    if (diff <= 0) return "\uC9C0\uAE08 \uBCF5\uC2B5";
    const minutes = Math.ceil(diff / 6e4);
    if (minutes < 60) return `${minutes}\uBD84 \uD6C4`;
    const hours = Math.ceil(diff / 36e5);
    if (hours < 24) return `${hours}\uC2DC\uAC04 \uD6C4`;
    return `${Math.ceil(diff / 864e5)}\uC77C \uD6C4`;
  }
  function uid(prefix = "u") {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }
  var PATHS = {
    home: '<path d="M3.2 10.7 12 3.8l8.8 6.9"/><path d="M5.4 9.4V20h13.2V9.4"/><path d="M9.5 20v-5.6h5V20"/>',
    book: '<path d="M4 5.2c2.3-.9 4.6-.9 6.9.2v13.2c-2.3-1.1-4.6-1.1-6.9-.2V5.2Z"/><path d="M20 5.2c-2.3-.9-4.6-.9-6.9.2v13.2c2.3-1.1 4.6-1.1 6.9-.2V5.2Z"/><path d="M13.1 5.4v13.2"/>',
    test: '<rect x="5" y="3.5" width="14" height="17" rx="3"/><path d="M9 3.5h6v3H9z"/><path d="m8.6 12.3 2 2 4.7-4.7"/><path d="M8.7 17.2h6.6"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M3 20h18"/>',
    search: '<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 4.2 4.2"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    back: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
    next: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    volume: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z"/><path d="M15.3 9.2a4 4 0 0 1 0 5.6"/><path d="M17.8 6.7a7.5 7.5 0 0 1 0 10.6"/>',
    volumeOff: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z"/><path d="m16 10 4 4"/><path d="m20 10-4 4"/>',
    heart: '<path d="M20.4 5.9a5 5 0 0 0-7.1 0L12 7.2l-1.3-1.3a5 5 0 0 0-7.1 7.1L12 21l8.4-8a5 5 0 0 0 0-7.1Z"/>',
    edit: '<path d="M4 20h4.2L19 9.2 14.8 5 4 15.8V20Z"/><path d="m13.4 6.4 3.8 3.8"/>',
    trash: '<path d="M4 7h16"/><path d="M9.5 7V4.5h5V7"/><path d="m6.5 7 .9 13h9.2l.9-13"/><path d="M10 11v5.5"/><path d="M14 11v5.5"/>',
    close: '<path d="m6 6 12 12"/><path d="m18 6-12 12"/>',
    check: '<path d="m5 12.5 4.6 4.5L19 6.5"/>',
    clock: '<circle cx="12" cy="12" r="8.7"/><path d="M12 7.3V12l3.2 2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.4 6.4"/><path d="M20 4v7h-7"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    settings: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4v-.2a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    filter: '<path d="M3.5 5.5h17L14 13v6.5l-4-2V13L3.5 5.5Z"/>',
    sort: '<path d="M7 4v16"/><path d="m3.7 16.7 3.3 3.3 3.3-3.3"/><path d="M17 20V4"/><path d="m13.7 7.3 3.3-3.3 3.3 3.3"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1"/>',
    bell: '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M9.5 19a2.6 2.6 0 0 0 5 0"/>',
    info: '<circle cx="12" cy="12" r="8.8"/><path d="M12 10.7V17"/><circle cx="12" cy="7.6" r="1"/>',
    sparkle: '<path d="m12 3 1.6 5.1L19 10l-5.4 1.9L12 17l-1.6-5.1L5 10l5.4-1.9L12 3Z"/><path d="m18.5 15 .8 2.4 2.4.8-2.4.8-.8 2.4-.8-2.4-2.4-.8 2.4-.8.8-2.4Z"/>',
    play: '<path d="M8 5.5v13L19 12 8 5.5Z"/>',
    flip: '<rect x="3.3" y="6" width="12" height="12" rx="2.2"/><path d="M8.3 3.2H19a1.8 1.8 0 0 1 1.8 1.8v10.8"/>',
    flame: '<path d="M13.4 3.2c.6 3.2-2.2 4.3-3.4 6.5-.8 1.5-.6 3 .6 4 .2-1.7 1.3-2.7 2.4-3.7 0 2 1.2 2.8 2.1 3.9.8 1 .9 2.3.2 3.4A6 6 0 0 1 6.6 13c0-3.2 2-5.4 4-6.8 1.5-1.1 2.4-2 2.8-3Z"/>',
    calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M8 3.5v4"/><path d="M16 3.5v4"/><path d="M3.5 10h17"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0V4Z"/><path d="M8 6H5.2v2.3A3.7 3.7 0 0 0 8.9 12"/><path d="M16 6h2.8v2.3A3.7 3.7 0 0 1 15.1 12"/><path d="M12 13v4"/><path d="M8.5 20h7"/><path d="M9.5 20v-3h5v3"/>',
    warn: '<path d="M12 3.8 21 20H3L12 3.8Z"/><path d="M12 9.3v4.4"/><circle cx="12" cy="16.8" r=".9"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.3 20a7.7 7.7 0 0 1 15.4 0"/>',
    eye: '<path d="M2.8 12S6.2 5.8 12 5.8 21.2 12 21.2 12 17.8 18.2 12 18.2 2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>',
    eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5.8 0 9.2 6 9.2 6a17 17 0 0 1-3.2 3.9"/><path d="M6.4 7.5A17.6 17.6 0 0 0 2.8 12s3.4 6 9.2 6a9.3 9.3 0 0 0 4.1-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    arrowUp: '<path d="M12 19V5"/><path d="m6 11 6-6 6 6"/>',
    arrowDown: '<path d="M12 5v14"/><path d="m18 13-6 6-6-6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4.5 20h15"/>',
    list: '<path d="M8 6h12"/><path d="M8 12h12"/><path d="M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    grid: '<rect x="4" y="4" width="6.2" height="6.2" rx="1.4"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1.4"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1.4"/><rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1.4"/>',
    star: '<path d="m12 3.8 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.5l5.4-.8L12 3.8Z"/>',
    bookOpen: '<path d="M12 6.2C10.3 4.9 8.2 4.2 5.3 4.4v13.4c2.9-.2 5 .5 6.7 1.8 1.7-1.3 3.8-2 6.7-1.8V4.4c-2.9-.2-5 .5-6.7 1.8Z"/><path d="M12 6.2v13.4"/>'
  };
  function icon(name, size = 20, extraClass = "") {
    const path = PATHS[name] || PATHS.info;
    return `<svg class="ico ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
  }

  // js/store.js
  var GRADED_CYCLE = ["CHOICE_EN_TO_KO", "CHOICE_KO_TO_EN", "TYPING_EN"];
  var CHOICE_COUNT = 4;
  function defaultState() {
    return {
      version: 1,
      prefs: {
        onboardingCompleted: false,
        userName: "",
        studentGender: "FEMALE",
        gradeLevel: "M1",
        dailyGoal: 10,
        dailyNewLimit: 10,
        includeWords: true,
        includePhrases: true,
        includePhrasalVerbs: true,
        ttsEnabled: true,
        dailyReminderEnabled: false,
        dailyReminderHour: 20,
        dailyReminderMinute: 0,
        reminderDays: [1, 2, 3, 4, 5, 6, 7],
        reminderSchedule: {
          1: "20:00",
          2: "20:00",
          3: "20:00",
          4: "20:00",
          5: "20:00",
          6: "20:00",
          7: "20:00"
        },
        reminderLastFiredDay: "",
        seedVersion: SEED_VERSION,
        acknowledgedGradeCompletions: []
      },
      progress: {},
      answers: [],
      sessions: [],
      nextSessionId: 1,
      nextAnswerId: 1,
      favorites: [],
      userWords: [],
      userDecks: [],
      senseOverrides: {},
      ui: {
        libraryTab: 0,
        libraryGrade: null,
        testGrade: null,
        testCount: null
      }
    };
  }
  function mergedState(raw) {
    const base = defaultState();
    if (!raw || typeof raw !== "object") return base;
    return {
      ...base,
      ...raw,
      version: 1,
      prefs: { ...base.prefs, ...raw.prefs || {} },
      progress: raw.progress || {},
      answers: Array.isArray(raw.answers) ? raw.answers : [],
      sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
      favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
      userWords: Array.isArray(raw.userWords) ? raw.userWords : [],
      userDecks: Array.isArray(raw.userDecks) ? raw.userDecks : [],
      senseOverrides: raw.senseOverrides || {},
      ui: { ...base.ui, ...raw.ui || {} },
      nextSessionId: Number(raw.nextSessionId) || 1,
      nextAnswerId: Number(raw.nextAnswerId) || 1
    };
  }
  var Store = class {
    constructor() {
      this.data = null;
      this.entries = [];
      this.userEntries = [];
      this.allWords = [];
      this.byId = /* @__PURE__ */ new Map();
      this.decks = [];
      this.builtInById = /* @__PURE__ */ new Map();
      this.state = defaultState();
      this.version = 0;
      this.questionCache = null;
      this.indexCache = null;
      this.listeners = /* @__PURE__ */ new Set();
      this.lastSaveError = null;
    }
    async init() {
      if (globalThis.__VOCABLOOM_DATA__) {
        this.data = globalThis.__VOCABLOOM_DATA__;
      } else {
        const response = await fetch("./data/vocabulary.json", { cache: "no-cache" });
        if (!response.ok) throw new Error(`\uB2E8\uC5B4 \uB370\uC774\uD130\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 (${response.status})`);
        this.data = await response.json();
      }
      this.entries = (this.data.entries || []).map((entry, index) => this.normalizeEntry(entry, index));
      this.loadState();
      this.rebuildWords();
      return this;
    }
    normalizeEntry(raw, index) {
      return {
        id: String(raw.id),
        term: String(raw.term || ""),
        meaning: String(raw.meaning || ""),
        type: raw.type || "WORD",
        grade: raw.grade || "M1",
        level: raw.level || "STANDARD",
        pos: raw.pos || "",
        ipa: raw.ipa || "",
        example: raw.example || "",
        exampleKo: raw.exampleKo || "",
        source: raw.source || "BUNDLED_SAMPLE",
        order: Number.isFinite(raw.order) ? raw.order : index,
        senses: Array.isArray(raw.senses) ? raw.senses : [],
        n: index + 1,
        isUser: false
      };
    }
    loadState() {
      var _a;
      let raw = null;
      try {
        raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      } catch {
        raw = null;
      }
      this.state = mergedState(raw);
      const legacyTime = `${String(this.state.prefs.dailyReminderHour ?? 20).padStart(2, "0")}:${String(this.state.prefs.dailyReminderMinute ?? 0).padStart(2, "0")}`;
      const legacyDays = Array.isArray(this.state.prefs.reminderDays) ? this.state.prefs.reminderDays : [1, 2, 3, 4, 5, 6, 7];
      const savedSchedule = (_a = raw == null ? void 0 : raw.prefs) == null ? void 0 : _a.reminderSchedule;
      const validTime = (value) => typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
      this.state.prefs.reminderSchedule = Object.fromEntries(
        [1, 2, 3, 4, 5, 6, 7].map((day) => {
          if (savedSchedule && Object.prototype.hasOwnProperty.call(savedSchedule, day)) {
            return [day, validTime(savedSchedule[day]) ? savedSchedule[day] : null];
          }
          return [day, legacyDays.includes(day) ? legacyTime : null];
        })
      );
      this.state.prefs.seedVersion = SEED_VERSION;
      this.state.prefs.gradeLevel = grade(this.state.prefs.gradeLevel).code;
      this.state.prefs.dailyGoal = GOAL_OPTIONS.includes(Number(this.state.prefs.dailyGoal)) ? Number(this.state.prefs.dailyGoal) : 10;
      this.state.prefs.dailyNewLimit = clamp(Number(this.state.prefs.dailyNewLimit) || 10, 1, 50);
      const maxSession = Math.max(0, ...this.state.sessions.map((s) => Number(s.id) || 0));
      this.state.nextSessionId = Math.max(Number(this.state.nextSessionId) || 1, maxSession + 1);
      const maxAnswer = Math.max(0, ...this.state.answers.map((a) => Number(a.id) || 0));
      this.state.nextAnswerId = Math.max(Number(this.state.nextAnswerId) || 1, maxAnswer + 1);
    }
    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
        this.lastSaveError = null;
        return true;
      } catch (error) {
        this.lastSaveError = error;
        return false;
      }
    }
    subscribe(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }
    emit() {
      this.listeners.forEach((fn) => {
        try {
          fn(this);
        } catch {
        }
      });
    }
    /* ------------------------------------------------------------ words */
    rebuildWords() {
      this.userEntries = this.state.userWords.map((word2, index) => ({
        ...word2,
        id: String(word2.id),
        isUser: true,
        senses: Array.isArray(word2.senses) ? word2.senses : [],
        n: 1e5 + index
      }));
      this.allWords = [...this.entries, ...this.userEntries];
      this.byId = new Map(this.allWords.map((word2) => [word2.id, word2]));
      this.version += 1;
      this.questionCache = null;
      this.indexCache = null;
      this.buildDecks();
    }
    buildDecks() {
      var _a;
      const themes = ((_a = this.data) == null ? void 0 : _a.themes) || {};
      const builtIns = BUILTIN_DECK_DEFS.map((def) => {
        let ids = [];
        if (def.grade) {
          ids = this.entries.filter((word2) => word2.type === "WORD" && word2.grade === def.grade).sort((a, b) => a.order - b.order || a.term.toLowerCase().localeCompare(b.term.toLowerCase()) || a.n - b.n).map((word2) => word2.id);
        } else if (def.theme) {
          const terms = new Set((themes[def.theme] || []).map((term) => normalize(term)));
          ids = this.entries.filter((word2) => terms.has(normalize(word2.term))).sort((a, b) => a.order - b.order || a.n - b.n).map((word2) => word2.id);
        } else if (def.type) {
          ids = this.entries.filter((word2) => word2.type === def.type).map((word2) => word2.id);
        }
        return {
          id: def.key,
          builtInKey: def.key,
          name: def.name,
          description: def.description,
          type: "BUILT_IN",
          gradeLevel: def.grade || null,
          vocabularyType: def.type || null,
          words: ids,
          vocabCount: ids.length,
          order: def.order,
          tone: def.tone
        };
      });
      const userDecks = this.state.userDecks.map((deck2) => ({
        id: String(deck2.id),
        name: deck2.name,
        description: deck2.description || "",
        type: "USER",
        gradeLevel: null,
        vocabularyType: null,
        words: (deck2.wordIds || []).filter((id) => this.byId.has(String(id))).map(String),
        vocabCount: (deck2.wordIds || []).filter((id) => this.byId.has(String(id))).length,
        createdAt: deck2.createdAt,
        updatedAt: deck2.updatedAt,
        tone: "tint-mint"
      }));
      this.decks = [...userDecks, ...builtIns];
      this.builtInById = new Map(builtIns.map((deck2) => [deck2.id, deck2]));
    }
    getWord(id) {
      return this.byId.get(String(id)) || null;
    }
    allWordsSorted() {
      return [...this.allWords].sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase()) || a.n - b.n);
    }
    userWordLimitReached() {
      return false;
    }
    createUserWord(fields) {
      const id = `user:${uid("w")}`;
      const term = String(fields.term || "").trim();
      const meaning = String(fields.meaning || "").trim();
      const now = Date.now();
      const word2 = {
        id,
        term,
        meaning,
        type: fields.type || "WORD",
        grade: fields.grade || "M1",
        level: fields.level || "STANDARD",
        pos: fields.pos || "",
        ipa: fields.ipa || "",
        example: fields.example || "",
        exampleKo: fields.exampleKo || "",
        source: "USER_CREATED",
        order: 9e5 + this.state.userWords.length,
        createdAt: now,
        senses: [{
          key: `user:${id}:original`,
          pos: fields.pos || "",
          meaning,
          stage: "UNCLASSIFIED",
          priority: 1,
          source: "\uB0B4\uAC00 \uCD94\uAC00",
          verified: "USER"
        }]
      };
      this.state.userWords.push(word2);
      this.rebuildWords();
      this.save();
      this.emit();
      return this.getWord(id);
    }
    updateUserWord(id, fields) {
      const index = this.state.userWords.findIndex((word2) => String(word2.id) === String(id));
      if (index < 0) return false;
      const current = this.state.userWords[index];
      const next = {
        ...current,
        term: String(fields.term || current.term).trim(),
        meaning: String(fields.meaning || current.meaning).trim(),
        type: fields.type || current.type,
        grade: fields.grade || current.grade,
        level: fields.level || current.level,
        pos: fields.pos ?? current.pos,
        ipa: fields.ipa ?? current.ipa,
        example: fields.example ?? current.example,
        exampleKo: fields.exampleKo ?? current.exampleKo,
        senses: [{
          key: `user:${current.id}:original`,
          pos: fields.pos ?? current.pos,
          meaning: String(fields.meaning || current.meaning).trim(),
          stage: "UNCLASSIFIED",
          priority: 1,
          source: "\uB0B4\uAC00 \uCD94\uAC00",
          verified: "USER"
        }]
      };
      this.state.userWords[index] = next;
      delete this.state.senseOverrides[String(id)];
      this.rebuildWords();
      this.save();
      this.emit();
      return true;
    }
    deleteUserWord(id) {
      const key = String(id);
      this.state.userWords = this.state.userWords.filter((word2) => String(word2.id) !== key);
      this.state.userDecks = this.state.userDecks.map((deck2) => ({
        ...deck2,
        wordIds: (deck2.wordIds || []).filter((wordId) => String(wordId) !== key)
      }));
      this.state.favorites = this.state.favorites.filter((wordId) => String(wordId) !== key);
      delete this.state.senseOverrides[key];
      this.rebuildWords();
      this.save();
      this.emit();
      return true;
    }
    /* ------------------------------------------------------------ decks */
    getDeck(id) {
      return this.decks.find((deck2) => deck2.id === String(id)) || null;
    }
    getDeckWords(deck2) {
      var _a;
      if (!deck2) return [];
      if (deck2.type === "USER") return deck2.words.map((id) => this.getWord(id)).filter(Boolean);
      if ((_a = deck2.builtInKey) == null ? void 0 : _a.startsWith("builtin:theme:")) return deck2.words.map((id) => this.getWord(id)).filter(Boolean);
      if (deck2.gradeLevel) {
        return deck2.words.map((id) => this.getWord(id)).filter(Boolean);
      }
      return deck2.words.map((id) => this.getWord(id)).filter(Boolean);
    }
    deckStats(deck2) {
      const words = this.getDeckWords(deck2);
      let mastered = 0;
      let started = 0;
      for (const word2 of words) {
        const progress = this.state.progress[word2.id];
        if (!progress) continue;
        if (progress.status !== "NEW") started += 1;
        if (progress.status === "MASTERED") mastered += 1;
      }
      return {
        total: words.length,
        mastered,
        started,
        percent: words.length ? Math.round(mastered * 100 / words.length) : 0
      };
    }
    userDecks() {
      return this.decks.filter((deck2) => deck2.type === "USER");
    }
    builtInDecks() {
      return this.decks.filter((deck2) => deck2.type === "BUILT_IN").sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
    }
    createDeck(name, description) {
      const now = Date.now();
      const deck2 = {
        id: `deck:${uid("d")}`,
        name: String(name || "").trim(),
        description: String(description || "").trim(),
        wordIds: [],
        createdAt: now,
        updatedAt: now
      };
      this.state.userDecks.unshift(deck2);
      this.rebuildWords();
      this.save();
      this.emit();
      return this.getDeck(deck2.id);
    }
    updateDeck(id, name, description) {
      const deck2 = this.state.userDecks.find((item) => String(item.id) === String(id));
      if (!deck2) return false;
      deck2.name = String(name || deck2.name).trim();
      deck2.description = String(description || "").trim();
      deck2.updatedAt = Date.now();
      this.rebuildWords();
      this.save();
      this.emit();
      return true;
    }
    deleteDeck(id) {
      const key = String(id);
      this.state.userDecks = this.state.userDecks.filter((deck2) => String(deck2.id) !== key);
      this.rebuildWords();
      this.save();
      this.emit();
      return true;
    }
    addWordToDeck(deckId, wordId) {
      const deck2 = this.state.userDecks.find((item) => String(item.id) === String(deckId));
      if (!deck2 || !this.byId.has(String(wordId))) return false;
      if (!deck2.wordIds.includes(String(wordId))) deck2.wordIds.push(String(wordId));
      deck2.updatedAt = Date.now();
      this.rebuildWords();
      this.save();
      this.emit();
      return true;
    }
    removeWordFromDeck(deckId, wordId) {
      const deck2 = this.state.userDecks.find((item) => String(item.id) === String(deckId));
      if (!deck2) return false;
      deck2.wordIds = deck2.wordIds.filter((id) => String(id) !== String(wordId));
      deck2.updatedAt = Date.now();
      this.rebuildWords();
      this.save();
      this.emit();
      return true;
    }
    /* ------------------------------------------------------------ prefs */
    get prefs() {
      return this.state.prefs;
    }
    updatePrefs(patch) {
      this.state.prefs = { ...this.state.prefs, ...patch };
      this.state.prefs.gradeLevel = grade(this.state.prefs.gradeLevel).code;
      this.state.prefs.userName = String(this.state.prefs.userName || "").slice(0, MAX_NAME_LENGTH);
      this.save();
      this.emit();
    }
    setUserName(name) {
      const value = String(name || "").replace(/\n/g, " ").trim().slice(0, MAX_NAME_LENGTH);
      if (!value) return false;
      this.updatePrefs({ userName: value });
      return true;
    }
    resetProfileOnboarding() {
      this.updatePrefs({ onboardingCompleted: false, userName: "", studentGender: "FEMALE" });
    }
    activeTypes() {
      const prefs = this.state.prefs;
      const types = [];
      if (prefs.includeWords) types.push("WORD");
      if (prefs.includePhrases) types.push("PHRASE");
      if (prefs.includePhrasalVerbs) types.push("PHRASAL_VERB");
      return types.length ? types : ["WORD"];
    }
    studyGradeLevels() {
      var _a, _b, _c;
      const year = schoolYear(this.state.prefs.gradeLevel);
      return new Set(((_c = (_b = (_a = this.data) == null ? void 0 : _a.meta) == null ? void 0 : _b.grades) == null ? void 0 : _c.filter((code) => schoolYear(code) <= year)) || ["M1"]);
    }
    /* ------------------------------------------------------------ favorites */
    isFavorite(id) {
      return this.state.favorites.includes(String(id));
    }
    toggleFavorite(id) {
      const key = String(id);
      const index = this.state.favorites.indexOf(key);
      if (index >= 0) this.state.favorites.splice(index, 1);
      else this.state.favorites.push(key);
      this.save();
      this.emit();
      return index < 0;
    }
    /* ------------------------------------------------------------ senses */
    baseSenses(word2) {
      if (word2.senses && word2.senses.length) return word2.senses;
      return [{
        key: `${word2.id}:original`,
        pos: word2.pos || "",
        meaning: word2.meaning,
        stage: "UNCLASSIFIED",
        priority: 1,
        source: word2.source === "USER_CREATED" ? "\uB0B4\uAC00 \uCD94\uAC00" : "\uAE30\uBCF8 \uB370\uC774\uD130",
        verified: word2.source === "USER_CREATED" ? "USER" : "PENDING"
      }];
    }
    getSenses(wordId) {
      const id = String(wordId);
      const word2 = this.getWord(id);
      if (!word2) return [];
      if (this.state.senseOverrides[id]) {
        return this.state.senseOverrides[id].map((sense) => ({ ...sense }));
      }
      return this.baseSenses(word2).map((sense, index) => ({
        ...sense,
        key: sense.key || `${id}:original:${index}`,
        origin: sense.origin || "SEED",
        originalMeaning: sense.originalMeaning ?? sense.meaning,
        hidden: Boolean(sense.hidden),
        isModified: Boolean(sense.isModified)
      }));
    }
    visibleSenses(wordId) {
      return this.getSenses(wordId).filter((sense) => !sense.hidden);
    }
    ensureOverride(wordId) {
      const id = String(wordId);
      const word2 = this.getWord(id);
      if (!word2) return null;
      if (!this.state.senseOverrides[id]) {
        this.state.senseOverrides[id] = this.baseSenses(word2).map((sense, index) => ({
          ...sense,
          key: sense.key || `${id}:original:${index}`,
          origin: "SEED",
          originalMeaning: sense.meaning,
          hidden: false,
          isModified: false,
          priority: Number(sense.priority) || index + 1
        }));
      }
      return this.state.senseOverrides[id];
    }
    hasSenseOverride(wordId) {
      return Boolean(this.state.senseOverrides[String(wordId)]);
    }
    saveSense(wordId, key, meaning, pos) {
      const id = String(wordId);
      const senses = this.ensureOverride(id);
      if (!senses) return false;
      const cleanMeaning = String(meaning || "").trim();
      const cleanPos = String(pos || "").trim();
      if (!cleanMeaning || !cleanPos) return false;
      if (key) {
        const sense = senses.find((item) => item.key === key);
        if (!sense) return false;
        sense.meaning = cleanMeaning;
        sense.pos = cleanPos;
        sense.isModified = true;
      } else {
        const maxPriority = Math.max(0, ...senses.map((item) => Number(item.priority) || 0));
        senses.push({
          key: `user:${uid("sense")}`,
          pos: cleanPos,
          meaning: cleanMeaning,
          stage: "UNCLASSIFIED",
          priority: maxPriority + 1,
          source: "\uB0B4\uAC00 \uCD94\uAC00",
          verified: "USER",
          origin: "USER",
          originalMeaning: cleanMeaning,
          hidden: false,
          isModified: true
        });
      }
      this.save();
      this.emit();
      return true;
    }
    hideSense(wordId, key) {
      const senses = this.ensureOverride(wordId);
      if (!senses) return false;
      const sense = senses.find((item) => item.key === key);
      if (!sense) return false;
      sense.hidden = true;
      this.save();
      this.emit();
      return true;
    }
    deleteSense(wordId, key) {
      const id = String(wordId);
      const senses = this.ensureOverride(id);
      if (!senses) return false;
      const sense = senses.find((item) => item.key === key);
      if (!sense) return false;
      if (sense.origin === "USER") {
        this.state.senseOverrides[id] = senses.filter((item) => item.key !== key);
      } else {
        sense.hidden = true;
      }
      this.save();
      this.emit();
      return true;
    }
    restoreSense(wordId, key) {
      const senses = this.ensureOverride(wordId);
      if (!senses) return false;
      const sense = senses.find((item) => item.key === key);
      if (!sense) return false;
      sense.hidden = false;
      sense.meaning = sense.originalMeaning ?? sense.meaning;
      sense.isModified = false;
      this.save();
      this.emit();
      return true;
    }
    moveSense(wordId, key, direction) {
      const id = String(wordId);
      const senses = this.ensureOverride(id);
      if (!senses) return false;
      const visible = senses.filter((item) => !item.hidden);
      const index = visible.findIndex((item) => item.key === key);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= visible.length) return false;
      [visible[index], visible[target]] = [visible[target], visible[index]];
      const hidden = senses.filter((item) => item.hidden);
      this.state.senseOverrides[id] = [...visible, ...hidden].map((item, idx) => ({ ...item, priority: idx + 1 }));
      this.save();
      this.emit();
      return true;
    }
    restoreAllSenses(wordId) {
      delete this.state.senseOverrides[String(wordId)];
      this.save();
      this.emit();
    }
    mainMeaning(word2) {
      var _a;
      const visible = this.visibleSenses(word2.id);
      return ((_a = visible[0]) == null ? void 0 : _a.meaning) || word2.meaning;
    }
    /* ------------------------------------------------------------ stats */
    getProgress(wordId) {
      return this.state.progress[String(wordId)] || null;
    }
    isDue(progress, now = Date.now()) {
      return Boolean(progress && progress.dueAt && progress.dueAt <= now);
    }
    stats(now = Date.now()) {
      const progress = Object.values(this.state.progress);
      const todayStart = startOfDay(now);
      const todayEnd = endOfDay(now);
      const gradedToday = this.state.answers.filter(
        (answer) => answer.questionType !== "FLASHCARD" && answer.answeredAt >= todayStart && answer.answeredAt < todayEnd
      );
      const correctToday = gradedToday.filter((answer) => answer.isCorrect).length;
      return {
        totalVocabulary: this.allWords.length,
        newCount: progress.filter((item) => item.status === "NEW").length,
        learningCount: progress.filter((item) => item.status === "LEARNING").length,
        reviewCount: progress.filter((item) => item.status === "REVIEW").length,
        masteredCount: progress.filter((item) => item.status === "MASTERED").length,
        dueNowCount: progress.filter((item) => item.status !== "NEW" && this.isDue(item, now)).length,
        wrongNoteCount: this.wrongNoteEntries(now).length,
        studiedTodayCount: gradedToday.length,
        correctTodayCount: correctToday
      };
    }
    gradeProgress() {
      var _a, _b;
      const list = ((_b = (_a = this.data) == null ? void 0 : _a.meta) == null ? void 0 : _b.grades) || ["M1", "M2", "M3", "H1", "H2", "H3"];
      return list.map((code) => {
        const words = this.entries.filter((word2) => word2.type === "WORD" && word2.grade === code);
        const mastered = words.filter((word2) => {
          var _a2;
          return ((_a2 = this.state.progress[word2.id]) == null ? void 0 : _a2.status) === "MASTERED";
        }).length;
        return {
          grade: code,
          label: grade(code).label,
          total: words.length,
          mastered,
          percent: words.length ? Math.round(mastered * 100 / words.length) : 0
        };
      });
    }
    currentGradeProgress() {
      return this.gradeProgress().find((item) => item.grade === this.state.prefs.gradeLevel) || null;
    }
    gradeCompletion() {
      var _a, _b;
      const progress = this.currentGradeProgress();
      if (!progress || progress.total <= 0 || progress.mastered < progress.total) return null;
      if ((this.state.prefs.acknowledgedGradeCompletions || []).includes(progress.grade)) return null;
      const grades = ((_b = (_a = this.data) == null ? void 0 : _a.meta) == null ? void 0 : _b.grades) || [];
      const index = grades.indexOf(progress.grade);
      const nextGrade = index >= 0 && index < grades.length - 1 ? grades[index + 1] : null;
      return { ...progress, nextGrade, allComplete: !nextGrade };
    }
    acknowledgeGradeCompletion(code) {
      const list = new Set(this.state.prefs.acknowledgedGradeCompletions || []);
      list.add(code);
      this.updatePrefs({ acknowledgedGradeCompletions: [...list] });
    }
    streakDays(now = Date.now()) {
      const days = new Set(
        this.state.sessions.filter((session) => session.completed || session.answeredCount > 0).map((session) => dayKey(session.startedAt))
      );
      if (!days.size) return 0;
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      let cursor = new Date(today);
      if (!days.has(dayKey(cursor.getTime()))) {
        cursor.setDate(cursor.getDate() - 1);
        if (!days.has(dayKey(cursor.getTime()))) return 0;
      }
      let count = 0;
      while (days.has(dayKey(cursor.getTime()))) {
        count += 1;
        cursor.setDate(cursor.getDate() - 1);
      }
      return count;
    }
    /* ------------------------------------------------------------ planning */
    buildPlan(request = {}) {
      const now = request.nowMillis || Date.now();
      const mode = request.mode || "DAILY";
      const prefs = this.state.prefs;
      const dailyGoal = clamp(Number(request.dailyGoal ?? prefs.dailyGoal) || 10, 1, 50);
      const dailyNewLimit = clamp(Number(request.dailyNewLimit ?? prefs.dailyNewLimit) || 10, 0, 100);
      const types = request.types == null ? this.activeTypes() : new Set(request.types);
      const gradeLevels = request.gradeLevels == null ? this.studyGradeLevels() : new Set(request.gradeLevels);
      const deckId = request.deckId || null;
      let pool;
      if (deckId) {
        const deck2 = this.getDeck(deckId);
        pool = this.getDeckWords(deck2).filter(
          (word2) => (!gradeLevels.size || gradeLevels.has(word2.grade)) && (!types.size || types.has(word2.type))
        );
      } else {
        pool = this.allWords.filter(
          (word2) => (!gradeLevels.size || gradeLevels.has(word2.grade)) && (!types.size || types.has(word2.type))
        );
      }
      const progressByWord = /* @__PURE__ */ new Map();
      for (const word2 of pool) {
        const progress = this.state.progress[word2.id];
        if (progress) progressByWord.set(word2.id, progress);
      }
      const reviewCap = Math.max(1, dailyGoal * REVIEW_FLOOD_FACTOR);
      let items = [];
      const dueItems = () => {
        return [...progressByWord.values()].filter((progress) => progress.status !== "NEW" && this.isDue(progress, now)).sort((a, b) => (a.dueAt ?? Number.MAX_SAFE_INTEGER) - (b.dueAt ?? Number.MAX_SAFE_INTEGER) || this.compareWordIds(a.vocabularyId, b.vocabularyId)).slice(0, reviewCap).map((progress) => {
          const word2 = this.byId.get(String(progress.vocabularyId));
          return word2 ? { word: word2, isNew: false, progress } : null;
        }).filter(Boolean);
      };
      const newItems = (relaxQuota = false) => {
        const dueNow = [...progressByWord.values()].filter(
          (progress) => progress.status !== "NEW" && this.isDue(progress, now)
        ).length;
        const goalSlotsLeft = Math.max(0, dailyGoal - dueNow);
        const learnedToday = Object.values(this.state.progress).filter(
          (progress) => progress.firstStudiedAt && progress.firstStudiedAt >= startOfDay(now) && progress.firstStudiedAt < endOfDay(now)
        ).length;
        const quotaLeft = relaxQuota ? dailyNewLimit : Math.max(0, dailyNewLimit - learnedToday);
        const target = Math.min(goalSlotsLeft, quotaLeft);
        if (target <= 0) return [];
        return pool.filter((word2) => !progressByWord.has(word2.id)).map((word2) => ({ word: word2, lower: word2.term.toLowerCase() })).sort(
          (a, b) => schoolYear(b.word.grade) - schoolYear(a.word.grade) || levelOrdinal(a.word.level) - levelOrdinal(b.word.level) || a.lower.localeCompare(b.lower) || this.compareWordIds(a.word.id, b.word.id)
        ).slice(0, target).map(({ word: word2 }) => ({ word: word2, isNew: true, progress: null }));
      };
      if (mode === "WRONG_NOTE") {
        const ids = this.wrongNoteIds();
        items = ids.map((id) => this.byId.get(String(id))).filter((word2) => word2 && pool.some((candidate) => candidate.id === word2.id)).slice(0, reviewCap).map((word2) => ({ word: word2, isNew: false, progress: this.state.progress[word2.id] || null }));
      } else if (mode === "REVIEW") {
        items = dueItems();
      } else {
        items = [...dueItems(), ...newItems(Boolean(deckId) || mode === "FLASHCARD")];
        const wantsBrowse = mode === "FLASHCARD" || mode === "DECK" && Boolean(deckId);
        if (wantsBrowse && items.length < Math.min(dailyGoal, pool.length)) {
          const seen = new Set(items.map((item) => item.word.id));
          const filler = pool.filter((word2) => !seen.has(word2.id)).slice(0, Math.min(dailyGoal, pool.length) - items.length).map((word2) => ({
            word: word2,
            isNew: !progressByWord.has(word2.id),
            progress: progressByWord.get(word2.id) || null
          }));
          items = [...items, ...filler];
        }
      }
      const newItemCount = items.filter((item) => item.isNew).length;
      return {
        items,
        reviewItemCount: items.length - newItemCount,
        newItemCount
      };
    }
    compareWordIds(a, b) {
      const wordA = this.byId.get(String(a));
      const wordB = this.byId.get(String(b));
      return ((wordA == null ? void 0 : wordA.n) ?? 0) - ((wordB == null ? void 0 : wordB.n) ?? 0);
    }
    createSession(mode, planItems, startedAt = Date.now()) {
      const session = {
        id: this.state.nextSessionId++,
        mode,
        startedAt,
        finishedAt: null,
        targetCount: planItems.length,
        answeredCount: 0,
        correctCount: 0,
        wrongCount: 0,
        newLearnedCount: 0,
        completed: false,
        plan: planItems.map((item) => ({ wordId: item.word.id, isNew: Boolean(item.isNew) }))
      };
      this.state.sessions.push(session);
      this.save();
      this.emit();
      return session;
    }
    startSession({ mode = "DAILY", dailyGoal, dailyNewLimit, types, gradeLevels, deckId, nowMillis } = {}) {
      const plan = this.buildPlan({ mode, dailyGoal, dailyNewLimit, types, gradeLevels, deckId, nowMillis });
      if (!plan.items.length) return { session: null, plan };
      const session = this.createSession(mode, plan.items, nowMillis || Date.now());
      return { session, plan };
    }
    getSession(id) {
      return this.state.sessions.find((session) => Number(session.id) === Number(id)) || null;
    }
    sessionAnswers(sessionId) {
      return this.state.answers.filter((answer) => Number(answer.sessionId) === Number(sessionId));
    }
    answeredSequences(sessionId) {
      return new Set(this.sessionAnswers(sessionId).map((answer) => answer.sequenceInSession));
    }
    refreshSessionTotals(sessionId) {
      const answers = this.sessionAnswers(sessionId);
      const session = this.getSession(sessionId);
      if (!session) return null;
      session.answeredCount = answers.length;
      session.correctCount = answers.filter((answer) => answer.isCorrect).length;
      session.wrongCount = answers.filter((answer) => !answer.isCorrect).length;
      session.newLearnedCount = new Set(
        answers.filter((answer) => answer.wasNew && answer.isCorrect).map((answer) => answer.vocabularyId)
      ).size;
      return session;
    }
    completeSession(sessionId, finishedAt = Date.now()) {
      const session = this.getSession(sessionId);
      if (!session) return false;
      session.completed = true;
      session.finishedAt = finishedAt;
      this.refreshSessionTotals(sessionId);
      this.save();
      this.emit();
      return true;
    }
    unfinishedSession() {
      return this.state.sessions.filter((session) => !session.completed && session.answeredCount < session.targetCount).sort((a, b) => b.startedAt - a.startedAt)[0] || null;
    }
    recentSessions(limit = 5) {
      return this.state.sessions.filter((session) => session.completed || session.answeredCount > 0).sort((a, b) => b.startedAt - a.startedAt).slice(0, limit);
    }
    /* ------------------------------------------------------------ grading */
    scheduleCorrect(progressBefore, wordId, sessionId, now, isFirstAnswerOfSession) {
      const current = progressBefore || this.initialProgress(wordId, now);
      const base = {
        ...current,
        correctStreak: (current.correctStreak || 0) + 1,
        reviewCount: (current.reviewCount || 0) + 1,
        totalCorrect: (current.totalCorrect || 0) + 1,
        lastReviewedAt: now,
        firstStudiedAt: current.firstStudiedAt || now,
        updatedAt: now
      };
      const alreadyPromoted = current.lastPromotedSessionId != null && Number(current.lastPromotedSessionId) === Number(sessionId);
      if (alreadyPromoted || !isFirstAnswerOfSession) return base;
      const maxStep = REVIEW_DAYS.length - 1;
      const nextStep = current.status === "NEW" ? 0 : Math.min((current.stepIndex || 0) + 1, maxStep);
      const intervalDays = REVIEW_DAYS[nextStep];
      return {
        ...base,
        status: this.statusForStep(nextStep),
        stepIndex: nextStep,
        intervalDays,
        dueAt: now + intervalDays * 864e5,
        lastPromotedSessionId: sessionId,
        lapsedFromMastered: false
      };
    }
    scheduleIncorrect(progressBefore, wordId, now) {
      const current = progressBefore || this.initialProgress(wordId, now);
      const wasMastered = current.status === "MASTERED";
      return {
        ...current,
        status: "LEARNING",
        stepIndex: 0,
        intervalDays: REVIEW_DAYS[0],
        dueAt: now + LAPSE_DELAY_MINUTES * 6e4,
        correctStreak: 0,
        wrongCount: (current.wrongCount || 0) + 1,
        reviewCount: (current.reviewCount || 0) + 1,
        lastReviewedAt: now,
        firstStudiedAt: current.firstStudiedAt || now,
        lastPromotedSessionId: null,
        lapsedFromMastered: Boolean(current.lapsedFromMastered) || wasMastered,
        updatedAt: now
      };
    }
    initialProgress(wordId, now) {
      return {
        vocabularyId: String(wordId),
        status: "NEW",
        stepIndex: 0,
        dueAt: null,
        intervalDays: 0,
        correctStreak: 0,
        wrongCount: 0,
        reviewCount: 0,
        totalCorrect: 0,
        lastReviewedAt: null,
        firstStudiedAt: null,
        lastPromotedSessionId: null,
        lapsedFromMastered: false,
        updatedAt: now
      };
    }
    statusForStep(step) {
      if (step >= REVIEW_DAYS.length - 1) return "MASTERED";
      if (step >= REVIEW_FROM_STEP) return "REVIEW";
      return "LEARNING";
    }
    gradeAtSubmit(question, userAnswer, selectedIndex, flashcardKnown) {
      if (question.type === "FLASHCARD") {
        return { isCorrect: flashcardKnown === true, normalizedUserAnswer: "", acceptedAnswers: [] };
      }
      if (question.type === "CHOICE_EN_TO_KO" || question.type === "CHOICE_KO_TO_EN") {
        return {
          isCorrect: Number(selectedIndex) === Number(question.correctChoiceIndex) && question.correctChoiceIndex >= 0,
          normalizedUserAnswer: String(selectedIndex ?? ""),
          acceptedAnswers: []
        };
      }
      const normalizedUser = normalize(userAnswer);
      const accepted = [...new Set((question.acceptedAnswers || []).map(normalize).filter(Boolean))];
      return {
        isCorrect: Boolean(normalizedUser) && accepted.includes(normalizedUser),
        normalizedUserAnswer: normalizedUser,
        acceptedAnswers: question.acceptedAnswers || []
      };
    }
    submitAnswer({ sessionId, question, mode, userAnswer = null, selectedIndex = null, flashcardKnown = null, totalQuestions, nowMillis = Date.now() }) {
      var _a;
      const session = this.getSession(sessionId);
      if (!session) return { accepted: false, evaluation: null };
      const duplicate = this.state.answers.some(
        (answer) => Number(answer.sessionId) === Number(sessionId) && String(answer.vocabularyId) === String(question.wordId) && Number(answer.sequenceInSession) === Number(question.sequence)
      );
      if (duplicate) return { accepted: false, evaluation: null };
      const word2 = this.getWord(question.wordId);
      if (!word2) return { accepted: false, evaluation: null };
      const progressBefore = this.getProgress(word2.id);
      const wasNew = !progressBefore || progressBefore.status === "NEW";
      const evaluation = this.gradeAtSubmit(question, userAnswer, selectedIndex, flashcardKnown);
      let progressAfter = progressBefore;
      if (question.type !== "FLASHCARD") {
        const answeredBefore = this.state.answers.filter(
          (answer) => Number(answer.sessionId) === Number(sessionId) && String(answer.vocabularyId) === String(word2.id)
        ).length;
        progressAfter = evaluation.isCorrect ? this.scheduleCorrect(progressBefore, word2.id, sessionId, nowMillis, answeredBefore === 0) : this.scheduleIncorrect(progressBefore, word2.id, nowMillis);
        this.state.progress[word2.id] = progressAfter;
      }
      const canonicalAnswer = question.type === "FLASHCARD" ? word2.term : ((_a = question.choices) == null ? void 0 : _a.length) && question.correctChoiceIndex >= 0 ? question.choices[question.correctChoiceIndex] : word2.term;
      const record = {
        id: this.state.nextAnswerId++,
        sessionId: Number(sessionId),
        vocabularyId: String(word2.id),
        questionType: question.type,
        userAnswer: userAnswer != null ? String(userAnswer) : selectedIndex != null ? String(selectedIndex) : null,
        canonicalAnswer,
        isCorrect: Boolean(evaluation.isCorrect),
        answeredAt: nowMillis,
        sequenceInSession: Number(question.sequence),
        wasNew
      };
      this.state.answers.push(record);
      const refreshed = this.refreshSessionTotals(sessionId);
      this.save();
      this.emit();
      return {
        accepted: true,
        evaluation,
        progressAfter,
        mode,
        isLastQuestion: Number(question.sequence) + 1 >= Number(totalQuestions || 0),
        correctCount: (refreshed == null ? void 0 : refreshed.correctCount) || 0,
        answeredCount: (refreshed == null ? void 0 : refreshed.answeredCount) || 0
      };
    }
    /* ------------------------------------------------------------ quiz building */
    distractorIndex() {
      if (this.indexCache && this.indexCache.version === this.version) return this.indexCache;
      const entries = this.allWords.map((word2) => ({
        word: word2,
        keyEnToKo: normalize(word2.meaning),
        keyKoToEn: normalize(word2.term),
        partOfSpeech: word2.pos || "",
        type: word2.type,
        grade: word2.grade,
        firstChar: word2.term[0] || null,
        meaningLength: word2.meaning.length
      }));
      const seenMeaning = /* @__PURE__ */ new Set();
      const byMeaning = [];
      const seenTerm = /* @__PURE__ */ new Set();
      const byTerm = [];
      for (const entry of entries) {
        if (entry.keyEnToKo && !seenMeaning.has(entry.keyEnToKo)) {
          seenMeaning.add(entry.keyEnToKo);
          byMeaning.push(entry);
        }
        if (entry.keyKoToEn && !seenTerm.has(entry.keyKoToEn)) {
          seenTerm.add(entry.keyKoToEn);
          byTerm.push(entry);
        }
      }
      this.indexCache = { version: this.version, byMeaning, byTerm };
      return this.indexCache;
    }
    distractors(target, enToKo) {
      const index = this.distractorIndex();
      const targetKey = normalize(enToKo ? target.meaning : target.term);
      const candidates = enToKo ? index.byMeaning : index.byTerm;
      const limit = CHOICE_COUNT - 1;
      const best = [];
      for (const entry of candidates) {
        if (entry.word.id === target.id) continue;
        const key = enToKo ? entry.keyEnToKo : entry.keyKoToEn;
        if (key === targetKey) continue;
        const score = this.similarity(target, entry);
        let position = best.length;
        while (position > 0) {
          const previous = best[position - 1];
          const better = previous.score < score || previous.score === score && previous.entry.word.n > entry.word.n;
          if (!better) break;
          position -= 1;
        }
        if (position < limit) {
          best.splice(position, 0, { score, entry });
          if (best.length > limit) best.pop();
        }
      }
      return best.map((item) => item.entry.word);
    }
    similarity(target, entry) {
      let score = 0;
      if (target.pos && target.pos === entry.partOfSpeech) score += 4;
      if (target.type === entry.type) score += 2;
      if (target.grade === entry.grade) score += 2;
      if ((target.term[0] || null) === entry.firstChar) score += 2;
      if (target.meaning.length === entry.meaningLength) score += 1;
      return score;
    }
    buildQuestions(session) {
      if (!session) return [];
      if (this.questionCache && this.questionCache.version === this.version && Number(this.questionCache.sessionId) === Number(session.id)) {
        return this.questionCache.questions;
      }
      const items = session.plan.map((ref) => {
        const word2 = this.getWord(ref.wordId);
        return word2 ? { word: word2, isNew: Boolean(ref.isNew) } : null;
      }).filter(Boolean);
      const questions = [];
      if (session.mode === "FLASHCARD") {
        items.forEach((item, sequence) => {
          questions.push({
            sessionId: session.id,
            wordId: item.word.id,
            vocabulary: item.word,
            type: "FLASHCARD",
            prompt: item.word.term,
            choices: [],
            correctChoiceIndex: -1,
            acceptedAnswers: [],
            sequence,
            wasNew: item.isNew
          });
        });
      } else {
        items.forEach((item, sequence) => {
          const preferred = GRADED_CYCLE[sequence % GRADED_CYCLE.length];
          const order = [preferred, ...GRADED_CYCLE.filter((type) => type !== preferred)];
          for (const type of order) {
            let question = null;
            if (type === "CHOICE_EN_TO_KO" || type === "CHOICE_KO_TO_EN") {
              const enToKo = type === "CHOICE_EN_TO_KO";
              const options = this.distractors(item.word, enToKo);
              if (options.length >= CHOICE_COUNT - 1) {
                const correctText = enToKo ? item.word.meaning : item.word.term;
                const correctIndex = sequence % CHOICE_COUNT;
                const texts = options.map((word2) => enToKo ? word2.meaning : word2.term);
                const choices = new Array(CHOICE_COUNT).fill("");
                let cursor = 0;
                for (let slot = 0; slot < CHOICE_COUNT; slot++) {
                  choices[slot] = slot === correctIndex ? correctText : texts[cursor++];
                }
                question = {
                  sessionId: session.id,
                  wordId: item.word.id,
                  vocabulary: item.word,
                  type,
                  prompt: enToKo ? item.word.term : item.word.meaning,
                  choices,
                  correctChoiceIndex: correctIndex,
                  acceptedAnswers: [],
                  sequence,
                  wasNew: item.isNew
                };
              }
            } else if (type === "TYPING_EN") {
              const accepted = [item.word.term].filter((answer) => normalize(answer));
              if (accepted.length) {
                question = {
                  sessionId: session.id,
                  wordId: item.word.id,
                  vocabulary: item.word,
                  type,
                  prompt: item.word.meaning,
                  choices: [],
                  correctChoiceIndex: -1,
                  acceptedAnswers: accepted,
                  sequence,
                  wasNew: item.isNew
                };
              }
            }
            if (question) {
              questions.push(question);
              break;
            }
          }
        });
      }
      this.questionCache = { version: this.version, sessionId: session.id, questions };
      return questions;
    }
    retrySession(originSessionId, onlyWrong, now = Date.now()) {
      const origin = this.getSession(originSessionId);
      if (!origin) return null;
      const answers = this.sessionAnswers(originSessionId);
      let plan;
      if (onlyWrong) {
        const wrongIds = new Set(answers.filter((answer) => !answer.isCorrect).map((answer) => String(answer.vocabularyId)));
        plan = origin.plan.filter((ref) => wrongIds.has(String(ref.wordId)));
      } else {
        plan = origin.plan;
      }
      if (!plan.length) return null;
      const session = {
        ...this.createSession(origin.mode, plan.map((ref) => ({ word: this.getWord(ref.wordId), isNew: ref.isNew })).filter((item) => item.word), now)
      };
      return session;
    }
    /* ------------------------------------------------------------ wrong notes */
    wrongNoteEntries(now = Date.now()) {
      const groups = /* @__PURE__ */ new Map();
      for (const answer of this.state.answers) {
        if (answer.questionType === "FLASHCARD") continue;
        const key = String(answer.vocabularyId);
        if (!groups.has(key)) {
          groups.set(key, { wordId: key, wrongCount: 0, correctCount: 0, lastAnsweredAt: 0, lastWasCorrect: false, _lastId: -1 });
        }
        const group = groups.get(key);
        if (!answer.isCorrect) group.wrongCount += 1;
        else group.correctCount += 1;
        if (answer.answeredAt > group.lastAnsweredAt || answer.answeredAt === group.lastAnsweredAt && Number(answer.id) > group._lastId) {
          group.lastAnsweredAt = answer.answeredAt;
          group.lastWasCorrect = Boolean(answer.isCorrect);
          group._lastId = Number(answer.id);
        }
      }
      return [...groups.values()].filter((group) => group.wrongCount > 0).map((group) => {
        const vocabulary = this.getWord(group.wordId);
        return vocabulary ? { ...group, vocabulary } : null;
      }).filter(Boolean).sort((a, b) => b.lastAnsweredAt - a.lastAnsweredAt);
    }
    wrongNoteIds() {
      return this.wrongNoteEntries().map((entry) => entry.vocabulary.id);
    }
    wrongCountFor(wordId) {
      return this.state.answers.filter(
        (answer) => String(answer.vocabularyId) === String(wordId) && !answer.isCorrect && answer.questionType !== "FLASHCARD"
      ).length;
    }
    hintCountFor(wordId) {
      return this.state.answers.filter(
        (answer) => String(answer.vocabularyId) === String(wordId) && answer.userAnswer === "hint"
      ).length;
    }
    /* ------------------------------------------------------------ session details */
    sessionDetails(sessionId) {
      const session = this.getSession(sessionId);
      if (!session) return null;
      const answers = this.sessionAnswers(sessionId);
      const correct = answers.filter((answer) => answer.isCorrect);
      const wrong = answers.filter((answer) => !answer.isCorrect);
      const seen = /* @__PURE__ */ new Set();
      const wrongWords = [];
      for (const answer of wrong) {
        const id = String(answer.vocabularyId);
        if (seen.has(id)) continue;
        seen.add(id);
        const word2 = this.getWord(id);
        if (word2) wrongWords.push(word2);
      }
      const learnedIds = new Set(
        answers.filter((answer) => answer.wasNew && answer.isCorrect).map((answer) => String(answer.vocabularyId))
      );
      const learnedWords = [...learnedIds].map((id) => this.getWord(id)).filter(Boolean);
      return {
        session,
        answers,
        answeredCount: answers.length,
        correctCount: correct.length,
        wrongCount: wrong.length,
        accuracyPercent: percent(correct.length, answers.length),
        wrongWords,
        learnedWords,
        newLearnedCount: session.newLearnedCount || 0
      };
    }
    /* ------------------------------------------------------------ utilities */
    firstUnansweredIndex(sessionId, questions) {
      const answered = this.answeredSequences(sessionId);
      const index = questions.findIndex((question) => !answered.has(question.sequence));
      return index < 0 ? Math.max(0, questions.length - 1) : index;
    }
    libraryWords({ tab = 0, gradeFilter = null, query = "" } = {}) {
      let words = tab === 2 ? this.state.favorites.map((id) => this.getWord(id)).filter(Boolean) : this.allWords;
      if (gradeFilter) words = words.filter((word2) => word2.grade === gradeFilter);
      const key = looseKey(query);
      if (key) {
        words = words.filter(
          (word2) => looseKey(word2.term).includes(key) || looseKey(word2.meaning).includes(key)
        );
      }
      return words;
    }
    searchWords(query, gradeFilter = null, limit = 120) {
      return this.libraryWords({ tab: 0, gradeFilter, query }).slice(0, limit);
    }
    totalWrongs() {
      return this.wrongNoteEntries().reduce((sum, entry) => sum + entry.wrongCount, 0);
    }
    statusCounts() {
      return {
        new: this.stats().newCount,
        learning: this.stats().learningCount,
        review: this.stats().reviewCount,
        mastered: this.stats().masteredCount
      };
    }
    seedInfo() {
      var _a;
      return ((_a = this.data) == null ? void 0 : _a.meta) || { counts: { entries: this.allWords.length } };
    }
    async reloadSeed() {
      if (globalThis.__VOCABLOOM_DATA__) {
        this.data = globalThis.__VOCABLOOM_DATA__;
      } else {
        const response = await fetch("./data/vocabulary.json", { cache: "no-store" });
        if (!response.ok) throw new Error("\uB370\uC774\uD130\uB97C \uB2E4\uC2DC \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
        this.data = await response.json();
      }
      this.entries = (this.data.entries || []).map((entry, index) => this.normalizeEntry(entry, index));
      this.rebuildWords();
      this.save();
      this.emit();
    }
  };
  var store = new Store();

  // js/ui.js
  var toastId = 0;
  function toast(message, kind = "", iconName = "info", duration = 2800) {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const node = document.createElement("div");
    node.className = `toast ${kind}`.trim();
    node.dataset.toastId = String(++toastId);
    node.innerHTML = `${icon(iconName, 18)}<div class="grow">${escapeHtml(message)}</div>`;
    root.appendChild(node);
    const remove = () => {
      node.style.opacity = "0";
      node.style.transform = "translateY(6px)";
      setTimeout(() => node.remove(), 180);
    };
    node.addEventListener("click", remove);
    setTimeout(remove, Math.max(1200, duration));
  }
  function openModal({
    title = "",
    subtitle = "",
    body = "",
    actions = [],
    onClose = null,
    dismissible = true,
    className = "",
    iconName = null
  } = {}) {
    const root = document.getElementById("modal-root");
    if (!root) return null;
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    const actionHtml = actions.map((action, index) => {
      const kind = action.kind || "secondary";
      return `<button type="button" class="btn ${kind}" data-modal-action="${index}">${action.icon ? icon(action.icon, 17) : ""}${escapeHtml(action.label)}</button>`;
    }).join("");
    backdrop.innerHTML = `
    <div class="modal ${className}" role="dialog" aria-modal="true" aria-label="${escapeAttr(title || "\uB300\uD654\uC0C1\uC790")}">
      <div class="modal-head">
        <div class="row between">
          <div class="grow">
            <div class="modal-title">${iconName ? icon(iconName, 19) + " " : ""}${escapeHtml(title)}</div>
            ${subtitle ? `<div class="modal-subtitle">${escapeHtml(subtitle)}</div>` : ""}
          </div>
          ${dismissible ? `<button type="button" class="icon-btn" data-modal-close aria-label="\uB2EB\uAE30">${icon("close", 20)}</button>` : ""}
        </div>
      </div>
      <div class="modal-body">${body || ""}</div>
      ${actions.length ? `<div class="modal-actions">${actionHtml}</div>` : ""}
    </div>`;
    root.appendChild(backdrop);
    const modal = backdrop.querySelector(".modal");
    let closed = false;
    const close = (reason = "close") => {
      if (closed) return;
      closed = true;
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      if (typeof onClose === "function") onClose(reason);
    };
    const onKey = (event) => {
      if (event.key === "Escape" && dismissible) close("escape");
    };
    document.addEventListener("keydown", onKey);
    if (dismissible) {
      backdrop.addEventListener("click", (event) => {
        if (event.target === backdrop) close("backdrop");
      });
      backdrop.querySelectorAll("[data-modal-close]").forEach((button) => {
        button.addEventListener("click", () => close("button"));
      });
    }
    backdrop.querySelectorAll("[data-modal-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.modalAction);
        const action = actions[index];
        if (!action) return;
        let keepOpen = false;
        if (typeof action.onClick === "function") {
          keepOpen = action.onClick({ close, modal, backdrop, button }) === false;
        }
        if (!keepOpen && action.close !== false) close(action.label || "action");
      });
    });
    const focusTarget = modal.querySelector('input:not([type="hidden"]), textarea, select, button');
    if (focusTarget) setTimeout(() => {
      try {
        focusTarget.focus({ preventScroll: true });
      } catch {
      }
    }, 30);
    return { close, modal, backdrop, body: modal.querySelector(".modal-body") };
  }
  function confirmDialog({
    title = "\uD655\uC778",
    message = "",
    confirmLabel = "\uD655\uC778",
    cancelLabel = "\uCDE8\uC18C",
    danger = false,
    iconName = "info"
  } = {}) {
    return new Promise((resolve) => {
      let settled = false;
      const settle = (value) => {
        if (settled) return;
        settled = true;
        resolve(value);
      };
      const dialog = openModal({
        title,
        iconName,
        body: `<p class="modal-text">${escapeHtml(message)}</p>`,
        actions: [
          { label: cancelLabel, kind: "secondary", onClick: () => settle(false) },
          { label: confirmLabel, kind: danger ? "danger-solid" : "primary", onClick: () => settle(true) }
        ],
        onClose: () => settle(false)
      });
      if (!dialog) settle(false);
    });
  }
  var voices = [];
  var voicesLoaded = false;
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    const list = window.speechSynthesis.getVoices() || [];
    if (list.length) {
      voices = list;
      voicesLoaded = true;
    }
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    loadVoices();
    try {
      window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    } catch {
    }
  }
  function ttsSupported() {
    return typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function";
  }
  function ttsProblem() {
    if (!ttsSupported()) return "\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 \uC74C\uC131 \uC7AC\uC0DD\uC744 \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.";
    if (voicesLoaded && !voices.some((voice) => String(voice.lang || "").toLowerCase().startsWith("en"))) {
      return "\uC601\uC5B4 \uC74C\uC131 \uB370\uC774\uD130\uB97C \uCC3E\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uAE30\uAE30 \uC124\uC815\uC5D0\uC11C \uC601\uC5B4 \uC74C\uC131\uC744 \uCD94\uAC00\uD574 \uC8FC\uC138\uC694.";
    }
    return null;
  }
  function englishVoice() {
    if (!voicesLoaded) loadVoices();
    const english = voices.filter((voice) => String(voice.lang || "").toLowerCase().startsWith("en"));
    if (!english.length) return null;
    return english.find((voice) => /en[-_]US/i.test(voice.lang) && voice.localService) || english.find((voice) => /en[-_]US/i.test(voice.lang)) || english.find((voice) => /en[-_]GB/i.test(voice.lang)) || english[0];
  }
  function stopSpeaking() {
    if (ttsSupported()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
    }
  }
  function speak(text, { explicit = true, rate = 0.92 } = {}) {
    const clean = String(text || "").trim();
    if (!clean) return;
    if (!store.prefs.ttsEnabled) {
      if (explicit) toast("\uBC1C\uC74C \uB4E3\uAE30\uAC00 \uAEBC\uC838 \uC788\uC2B5\uB2C8\uB2E4. \uD559\uC2B5\uD1B5\uACC4 > \uBC1C\uC74C \uB4E3\uAE30\uC5D0\uC11C \uCF1C \uC8FC\uC138\uC694.", "warning", "volumeOff");
      return;
    }
    if (!ttsSupported()) {
      if (explicit) toast("\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 \uC74C\uC131 \uC7AC\uC0DD\uC744 \uC0AC\uC6A9\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", "warning", "volumeOff");
      return;
    }
    try {
      const utterance = new window.SpeechSynthesisUtterance(clean);
      const voice = englishVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || "en-US";
      } else {
        utterance.lang = "en-US";
      }
      utterance.rate = rate;
      utterance.pitch = 1;
      utterance.onerror = (event) => {
        if (explicit && event.error && event.error !== "interrupted" && event.error !== "canceled") {
          toast("\uC74C\uC131\uC744 \uC7AC\uC0DD\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.", "warning", "volumeOff");
        }
      };
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      if (explicit) toast("\uC74C\uC131\uC744 \uC7AC\uC0DD\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.", "warning", "volumeOff");
    }
  }
  function notificationSupported() {
    return typeof window !== "undefined" && "Notification" in window;
  }
  function notificationPermission() {
    if (!notificationSupported()) return "unsupported";
    return Notification.permission;
  }
  async function requestNotificationPermission() {
    if (!notificationSupported()) return "unsupported";
    try {
      if (Notification.permission === "granted") return "granted";
      return await Notification.requestPermission();
    } catch {
      return "unsupported";
    }
  }
  var REMINDER_TITLE = "VocaBloom \u{1F338}";
  var REMINDER_MESSAGE = "\uC624\uB298\uC758 \uC601\uC5B4 \uB2E8\uC5B4 \uACF5\uBD80\uB97C \uC2DC\uC791\uD560 \uC2DC\uAC04\uC774\uC5D0\uC694!";
  var REMINDER_WINDOW_MS = 10 * 60 * 1e3;
  async function fireNotification(title, body, { silentOnly = false, tagName = "vocabloom-daily-reminder" } = {}) {
    if (notificationSupported() && Notification.permission === "granted") {
      try {
        if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
          const registration = await navigator.serviceWorker.getRegistration();
          if (registration) {
            await registration.showNotification(title, {
              body,
              icon: "assets/icon-192.png",
              badge: "assets/icon-192.png",
              tag: tagName,
              renotify: true
            });
            return;
          }
        }
        const note = new Notification(title, {
          body,
          icon: "assets/icon-192.png",
          badge: "assets/icon-192.png",
          tag: tagName,
          renotify: true
        });
        note.onclick = () => {
          try {
            window.focus();
          } catch {
          }
          if (location.hash !== "#/home") location.hash = "#/home";
          note.close();
        };
        return;
      } catch {
      }
    }
    if (!silentOnly) toast(body, "", "bell", 7e3);
  }
  function checkReminder() {
    const prefs = store.prefs;
    if (!prefs || !prefs.dailyReminderEnabled) return;
    const now = Date.now();
    const date = new Date(now);
    const today = dayKey(now);
    if (prefs.reminderLastFiredDay === today) return;
    const isoDay = date.getDay() === 0 ? 7 : date.getDay();
    const schedule = prefs.reminderSchedule || {};
    const scheduledTime = schedule[isoDay];
    if (!scheduledTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(scheduledTime)) return;
    const [targetHour, targetMinute] = scheduledTime.split(":").map(Number);
    const targetMinutes = targetHour * 60 + targetMinute;
    const nowMinutes = date.getHours() * 60 + date.getMinutes();
    const diffMs = now - new Date(now).setHours(targetHour, targetMinute, 0, 0);
    if (nowMinutes < targetMinutes || diffMs > REMINDER_WINDOW_MS) return;
    store.updatePrefs({ reminderLastFiredDay: today });
    fireNotification(REMINDER_TITLE, REMINDER_MESSAGE);
  }
  function startReminderLoop() {
    checkReminder();
    setInterval(checkReminder, 3e4);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) checkReminder();
    });
  }
  function sendReminderPreview() {
    return fireNotification(REMINDER_TITLE, REMINDER_MESSAGE, { tagName: "vocabloom-reminder-preview" });
  }
  function tag(text, tone = "", extra = "") {
    return `<span class="tag ${tone} ${extra}">${escapeHtml(text)}</span>`;
  }
  function infoBanner(text, kind = "") {
    return `<div class="info-banner ${kind}">${icon(kind === "warning" ? "warn" : kind === "danger" ? "warn" : kind === "success" ? "check" : "info", 17)}<div class="grow">${escapeHtml(text)}</div></div>`;
  }
  function sectionHeader(title, subtitle = "", trailing = "") {
    return `<div class="section-head"><div class="grow"><h2 class="section-title">${escapeHtml(title)}</h2>${subtitle ? `<p class="section-sub">${escapeHtml(subtitle)}</p>` : ""}</div>${trailing}</div>`;
  }
  function progressRing(value, centerText, caption, size = 132) {
    const safe = Math.max(0, Math.min(100, Number(value) || 0));
    return `<div class="ring" style="--p:${(safe / 100).toFixed(4)};--size:${size}px" role="img" aria-label="${escapeAttr(`${centerText} ${caption}`)}"><div class="ring-center"><b>${escapeHtml(centerText)}</b><span>${escapeHtml(caption)}</span></div></div>`;
  }
  function progressBar(value, label = "") {
    const safe = Math.max(0, Math.min(100, Number(value) || 0));
    return `<div><div class="progress"><span style="width:${safe}%"></span></div>${label ? `<div class="tiny muted mt-2">${escapeHtml(label)}</div>` : ""}</div>`;
  }
  function statRow(items) {
    return `<div class="stat-row">${items.map((item) => `<div class="stat"><b>${escapeHtml(item.value)}</b><span>${escapeHtml(item.label)}</span></div>`).join("")}</div>`;
  }
  function kv(label, value) {
    return `<div class="kv"><span class="k">${escapeHtml(label)}</span><span class="v">${escapeHtml(value)}</span></div>`;
  }
  function emptyState({ title, message = "", image = "", iconName = "info", actionLabel = "", actionHash = "", actionId = "" }) {
    const visual = image ? `<img src="${escapeAttr(image)}" alt="" loading="lazy">` : `<div class="ico-wrap">${icon(iconName, 30)}</div>`;
    const action = actionLabel ? `<button type="button" class="btn primary" ${actionId ? `id="${escapeAttr(actionId)}"` : ""} ${actionHash ? `data-go="${escapeAttr(actionHash)}"` : ""}>${escapeHtml(actionLabel)}</button>` : "";
    return `<div class="empty">${visual}<div class="empty-title">${escapeHtml(title)}</div>${message ? `<div class="empty-text">${escapeHtml(message)}</div>` : ""}${action}</div>`;
  }
  function topBar(title, { back: back2 = "back", actions = "", subtitle = "" } = {}) {
    return `<div class="topbar">
    <button type="button" class="icon-btn" ${back2 === "back" ? "data-back" : `data-go="${escapeAttr(back2)}"`} aria-label="\uB4A4\uB85C">${icon("back", 21)}</button>
    <div class="grow"><div class="topbar-title">${escapeHtml(title)}</div>${subtitle ? `<div class="topbar-sub">${escapeHtml(subtitle)}</div>` : ""}</div>
    ${actions}
  </div>`;
  }
  function favoriteButton(wordId, favorite) {
    return `<button type="button" class="icon-btn heart ${favorite ? "" : "off"}" data-fav="${escapeAttr(wordId)}" aria-label="${favorite ? "\uC990\uACA8\uCC3E\uAE30 \uD574\uC81C" : "\uC990\uACA8\uCC3E\uAE30 \uCD94\uAC00"}" aria-pressed="${favorite}">${icon("heart", 20)}</button>`;
  }
  function wordRow(word2, options = {}) {
    if (!word2) return "";
    const {
      progress = store.getProgress(word2.id),
      wrongCount = 0,
      favorite = store.isFavorite(word2.id),
      actions = true,
      showStatus = true,
      slim = false,
      sideHtml = null,
      idAttr = "",
      meaning = store.mainMeaning(word2)
    } = options;
    const tags = [tag(gradeLabel(word2.grade), "lavender"), tag(typeLabel(word2.type))];
    if (showStatus && progress && progress.status !== "NEW") tags.push(tag(statusLabel(progress.status), progress.status === "MASTERED" ? "success" : progress.status === "REVIEW" ? "mint" : "warning"));
    if (wrongCount > 0) tags.push(tag(`\uC624\uB2F5 ${wrongCount}\uD68C`, "danger"));
    if (word2.isUser) tags.push(tag("\uB0B4 \uB2E8\uC5B4", "outline"));
    const defaultSide = actions ? `${favorite ? favoriteButton(word2.id, true) : favoriteButton(word2.id, false)}<button type="button" class="icon-btn" data-speak="${escapeAttr(word2.term)}" aria-label="${escapeAttr(word2.term)} \uBC1C\uC74C \uB4E3\uAE30">${icon("volume", 19)}</button>` : "";
    return `<div class="word-row ${slim ? "slim" : ""}" ${idAttr} data-go="#/word/${encodeURIComponent(word2.id)}" role="button" tabindex="0">
    <div class="word-main">
      <div class="term">${escapeHtml(word2.term)}</div>
      <div class="meaning">${escapeHtml(meaning || "\uB73B\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.")}</div>
      <div class="meta">${tags.join("")}</div>
    </div>
    <div class="side">${sideHtml == null ? defaultSide : sideHtml}</div>
  </div>`;
  }
  function deckCard(deck2, stats = store.deckStats(deck2)) {
    const tone = deck2.tone || "tint-lavender";
    return `<button type="button" class="deck-card card ${tone}" data-go="#/deck/${encodeURIComponent(deck2.id)}">
    <div class="deck-top">
      <div class="deck-name grow">${escapeHtml(deck2.name)}</div>
      ${icon("next", 18)}
    </div>
    <div class="deck-desc">${escapeHtml(deck2.description || "")}</div>
    <div class="deck-meta"><span>\uC804\uCCB4 ${stats.total}\uAC1C \xB7 \uC644\uB8CC ${stats.mastered}\uAC1C</span><span>${stats.percent}%</span></div>
    <div class="progress"><span style="width:${stats.percent}%"></span></div>
  </button>`;
  }
  function sessionRow(session) {
    const accuracy = percent(session.correctCount || 0, session.answeredCount || 0);
    return `<div class="activity-row">
    <span class="dot"></span>
    <div class="grow"><div class="small"><b>${escapeHtml(sessionModeLabel(session.mode))}</b></div><div class="tiny muted">${escapeHtml(relativeLabel(session.startedAt))}</div></div>
    <span class="tag">${session.correctCount || 0}/${session.answeredCount || 0} \xB7 ${accuracy}%</span>
  </div>`;
  }
  function sessionModeLabel(mode) {
    return {
      DAILY: "\uC624\uB298\uC758 \uD559\uC2B5",
      REVIEW: "\uBCF5\uC2B5",
      WRONG_NOTE: "\uC624\uB2F5 \uB2E4\uC2DC \uD480\uAE30",
      DECK: "\uB2E8\uC5B4\uC7A5 \uD559\uC2B5",
      FLASHCARD: "\uD50C\uB798\uC2DC\uCE74\uB4DC"
    }[mode] || "\uD559\uC2B5";
  }
  function dueText(dueAt) {
    return dueLabel(dueAt);
  }

  // js/screens.js
  var WORD_TYPES = [
    { code: "WORD", label: "\uB2E8\uC5B4" },
    { code: "PHRASE", label: "\uC219\uC5B4" },
    { code: "PHRASAL_VERB", label: "\uAD6C\uB3D9\uC0AC" }
  ];
  var WEEKDAYS = [1, 2, 3, 4, 5, 6, 7].map((day) => ({ day, label: "\uC6D4\uD654\uC218\uBAA9\uAE08\uD1A0\uC77C"[day - 1] }));
  var POS_CHOICES = ["\uBA85\uC0AC", "\uB3D9\uC0AC", "\uD615\uC6A9\uC0AC", "\uBD80\uC0AC", "\uB3D9\uC0AC\uAD6C", "\uBA85\uC0AC\uAD6C", "\uC804\uCE58\uC0AC", "\uAE30\uD0C0"];
  var libraryQuery = "";
  var quizView = null;
  var flashcardView = null;
  function wordHref(id) {
    return `#/word/${encodeURIComponent(id)}`;
  }
  function deckHref(id) {
    return `#/deck/${encodeURIComponent(id)}`;
  }
  function quizHref(id) {
    return `#/quiz/${encodeURIComponent(id)}`;
  }
  function flashcardHref(id) {
    return `#/flashcard/${encodeURIComponent(id)}`;
  }
  function resultHref(id) {
    return `#/result/${encodeURIComponent(id)}`;
  }
  function pageHead(title, subtitle, trailing = "") {
    return `<div class="page-head"><div class="grow"><h1 class="page-title">${escapeHtml(title)}</h1>${subtitle ? `<p class="page-sub">${escapeHtml(subtitle)}</p>` : ""}</div>${trailing}</div>`;
  }
  function chip(label, selected, attrs = "") {
    return `<button type="button" class="chip ${selected ? "selected" : ""}" ${attrs}>${escapeHtml(label)}</button>`;
  }
  function iconTile(iconName, tone = "lavender", image = "") {
    if (image) return `<img class="tile-img" src="${escapeAttr(image)}" alt="">`;
    return `<span class="tile-ico ${tone}">${icon(iconName, 21)}</span>`;
  }
  function cardHeader(title, subtitle = "", leading = "", trailing = "") {
    return `<div class="row between mb-2"><div class="row grow">${leading}<div class="grow"><div class="card-title">${escapeHtml(title)}</div>${subtitle ? `<div class="card-sub">${escapeHtml(subtitle)}</div>` : ""}</div></div>${trailing}</div>`;
  }
  function settingsRow(label, control, hint = "") {
    return `<div class="setting-row"><div class="grow"><div class="setting-label">${escapeHtml(label)}</div>${hint ? `<div class="tiny muted">${escapeHtml(hint)}</div>` : ""}</div>${control}</div>`;
  }
  function switchControl(attrs, checked) {
    return `<label class="switch"><input type="checkbox" ${attrs} ${checked ? "checked" : ""}><span class="track"></span></label>`;
  }
  function lastSeenText(ms) {
    return relativeLabel(ms);
  }
  function sessionStartError(message) {
    if (message) toast(message, "warning", "info");
  }
  function beginSession(ctx, options = {}) {
    const {
      mode = "DAILY",
      flashcard: flashcard2 = false,
      count = null,
      deckId = null,
      types = void 0,
      gradeLevels = void 0,
      emptyMessage = "\uD559\uC2B5\uD560 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uD559\uC2B5 \uBC94\uC704\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694."
    } = options;
    const request = { mode };
    if (types !== void 0) request.types = types;
    if (gradeLevels !== void 0) request.gradeLevels = gradeLevels;
    if (deckId) request.deckId = deckId;
    if (count) {
      request.dailyGoal = count;
      request.dailyNewLimit = count;
    }
    let plan;
    try {
      plan = store.buildPlan(request);
    } catch {
      sessionStartError("\uD559\uC2B5 \uACC4\uD68D\uC744 \uB9CC\uB4E4\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
      return null;
    }
    let items = plan.items;
    if (count) items = items.slice(0, count);
    if (!items.length) {
      toast(emptyMessage, "warning", "info");
      return null;
    }
    const session = store.createSession(mode, items);
    ctx.navigate(flashcard2 || mode === "FLASHCARD" ? flashcardHref(session.id) : quizHref(session.id));
    return session;
  }
  function maybeGradeCompletion(ctx) {
    const completed = store.gradeCompletion();
    if (!completed) return;
    const next = completed.nextGrade;
    const title = completed.allComplete ? "\uBAA8\uB4E0 \uD559\uB144 \uC644\uB8CC! \u{1F389}" : `${completed.grade.label} \uB2E8\uC5B4 \uD559\uC2B5 \uC644\uB8CC! \u{1F389}`;
    const body = completed.allComplete ? "\uACE03 \uB2E8\uC5B4\uAE4C\uC9C0 \uBAA8\uB450 \uC554\uAE30 \uC644\uB8CC\uD588\uC5B4\uC694. \uC815\uB9D0 \uB300\uB2E8\uD574\uC694! \uD559\uC2B5 \uAE30\uB85D\uC740 \uADF8\uB300\uB85C \uB0A8\uC544 \uC788\uC73C\uB2C8 \uC5B8\uC81C\uB4E0 \uB2E4\uC2DC \uBCF5\uC2B5\uD560 \uC218 \uC788\uC5B4\uC694." : next ? `${completed.grade.label} \uB2E8\uC5B4 ${completed.total}\uAC1C\uB97C \uBAA8\uB450 \uC554\uAE30\uD588\uC5B4\uC694.<br>\uC774\uC81C ${escapeHtml(next.label)} \uB2E8\uC5B4\uB85C \uB118\uC5B4\uAC00 \uBCFC\uAE4C\uC694?` : "\uC774 \uD559\uB144 \uB2E8\uC5B4\uB97C \uBAA8\uB450 \uC554\uAE30\uD588\uC5B4\uC694.";
    const actions = next ? [
      { label: "\uB098\uC911\uC5D0", kind: "secondary", onClick: () => store.acknowledgeGradeCompletion(completed.grade) },
      {
        label: `${next.label} \uD559\uC2B5 \uC2DC\uC791`,
        kind: "primary",
        onClick: () => {
          store.acknowledgeGradeCompletion(completed.grade);
          store.updatePrefs({ gradeLevel: next.code });
          toast(`${next.label} \uB2E8\uC5B4\uB85C \uD559\uC2B5 \uBC94\uC704\uB97C \uBC14\uAFE8\uC5B4\uC694.`, "success", "check");
          ctx.rerender();
        }
      }
    ] : [{ label: "\uD655\uC778", kind: "primary", onClick: () => {
      store.acknowledgeGradeCompletion(completed.grade);
      ctx.rerender();
    } }];
    openModal({
      title,
      iconName: "trophy",
      body: `<p class="modal-text">${body}</p>`,
      actions
    });
  }
  function home(ctx) {
    const prefs = store.prefs;
    const stats = store.stats();
    const plan = store.buildPlan({ mode: "DAILY" });
    const goal = Math.max(1, Number(prefs.dailyGoal) || 10);
    const todayPercent = clamp(percent(stats.studiedTodayCount, goal), 0, 100);
    const name = (prefs.userName || "\uD559\uC2B5\uC790").trim();
    const resume = store.unfinishedSession();
    const recent = store.recentSessions(4);
    const gradeProgress = store.currentGradeProgress();
    const canStart = plan.items.length > 0;
    const meta = `${grade(prefs.gradeLevel).label}${gradeProgress ? ` \xB7 \uC554\uAE30 \uC644\uB8CC ${gradeProgress.mastered}/${gradeProgress.total}\uAC1C` : ""} \xB7 \uD558\uB8E8 \uBAA9\uD45C ${goal}\uAC1C`;
    const quickTiles = [
      { image: "assets/icon_vocabulary.png", label: "\uB2E8\uC5B4\uC7A5 \uBC14\uB85C\uAC00\uAE30", href: "#/library" },
      { image: "assets/icon_wrong_answer.png", label: "\uC624\uB2F5\uB178\uD2B8 \uBCF5\uC2B5\uD558\uAE30", href: "#/wrong-notes" },
      { image: "assets/icon_quiz.png", label: "\uD14C\uC2A4\uD2B8 \uC2E4\uB825 \uCCB4\uD06C", href: "#/test" },
      { icon: "chart", label: "\uD559\uC2B5\uD1B5\uACC4 \uD655\uC778\uD558\uAE30", href: "#/profile" }
    ];
    const html = `<div class="page">
    <div class="home-grid">
      <div class="span-2 home-header">
        <div class="home-greeting">
          <div class="row between">
            <div class="grow">
              <h1>${escapeHtml(name)}\uB2D8,</h1>
              <p>\uC624\uB298\uB3C4 \uC990\uAC70\uC6B4 \uD558\uB8E8\uC608\uC694 \u{1F60A}</p>
            </div>
            <button type="button" class="icon-btn" data-go="#/profile" aria-label="\uC54C\uB9BC \uC124\uC815">${icon("bell", 21)}</button>
          </div>
          <div class="home-meta">${escapeHtml(meta)}</div>
        </div>
      </div>

      <section class="card plan-card span-2">
        <div class="row between mb-2">
          <div class="card-title">\uC624\uB298\uC758 \uD559\uC2B5</div>
          ${tag(`\uBAA9\uD45C ${goal}\uAC1C`, "lavender")}
        </div>
        <div class="plan-top">
          ${progressRing(todayPercent, `${todayPercent}%`, `${stats.studiedTodayCount} / ${goal}\uAC1C`)}
          <div class="plan-stats">
            <div class="icon-stat">
              <span class="ico-box" style="background:var(--primary-soft);color:var(--primary-dark)">${icon("sparkle", 18)}</span>
              <span class="label">\uC0C8 \uB2E8\uC5B4</span><span class="value">${plan.newItemCount}\uAC1C</span>
            </div>
            <div class="icon-stat">
              <span class="ico-box" style="background:var(--mint-soft);color:#1a705f">${icon("refresh", 18)}</span>
              <span class="label">\uBCF5\uC2B5 \uB2E8\uC5B4</span><span class="value">${plan.reviewItemCount}\uAC1C</span>
            </div>
            <div class="icon-stat">
              <span class="ico-box" style="background:var(--pink);color:var(--pink-ink)">${icon("flame", 18)}</span>
              <span class="label">\uC5F0\uC18D \uD559\uC2B5</span><span class="value">${store.streakDays()}\uC77C</span>
            </div>
          </div>
        </div>
        <button type="button" class="btn primary" data-start-daily ${canStart ? "" : "disabled"}>${icon("play", 17)}\uC624\uB298 \uD559\uC2B5 \uC2DC\uC791</button>
        <button type="button" class="btn secondary" data-start-flashcard ${canStart ? "" : "disabled"}>${icon("flip", 17)}\uD50C\uB798\uC2DC\uCE74\uB4DC\uB85C \uD6D1\uC5B4\uBCF4\uAE30</button>
        ${stats.wrongNoteCount > 0 ? `<button type="button" class="text-btn block" data-go="#/wrong-notes">\uC624\uB2F5\uB178\uD2B8 ${stats.wrongNoteCount}\uAC1C \uB2E4\uC2DC \uD480\uAE30</button>` : ""}
        ${!canStart ? `<div class="mt-3">${infoBanner("\uC9C0\uAE08 \uD480 \uBB38\uC81C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uD50C\uB798\uC2DC\uCE74\uB4DC\uB85C \uB2E8\uC5B4\uB97C \uD6D1\uC5B4\uBCF4\uAC70\uB098, \uD559\uC2B5\uD1B5\uACC4\uC5D0\uC11C \uD559\uC2B5 \uBC94\uC704\uB97C \uB113\uD600 \uBCF4\uC138\uC694.")}</div>` : ""}
      </section>

      ${resume ? `<section class="card span-2 resume-card">
        <div class="row between">
          <div class="grow">
            <div class="card-title">\uC774\uC5B4\uC11C \uD558\uAE30</div>
            <div class="card-sub">\uB05D\uB0B4\uC9C0 \uBABB\uD55C \uD559\uC2B5\uC774 \uC788\uC2B5\uB2C8\uB2E4.</div>
          </div>
          ${tag(`${resume.answeredCount} / ${resume.targetCount}`)}
        </div>
        <div class="mt-2">${kv("\uC885\uB958", sessionModeLabel(resume.mode))}</div>
        <button type="button" class="btn primary mt-2" data-resume>${icon("refresh", 17)}\uC774\uC5B4\uC11C \uD559\uC2B5</button>
      </section>` : ""}

      <section class="card quote-card span-2">
        <div class="quote-text">\u201C\uAFB8\uC900\uD788 \uC313\uC740 \uB2E8\uC5B4\uAC00 \uB108\uC758 \uAC00\uB2A5\uC131\uC744 \uB354 \uB113\uD600 \uC904 \uAC70\uC57C.\u201D</div>
        <div class="quote-source">VocaBloom</div>
      </section>

      <section class="span-2">
        ${sectionHeader("\uBE60\uB978 \uC774\uB3D9")}
        <div class="quick-grid mt-2">
          ${quickTiles.map((tile) => `<button type="button" class="quick-tile" data-go="${tile.href}">
            ${tile.image ? `<img src="${tile.image}" alt="">` : `<span class="quick-icon">${icon(tile.icon, 28)}</span>`}
            <span class="quick-label">${escapeHtml(tile.label)}</span>
          </button>`).join("")}
        </div>
      </section>

      <section class="card span-2">
        ${cardHeader("\uD559\uC2B5 \uD604\uD669", `\uB2E8\uC5B4 ${stats.totalVocabulary}\uAC1C \uC911`, iconTile("chart", "lavender"))}
        ${statRow([
      { label: "\uC0C8 \uB2E8\uC5B4", value: stats.newCount },
      { label: "\uD559\uC2B5 \uC911", value: stats.learningCount },
      { label: "\uBCF5\uC2B5 \uC911", value: stats.reviewCount },
      { label: "\uC554\uAE30 \uC644\uB8CC", value: stats.masteredCount }
    ])}
        <div class="mt-3">
          ${kv("\uC9C0\uAE08 \uBCF5\uC2B5\uD560 \uB2E8\uC5B4", `${stats.dueNowCount}\uAC1C`)}
          ${kv("\uC624\uB2F5\uB178\uD2B8\uC5D0 \uB0A8\uC740 \uB2E8\uC5B4", `${stats.wrongNoteCount}\uAC1C`)}
          ${stats.studiedTodayCount > 0 ? kv("\uC624\uB298 \uC815\uB2F5\uB960", `${percent(stats.correctTodayCount, stats.studiedTodayCount)}% (${stats.correctTodayCount}/${stats.studiedTodayCount})`) : ""}
        </div>
      </section>

      ${recent.length ? `<section class="span-2">
        ${sectionHeader("\uCD5C\uADFC \uD559\uC2B5", "", tag(`${recent.length}\uAC74`))}
        <div class="card mt-2 recent-list">
          ${recent.map((session) => `<button type="button" class="activity-btn" data-go="${resultHref(session.id)}">${sessionRow(session)}</button>`).join("")}
        </div>
      </section>` : ""}
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b, _c;
        (_a = root.querySelector("[data-start-daily]")) == null ? void 0 : _a.addEventListener("click", () => {
          beginSession(ctx, { mode: "DAILY" });
        });
        (_b = root.querySelector("[data-start-flashcard]")) == null ? void 0 : _b.addEventListener("click", () => {
          beginSession(ctx, { mode: "FLASHCARD", flashcard: true, emptyMessage: "\uBCFC \uCE74\uB4DC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." });
        });
        (_c = root.querySelector("[data-resume]")) == null ? void 0 : _c.addEventListener("click", () => {
          const session = store.unfinishedSession();
          if (!session) {
            toast("\uC774\uC5B4\uC11C \uD560 \uD559\uC2B5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.");
            ctx.rerender();
            return;
          }
          ctx.navigate(session.mode === "FLASHCARD" ? flashcardHref(session.id) : quizHref(session.id));
        });
        maybeGradeCompletion(ctx);
      }
    };
  }
  function deckFormModal(existing, onSaved) {
    const body = `
    <div class="form-grid">
      <div class="field"><label for="deck-name-input">\uC774\uB984</label>
        <input class="input" id="deck-name-input" maxlength="30" placeholder="\uC608: \uC2DC\uD5D8 \uB300\uBE44 \uB2E8\uC5B4" value="${escapeAttr((existing == null ? void 0 : existing.name) || "")}">
      </div>
      <div class="field"><label for="deck-desc-input">\uC124\uBA85 (\uC120\uD0DD)</label>
        <textarea class="textarea" id="deck-desc-input" maxlength="120" placeholder="\uC774 \uB2E8\uC5B4\uC7A5\uC5D0 \uB300\uD55C \uC9E7\uC740 \uC124\uBA85">${escapeHtml((existing == null ? void 0 : existing.description) || "")}</textarea>
      </div>
    </div>`;
    openModal({
      title: existing ? "\uB2E8\uC5B4\uC7A5 \uC815\uBCF4" : "\uC0C8 \uB2E8\uC5B4\uC7A5",
      iconName: existing ? "edit" : "plus",
      body,
      actions: [
        { label: "\uCDE8\uC18C", kind: "secondary" },
        {
          label: "\uC800\uC7A5",
          kind: "primary",
          onClick: ({ modal }) => {
            const name = modal.querySelector("#deck-name-input").value.trim();
            const description = modal.querySelector("#deck-desc-input").value.trim();
            if (!name) {
              toast("\uB2E8\uC5B4\uC7A5 \uC774\uB984\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.", "warning", "info");
              return false;
            }
            if (existing) store.updateDeck(existing.id, name, description);
            else store.createDeck(name, description);
            toast(existing ? "\uB2E8\uC5B4\uC7A5 \uC815\uBCF4\uB97C \uC800\uC7A5\uD588\uC5B4\uC694." : "\uC0C8 \uB2E8\uC5B4\uC7A5\uC744 \uB9CC\uB4E4\uC5C8\uC5B4\uC694.", "success", "check");
            if (onSaved) onSaved();
            return true;
          }
        }
      ]
    });
  }
  function libraryDeckSection(ctx) {
    const userDecks = store.userDecks();
    const builtIns = store.builtInDecks();
    return `
    <section class="mt-3">
      ${sectionHeader("\uB0B4 \uB2E8\uC5B4\uC7A5", `${userDecks.length}\uAC1C`, `<button type="button" class="btn small soft" id="new-deck-btn">${icon("plus", 15)}\uC0C8 \uB2E8\uC5B4\uC7A5</button>`)}
      ${userDecks.length ? `<div class="deck-grid mt-2">${userDecks.map((deck2) => deckCard(deck2, store.deckStats(deck2))).join("")}</div>` : `<div class="card mt-2">${emptyState({
      title: "\uC544\uC9C1 \uB0B4 \uB2E8\uC5B4\uC7A5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4",
      message: "\uC0C8 \uB2E8\uC5B4\uC7A5\uC744 \uB9CC\uB4E4\uACE0 \uC6D0\uD558\uB294 \uB2E8\uC5B4\uB97C \uBAA8\uC544 \uBCF4\uC138\uC694.",
      image: "assets/illust_my_vocabulary.png",
      actionLabel: "\uCCAB \uB2E8\uC5B4\uC7A5 \uB9CC\uB4E4\uAE30",
      actionId: "empty-new-deck"
    })}</div>`}
    </section>
    <section class="mt-3">
      ${sectionHeader("\uAE30\uBCF8 \uB2E8\uC5B4\uC7A5", `${builtIns.length}\uAC1C`)}
      <div class="deck-grid mt-2">${builtIns.map((deck2) => deckCard(deck2, store.deckStats(deck2))).join("")}</div>
    </section>`;
  }
  function libraryAllTab(ctx, gradeFilter) {
    const words = store.libraryWords({ tab: 0, gradeFilter, query: libraryQuery });
    const shown = words.slice(0, 120);
    const wrongCount = store.wrongNoteEntries().length;
    return `
    <div class="chip-scroll mt-2">
      ${chip("\uC804\uCCB4", !gradeFilter, 'data-lib-grade=""')}
      ${GRADES.map((item) => chip(item.label, gradeFilter === item.code, `data-lib-grade="${item.code}"`)).join("")}
    </div>

    <div class="search-wrap mt-3">
      ${icon("search", 19, "search-ico")}
      <input class="input" id="library-search" type="search" maxlength="${MAX_QUERY_LENGTH}" autocomplete="off"
        placeholder="\uB2E8\uC5B4\uB098 \uB73B \uAC80\uC0C9" value="${escapeAttr(libraryQuery)}" aria-label="\uB2E8\uC5B4\uB098 \uB73B \uAC80\uC0C9">
      <button type="button" class="icon-btn search-clear ${libraryQuery ? "" : "hidden"}" id="library-search-clear" aria-label="\uAC80\uC0C9\uC5B4 \uC9C0\uC6B0\uAE30">${icon("close", 18)}</button>
    </div>

    <div id="library-extras">
      <div class="stack mt-3">
        <button type="button" class="feature-card card tint-pink" data-go="#/wrong-notes">
          <img src="assets/illust_wrong_answer.png" alt="">
          <div class="grow"><div class="title">\uC624\uB2F5\uB178\uD2B8</div><div class="sub">\uD2C0\uB9B0 \uB2E8\uC5B4\uB9CC \uBAA8\uC544\uC11C \uC9D1\uC911 \uBCF5\uC2B5\uD574\uC694</div></div>
          <span class="badge">${wrongCount}\uAC1C</span>
          ${icon("next", 17)}
        </button>
        <button type="button" class="feature-card card tint-mint" data-lib-tab="1">
          <img src="assets/illust_my_vocabulary.png" alt="">
          <div class="grow"><div class="title">\uB0B4 \uB2E8\uC5B4\uC7A5</div><div class="sub">\uB098\uB9CC\uC758 \uB2E8\uC5B4\uB97C \uCD94\uAC00\uD574 \uD559\uC2B5\uD560 \uC218 \uC788\uC5B4\uC694</div></div>
          <span class="badge">${store.userDecks().length}\uAC1C</span>
          ${icon("next", 17)}
        </button>
      </div>
      ${libraryDeckSection(ctx)}
    </div>

    <section class="mt-3">
      ${sectionHeader("\uB2E8\uC5B4 \uBAA9\uB85D", "", `<span class="tag" id="library-count-label">${words.length}\uAC1C</span>`)}
      <div class="word-list mt-2" id="library-list">${shown.map((word2) => wordRow(word2)).join("")}</div>
      <div class="list-note tiny muted" id="library-note">${words.length > 120 ? `\uC804\uCCB4 ${words.length}\uAC1C \uC911 120\uAC1C\uB9CC \uD45C\uC2DC\uD569\uB2C8\uB2E4. \uAC80\uC0C9\uC5B4\uB97C \uB354 \uC881\uD600 \uBCF4\uC138\uC694.` : ""}</div>
    </section>`;
  }
  function libraryMyDecksTab(ctx) {
    const userWords = store.state.userWords.map((word2) => store.getWord(word2.id)).filter(Boolean);
    return `
    <div class="btn-row one mt-2">
      <button type="button" class="btn primary" id="new-deck-btn">${icon("plus", 17)}\uC0C8 \uB2E8\uC5B4\uC7A5 \uB9CC\uB4E4\uAE30</button>
      <button type="button" class="btn secondary" data-go="#/word-edit">${icon("plus", 17)}\uC0C8 \uB2E8\uC5B4 \uCD94\uAC00</button>
    </div>
    ${libraryDeckSection(ctx)}
    <section class="mt-3">
      ${sectionHeader("\uB0B4\uAC00 \uCD94\uAC00\uD55C \uB2E8\uC5B4", `${userWords.length}\uAC1C`)}
      ${userWords.length ? `<div class="word-list mt-2">${userWords.map((word2) => wordRow(word2)).join("")}</div>` : `<div class="card mt-2">${emptyState({
      title: "\uC9C1\uC811 \uCD94\uAC00\uD55C \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
      message: "\uC2DC\uD5D8\uC5D0 \uB098\uC624\uB294 \uB2E8\uC5B4\uB098 \uD5F7\uAC08\uB9AC\uB294 \uD45C\uD604\uC744 \uB0B4 \uB2E8\uC5B4\uC7A5\uC5D0 \uB2F4\uC544 \uBCF4\uC138\uC694.",
      iconName: "bookOpen",
      actionLabel: "\uC0C8 \uB2E8\uC5B4 \uCD94\uAC00",
      actionHash: "#/word-edit"
    })}</div>`}
    </section>`;
  }
  function libraryFavoritesTab(ctx) {
    const favorites = store.state.favorites.map((id) => store.getWord(id)).filter(Boolean);
    return `
    <div class="mt-2">
      ${sectionHeader("\uC990\uACA8\uCC3E\uAE30", `\uB4F1\uB85D\uD55C \uB2E8\uC5B4 ${favorites.length}\uAC1C \xB7 \uD558\uD2B8\uB97C \uB2E4\uC2DC \uB204\uB974\uBA74 \uD574\uC81C\uB429\uB2C8\uB2E4`, tag("\uD558\uD2B8"))}
    </div>
    ${favorites.length ? `<div class="word-list mt-2">${favorites.map((word2) => wordRow(word2, { favorite: true })).join("")}</div>` : `<div class="card mt-2">${emptyState({
      title: "\uC990\uACA8\uCC3E\uAE30\uD55C \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
      message: "\uB2E8\uC5B4 \uC0C1\uC138\uB098 \uAC80\uC0C9 \uACB0\uACFC\uC5D0\uC11C \uD558\uD2B8\uB97C \uB204\uB974\uBA74 \uC774\uACF3\uC5D0 \uBAA8\uC785\uB2C8\uB2E4.",
      iconName: "heart",
      actionLabel: "\uB2E8\uC5B4\uC7A5 \uB458\uB7EC\uBCF4\uAE30",
      actionHash: "#/library"
    })}</div>`}`;
  }
  function library(ctx) {
    const tab = clamp(Number(store.state.ui.libraryTab) || 0, 0, 2);
    const gradeFilter = store.state.ui.libraryGrade || null;
    const total = store.allWords.length;
    const body = tab === 1 ? libraryMyDecksTab(ctx) : tab === 2 ? libraryFavoritesTab(ctx) : libraryAllTab(ctx, gradeFilter);
    const html = `<div class="page">
    ${pageHead(
      "\uB2E8\uC5B4\uC7A5",
      `\uC804\uCCB4 ${total}\uAC1C \xB7 \uC9C0\uAE08 \uBCF4\uC774\uB294 \uB2E8\uC5B4 ${store.libraryWords({ tab, gradeFilter, query: tab === 2 ? "" : libraryQuery }).length}\uAC1C`,
      `<button type="button" class="icon-btn" id="library-focus-search" aria-label="\uB2E8\uC5B4 \uAC80\uC0C9">${icon("search", 21)}</button>`
    )}
    <div class="pill-tabs">
      ${["\uC804\uCCB4", "\uB0B4 \uB2E8\uC5B4\uC7A5", "\uC990\uACA8\uCC3E\uAE30"].map((label, index) => `<button type="button" class="${tab === index ? "selected" : ""}" data-lib-tab="${index}">${label}</button>`).join("")}
    </div>
    ${body}
    ${tab !== 1 ? `<button type="button" class="fab" data-go="#/word-edit" aria-label="\uB2E8\uC5B4 \uCD94\uAC00">${icon("plus", 24)}</button>` : ""}
  </div>`;
    return {
      html,
      mount(root) {
        var _a;
        const rerender = () => ctx.rerender();
        root.querySelectorAll("[data-lib-tab]").forEach((button) => {
          button.addEventListener("click", () => {
            const next = Number(button.dataset.libTab);
            if (next === tab) return;
            store.state.ui.libraryTab = next;
            libraryQuery = "";
            store.save();
            rerender();
          });
        });
        root.querySelectorAll("[data-lib-grade]").forEach((button) => {
          button.addEventListener("click", () => {
            store.state.ui.libraryGrade = button.dataset.libGrade || null;
            libraryQuery = "";
            store.save();
            rerender();
          });
        });
        const bindNewDeck = () => {
          root.querySelectorAll("#new-deck-btn, #empty-new-deck").forEach((button) => {
            button.addEventListener("click", () => deckFormModal(null, rerender));
          });
        };
        bindNewDeck();
        const search = root.querySelector("#library-search");
        if (search) {
          const clear = root.querySelector("#library-search-clear");
          const list = root.querySelector("#library-list");
          const note = root.querySelector("#library-note");
          const countLabel = root.querySelector("#library-count-label");
          const extras = root.querySelector("#library-extras");
          const subtitle = root.querySelector(".page-sub");
          const apply = () => {
            var _a2;
            libraryQuery = search.value.slice(0, MAX_QUERY_LENGTH);
            const words = store.libraryWords({ tab: 0, gradeFilter: store.state.ui.libraryGrade || null, query: libraryQuery });
            list.innerHTML = words.slice(0, 120).map((word2) => wordRow(word2)).join("") || `<div class="card">${emptyState({
              title: "\uC870\uAC74\uC5D0 \uB9DE\uB294 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
              message: "\uAC80\uC0C9\uC5B4\uB97C \uBC14\uAFB8\uAC70\uB098 \uD559\uB144 \uD544\uD130\uB97C \uCD08\uAE30\uD654\uD574 \uBCF4\uC138\uC694.",
              iconName: "search",
              actionLabel: "\uD544\uD130 \uCD08\uAE30\uD654",
              actionId: "library-reset"
            })}</div>`;
            countLabel.textContent = `${words.length}\uAC1C`;
            note.textContent = words.length > 120 ? `\uC804\uCCB4 ${words.length}\uAC1C \uC911 120\uAC1C\uB9CC \uD45C\uC2DC\uD569\uB2C8\uB2E4. \uAC80\uC0C9\uC5B4\uB97C \uB354 \uC881\uD600 \uBCF4\uC138\uC694.` : "";
            const active = Boolean(looseKey(libraryQuery));
            if (extras) extras.classList.toggle("hidden", active);
            if (subtitle) subtitle.textContent = `\uC804\uCCB4 ${total}\uAC1C \xB7 \uC9C0\uAE08 \uBCF4\uC774\uB294 \uB2E8\uC5B4 ${words.length}\uAC1C`;
            if (clear) clear.classList.toggle("hidden", !libraryQuery);
            (_a2 = list.querySelector("#library-reset")) == null ? void 0 : _a2.addEventListener("click", () => {
              search.value = "";
              store.state.ui.libraryGrade = null;
              store.save();
              apply();
            });
          };
          let timer = 0;
          search.addEventListener("input", () => {
            clearTimeout(timer);
            timer = setTimeout(apply, 140);
          });
          search.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              clearTimeout(timer);
              apply();
            }
          });
          clear == null ? void 0 : clear.addEventListener("click", () => {
            search.value = "";
            apply();
            search.focus();
          });
        }
        (_a = root.querySelector("#library-focus-search")) == null ? void 0 : _a.addEventListener("click", () => {
          var _a2;
          if (tab !== 0) {
            store.state.ui.libraryTab = 0;
            store.save();
            rerender();
            return;
          }
          (_a2 = root.querySelector("#library-search")) == null ? void 0 : _a2.focus();
        });
      }
    };
  }
  function test(ctx) {
    const prefs = store.prefs;
    const stats = store.stats();
    const plan = store.buildPlan({ mode: "DAILY" });
    const count = clamp(Number(store.state.ui.testCount) || 10, 5, 30);
    const gradeFilter = store.state.ui.testGrade || null;
    const request = { mode: "DAILY", dailyGoal: count, dailyNewLimit: count };
    if (gradeFilter) request.gradeLevels = [gradeFilter];
    const testPlan = store.buildPlan(request);
    const plannedCount = Math.min(count, testPlan.items.length);
    const html = `<div class="page">
    ${pageHead("\uD14C\uC2A4\uD2B8", "\uAC1D\uAD00\uC2DD\uACFC \uC9C1\uC811 \uC785\uB825 \uBB38\uC81C\uB85C \uC2E4\uB825\uC744 \uD655\uC778\uD569\uB2C8\uB2E4.")}
    <div class="home-grid">
      <section class="card span-2">
        <div class="row mb-2">
          <span class="tile-ico lavender">${icon("sparkle", 21)}</span>
          <div class="grow">
            <div class="card-title">\uC624\uB298\uC758 \uD559\uC2B5</div>
            <div class="card-sub">\uB9CC\uAE30 \uBCF5\uC2B5\uC744 \uBA3C\uC800 \uD480\uACE0 \uB0A8\uC740 \uC790\uB9AC\uC5D0 \uC0C8 \uB2E8\uC5B4\uB97C \uB123\uC2B5\uB2C8\uB2E4.</div>
          </div>
        </div>
        ${statRow([
      { label: "\uBCF5\uC2B5\uD560 \uB2E8\uC5B4", value: `${plan.reviewItemCount}` },
      { label: "\uC0C8 \uB2E8\uC5B4", value: `${plan.newItemCount}` },
      { label: "\uC624\uB298 \uBAA9\uD45C", value: `${prefs.dailyGoal}` }
    ])}
        <div class="mt-3">
          <div class="tiny muted mb-2">\uBB38\uC81C \uC218</div>
          <div class="chip-row">
            ${[5, 10, 15, 20, 30].map((value) => chip(`${value}\uBB38\uC81C`, count === value, `data-test-count="${value}"`)).join("")}
          </div>
        </div>
        <div class="mt-3">
          <div class="tiny muted mb-2">\uD559\uB144 \uBC94\uC704</div>
          <div class="chip-scroll">
            ${chip("\uB0B4 \uD559\uC2B5 \uBC94\uC704", !gradeFilter, 'data-test-grade=""')}
            ${GRADES.map((item) => chip(item.label, gradeFilter === item.code, `data-test-grade="${item.code}"`)).join("")}
          </div>
        </div>
        <div class="mt-2">${infoBanner(gradeFilter ? `${gradeLabel(gradeFilter)} \uB2E8\uC5B4\uB9CC \uACE8\uB77C \uCD9C\uC81C\uD569\uB2C8\uB2E4.` : `\uD604\uC7AC ${grade(prefs.gradeLevel).label} \uC774\uD558 \uD559\uB144\uC758 \uB2E8\uC5B4\uAC00 \uCD9C\uC81C\uB429\uB2C8\uB2E4.`)}</div>
        <button type="button" class="btn primary mt-2" data-start-test="daily" ${plannedCount ? "" : "disabled"}>
          ${icon("play", 17)}\uD559\uC2B5 \uC2DC\uC791 (${plannedCount}\uBB38\uC81C)
        </button>
      </section>

      <section class="card">
        <div class="row mb-2">
          <span class="tile-ico pink">${icon("clock", 21)}</span>
          <div class="grow"><div class="card-title">\uBCF5\uC2B5\uB9CC \uD480\uAE30</div><div class="card-sub">\uC624\uB298 \uB9CC\uAE30\uAC00 \uB41C \uB2E8\uC5B4\uB9CC \uACE8\uB77C \uD489\uB2C8\uB2E4.</div></div>
        </div>
        <div class="row between small"><span class="muted">\uC9C0\uAE08 \uBCF5\uC2B5\uD560 \uB2E8\uC5B4</span>${tag(`${stats.dueNowCount}\uAC1C`)}</div>
        <button type="button" class="btn secondary mt-3" data-start-test="review" ${stats.dueNowCount ? "" : "disabled"}>${icon("refresh", 17)}\uBCF5\uC2B5 \uC2DC\uC791</button>
      </section>

      <section class="card">
        <div class="row mb-2">
          <span class="tile-ico mint">${icon("warn", 21)}</span>
          <div class="grow"><div class="card-title">\uC624\uB2F5\uB9CC \uB2E4\uC2DC \uD480\uAE30</div><div class="card-sub">\uD2C0\uB9B0 \uB2E8\uC5B4\uB97C \uB2E4\uC2DC \uD480\uC5B4 \uC624\uB2F5\uB178\uD2B8\uB97C \uC815\uB9AC\uD569\uB2C8\uB2E4.</div></div>
        </div>
        <div class="row between small"><span class="muted">\uC624\uB2F5\uB178\uD2B8\uC5D0 \uB0A8\uC740 \uB2E8\uC5B4</span>${tag(`${stats.wrongNoteCount}\uAC1C`)}</div>
        <button type="button" class="btn secondary mt-3" data-start-test="wrong" ${stats.wrongNoteCount ? "" : "disabled"}>${icon("target", 17)}\uC624\uB2F5 \uB2E4\uC2DC \uD480\uAE30</button>
      </section>

      <section class="card">
        <div class="row mb-2">
          <span class="tile-ico lavender">${icon("flip", 21)}</span>
          <div class="grow"><div class="card-title">\uD50C\uB798\uC2DC\uCE74\uB4DC\uB85C \uD6D1\uC5B4\uBCF4\uAE30</div><div class="card-sub">\uCC44\uC810 \uC5C6\uC774 \uB73B\uB9CC \uBE60\uB974\uAC8C \uD655\uC778\uD558\uACE0 \uC2F6\uC744 \uB54C \uC501\uB2C8\uB2E4.</div></div>
        </div>
        <button type="button" class="btn secondary" data-start-test="flashcard">${icon("flip", 17)}\uD50C\uB798\uC2DC\uCE74\uB4DC \uC2DC\uC791</button>
      </section>

      <section class="card">
        <div class="card-title mb-2">\uBB38\uC81C \uC720\uD615</div>
        ${infoBanner("\uBB38\uC81C\uB294 \uC601\uC5B4\u2192\uD55C\uAE00 \uB73B \uACE0\uB974\uAE30, \uD55C\uAE00\u2192\uC601\uC5B4 \uACE0\uB974\uAE30, \uC601\uC5B4 \uC9C1\uC811 \uC785\uB825\uC73C\uB85C \uC11E\uC5EC \uB098\uC635\uB2C8\uB2E4. \uC9C1\uC811 \uC785\uB825\uC740 \uB300\uC18C\uBB38\uC790\uC640 \uC55E\uB4A4 \uACF5\uBC31\uC744 \uAD6C\uBD84\uD558\uC9C0 \uC54A\uC9C0\uB9CC \uCCA0\uC790\uAC00 \uC815\uD655\uD574\uC57C \uC815\uB2F5\uC785\uB2C8\uB2E4.")}
        <p class="small muted mt-2">\uD50C\uB798\uC2DC\uCE74\uB4DC\uC5D0\uC11C \uACE0\uB978 \u2018\uC54C\uACA0\uC5B4/\uB2E4\uC2DC \uBCF4\uAE30\u2019\uB294 \uCC38\uACE0\uC6A9\uC774\uBA70, \uBCF5\uC2B5 \uAC04\uACA9\uC740 \uD034\uC988 \uC815\uB2F5\uC744 \uAE30\uC900\uC73C\uB85C \uC815\uD574\uC9D1\uB2C8\uB2E4.</p>
      </section>
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        root.querySelectorAll("[data-test-count]").forEach((button) => {
          button.addEventListener("click", () => {
            store.state.ui.testCount = Number(button.dataset.testCount);
            store.save();
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-test-grade]").forEach((button) => {
          button.addEventListener("click", () => {
            store.state.ui.testGrade = button.dataset.testGrade || null;
            store.save();
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-start-test]").forEach((button) => {
          button.addEventListener("click", () => {
            const mode = button.dataset.startTest;
            const gradeLevels = gradeFilter ? [gradeFilter] : void 0;
            if (mode === "daily") {
              beginSession(ctx, { mode: "DAILY", count, gradeLevels, emptyMessage: "\uD559\uC2B5\uD560 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uD559\uC2B5\uD1B5\uACC4\uC5D0\uC11C \uD559\uC2B5 \uBC94\uC704\uB97C \uD655\uC778\uD574 \uC8FC\uC138\uC694." });
            } else if (mode === "review") {
              beginSession(ctx, { mode: "REVIEW", count, gradeLevels, emptyMessage: "\uC9C0\uAE08 \uBCF5\uC2B5\uD560 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." });
            } else if (mode === "wrong") {
              beginSession(ctx, { mode: "WRONG_NOTE", count, gradeLevels, emptyMessage: "\uC544\uC9C1 \uD2C0\uB9B0 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." });
            } else {
              beginSession(ctx, { mode: "FLASHCARD", flashcard: true, count, gradeLevels, emptyMessage: "\uBCFC \uCE74\uB4DC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." });
            }
          });
        });
      }
    };
  }
  function profile(ctx) {
    var _a, _b, _c, _d;
    const prefs = store.prefs;
    const stats = store.stats();
    const goal = Math.max(1, prefs.dailyGoal);
    const todayPercent = clamp(percent(stats.studiedTodayCount, goal), 0, 100);
    const seed = store.seedInfo();
    const counts = seed.counts || {};
    const progress = store.gradeProgress();
    const recent = store.recentSessions(6);
    const ttsIssue = prefs.ttsEnabled ? ttsProblem() : null;
    const permission = notificationPermission();
    const timeValue = `${String(prefs.dailyReminderHour ?? 20).padStart(2, "0")}:${String(prefs.dailyReminderMinute ?? 0).padStart(2, "0")}`;
    const reminderSchedule = prefs.reminderSchedule || {};
    const activeTypeCount = store.activeTypes().length;
    const attribution = [
      ["\uAC80\uC218 \uB2E8\uC5B4 \xB7 \uC6D0\uBB38 \uB73B \xB7 \uC608\uBB38", "\uC81C\uACF5\uBC1B\uC740 \uC9111~\uACE03 \uD559\uB144\uBCC4 \uAC80\uC218 \uC5D1\uC140 6\uAC1C (7,061\uAC1C)"],
      ["\uAE30\uC874 \uBCF4\uC874 \uB2E8\uC5B4", "\uAE30\uC874 \uBC88\uB4E4 CSV \uC911 \uAC80\uC218 \uBAA9\uB85D\uC5D0 \uC5C6\uB294 877\uAC1C"],
      ["\uC774\uC804 \uBC88\uB4E4 \uD559\uB144 \uAE30\uC900", "\uAD50\uC721\uBD80 \u300C\uAE30\uBCF8 \uC5B4\uD718 3,000\u300D(2022) \uACF5\uAC1C \uBAA9\uB85D"],
      ["\uC774\uC804 \uBC88\uB4E4 \uCD94\uAC00 \uB73B", "\uB124\uC774\uBC84 \uC601\uC5B4\uC0AC\uC804\uC758 \uC625\uC2A4\uD37C\uB4DC \uC601\uD55C\uC0AC\uC804 \uB73B (\uB2E8\uC5B4\uB2F9 \uCD5C\uB300 3\uAC1C)"],
      ["\uBC1C\uC74C\uAE30\uD638(IPA)", "Wiktionary (CC BY-SA)"],
      ["\uC608\uBB38 \xB7 \uD574\uC11D", "Tatoeba (CC BY 2.0 FR) \uBC0F \uC774 \uC571\uC5D0\uC11C \uC9C1\uC811 \uC4F4 \uD559\uC2B5\uC6A9 \uBB38\uC7A5"]
    ];
    const html = `<div class="page">
    ${pageHead("\uD559\uC2B5\uD1B5\uACC4", "\uD559\uC2B5 \uAE30\uB85D\uACFC \uC124\uC815\uC744 \uD55C\uACF3\uC5D0\uC11C \uD655\uC778\uD569\uB2C8\uB2E4.", `<span class="page-head-icon">${icon("settings", 22)}</span>`)}
    <div class="home-grid">
      <section class="card span-2">
        ${cardHeader("\uD559\uC2B5 \uD604\uD669", "", iconTile("chart", "lavender"), tag(`\uB2E8\uC5B4 ${stats.totalVocabulary}\uAC1C`))}
        <div class="plan-top">
          ${progressRing(todayPercent, `${stats.studiedTodayCount}`, `\uC624\uB298 / \uBAA9\uD45C ${goal}`)}
          <div class="grow">
            ${kv("\uC0C8 \uB2E8\uC5B4", `${stats.newCount}`)}
            ${kv("\uD559\uC2B5 \uC911", `${stats.learningCount}`)}
            ${kv("\uBCF5\uC2B5 \uC911", `${stats.reviewCount}`)}
            ${kv("\uC554\uAE30 \uC644\uB8CC", `${stats.masteredCount}`)}
          </div>
        </div>
        <div class="mt-3">
          ${kv("\uC9C0\uAE08 \uBCF5\uC2B5\uD560 \uB2E8\uC5B4", `${stats.dueNowCount}\uAC1C`)}
          ${kv("\uC624\uB2F5\uB178\uD2B8\uC5D0 \uB0A8\uC740 \uB2E8\uC5B4", `${stats.wrongNoteCount}\uAC1C`)}
          ${kv("\uC624\uB298 \uD47C \uBB38\uC81C", `${stats.studiedTodayCount} / ${goal}\uAC1C`)}
          ${kv("\uC624\uB298 \uC815\uB2F5\uB960", `${percent(stats.correctTodayCount, stats.studiedTodayCount)}% (${stats.correctTodayCount}/${stats.studiedTodayCount})`)}
          ${kv("\uC5F0\uC18D \uD559\uC2B5", `${store.streakDays()}\uC77C`)}
        </div>
      </section>

      <section class="card span-2">
        ${cardHeader("\uCD5C\uADFC \uD559\uC2B5 \uAE30\uB85D", "", iconTile("clock", "mint"), tag(`${recent.length}\uAC74`))}
        ${recent.length ? recent.map((session) => `<button type="button" class="activity-btn" data-go="${resultHref(session.id)}">${sessionRow(session)}</button>`).join("") : infoBanner("\uC544\uC9C1 \uD559\uC2B5 \uAE30\uB85D\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uD648\uC5D0\uC11C \uC624\uB298 \uD559\uC2B5\uC744 \uC2DC\uC791\uD574 \uBCF4\uC138\uC694.")}
      </section>

      <section class="card">
        ${cardHeader("\uC774\uB984", "\uD648 \uC778\uC0AC\uB9D0\uC5D0 \uC0AC\uC6A9\uB429\uB2C8\uB2E4. \uC5B8\uC81C\uB4E0 \uBC14\uAFC0 \uC218 \uC788\uC5B4\uC694.", iconTile("user", "lavender"))}
        <div class="field">
          <label for="profile-name">\uC774\uB984</label>
          <input class="input" id="profile-name" maxlength="20" value="${escapeAttr(prefs.userName)}" placeholder="\uC608: \uC9C0\uC6B0">
        </div>
        <button type="button" class="btn primary mt-2" id="save-name" disabled>\uC774\uB984 \uC800\uC7A5</button>
        <div class="tiny muted mt-2">\uCE90\uB9AD\uD130</div>
        <div class="chip-row mt-2">
          ${[["FEMALE", "\uC5EC\uD559\uC0DD"], ["MALE", "\uB0A8\uD559\uC0DD"]].map(([code, label]) => chip(label, prefs.studentGender === code, `data-gender="${code}"`)).join("")}
        </div>
      </section>

      <section class="card">
        ${cardHeader("\uD559\uB144", "\uD559\uC2B5\uD560 \uB2E8\uC5B4\uC758 \uAE30\uC900 \uD559\uB144\uC785\uB2C8\uB2E4.")}
        <div class="chip-row">
          ${GRADES.map((item) => chip(item.label, prefs.gradeLevel === item.code, `data-grade="${item.code}"`)).join("")}
        </div>
        <div class="tiny muted mt-2">${escapeHtml(grade(prefs.gradeLevel).label)} \uC774\uD558 \uD559\uB144\uC758 \uB2E8\uC5B4\uB97C \uD568\uAED8 \uD559\uC2B5\uD569\uB2C8\uB2E4.</div>
        <div class="mt-3">${sectionHeader("\uD559\uB144\uBCC4 \uB2E8\uC5B4", "\uC571\uC5D0 \uB4E4\uC5B4 \uC788\uB294 \uD559\uB144\uBCC4 \uB2E8\uC5B4 \uC218\uC640 \uC554\uAE30 \uC644\uB8CC \uC218\uC785\uB2C8\uB2E4.")}</div>
        <div class="mt-2">
          ${progress.map((item) => kv(item.label, `\uC804\uCCB4 ${item.total}\uAC1C \xB7 \uC644\uB8CC ${item.mastered}\uAC1C (${item.percent}%)`)).join("")}
        </div>
        <div class="tiny muted mt-2">\uD569\uACC4 ${progress.reduce((sum, item) => sum + item.total, 0)}\uAC1C \xB7 \uC0AC\uC6A9\uC790\uAC00 \uCD94\uAC00\uD55C \uB2E8\uC5B4\uC640 \uC219\uC5B4\xB7\uAD6C\uB3D9\uC0AC\uB294 \uC81C\uC678\uB429\uB2C8\uB2E4.</div>
      </section>

      <section class="card">
        ${cardHeader("\uD558\uB8E8 \uBAA9\uD45C", "\uD558\uB8E8\uC5D0 \uD480 \uBB38\uC81C \uC218\uC785\uB2C8\uB2E4.", iconTile("target", "pink"))}
        <div class="chip-row">
          ${GOAL_OPTIONS.map((value) => chip(`${value}\uAC1C`, Number(prefs.dailyGoal) === value, `data-goal="${value}"`)).join("")}
        </div>
        <div class="mt-3">${sectionHeader("\uD558\uB8E8 \uC0C8 \uB2E8\uC5B4 \uD55C\uB3C4", "\uBCF5\uC2B5\uC774 \uBC00\uB824\uB3C4 \uC0C8 \uB2E8\uC5B4\uB294 \uC774 \uC218\uB9CC\uD07C\uB9CC \uB4E4\uC5B4\uC635\uB2C8\uB2E4.")}</div>
        <div class="chip-row mt-2">
          ${NEW_LIMIT_OPTIONS.map((value) => chip(`${value}\uAC1C`, Number(prefs.dailyNewLimit) === value, `data-new-limit="${value}"`)).join("")}
        </div>
      </section>

      <section class="card">
        ${cardHeader("\uD559\uC2B5 \uBC94\uC704", "\uACE0\uB978 \uC720\uD615\uB9CC \uBB38\uC81C\uB85C \uCD9C\uC81C\uB429\uB2C8\uB2E4.")}
        <div class="setting-row">
          <span class="grow setting-label">\uB2E8\uC5B4</span>
          ${switchControl('data-type="includeWords"', prefs.includeWords)}
        </div>
        <div class="setting-row">
          <span class="grow setting-label">\uC219\uC5B4</span>
          ${switchControl('data-type="includePhrases"', prefs.includePhrases)}
        </div>
        <div class="setting-row">
          <span class="grow setting-label">\uAD6C\uB3D9\uC0AC</span>
          ${switchControl('data-type="includePhrasalVerbs"', prefs.includePhrasalVerbs)}
        </div>
      </section>

      <section class="card">
        ${cardHeader("\uBC1C\uC74C \uB4E3\uAE30 (TTS)", "\uB2E8\uC5B4 \uCE74\uB4DC\uC640 \uBB38\uC81C\uC5D0\uC11C \uC601\uC5B4 \uBC1C\uC74C\uC744 \uB4E4\uB824\uC90D\uB2C8\uB2E4.", iconTile("volume", "mint"))}
        ${settingsRow(prefs.ttsEnabled ? "\uC0AC\uC6A9\uD568" : "\uC0AC\uC6A9 \uC548 \uD568", switchControl('id="tts-toggle"', prefs.ttsEnabled))}
        ${ttsIssue ? `<div class="mt-2">${infoBanner(ttsIssue, "warning")}</div>` : ""}
        ${!ttsSupported() ? `<div class="mt-2">${infoBanner("\uC774 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uC11C\uB294 Web Speech \uC74C\uC131\uC744 \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "warning")}</div>` : ""}
      </section>

      <section class="card">
        ${cardHeader("\uD559\uC2B5 \uC54C\uB9BC", "\uC815\uD55C \uC2DC\uAC04\uC5D0 \uC624\uB298\uC758 \uD559\uC2B5\uC744 \uC2DC\uC791\uD558\uB3C4\uB85D \uC54C\uB824 \uB4DC\uB824\uC694.", iconTile("bell", "pink"))}
        ${settingsRow(prefs.dailyReminderEnabled ? "\uC0AC\uC6A9\uD568" : "\uC0AC\uC6A9 \uC548 \uD568", switchControl('id="reminder-toggle"', prefs.dailyReminderEnabled))}
        ${prefs.dailyReminderEnabled ? `
          <div class="setting-label mt-2">\uC694\uC77C\uBCC4 \uC54C\uB9BC \uC2DC\uAC04</div>
          <div class="tiny muted">\uACF5\uBD80\uD560 \uC694\uC77C\uC744 \uCF1C\uACE0 \uAC01 \uC694\uC77C\uC758 \uC2DC\uAC04\uC744 \uC790\uC720\uB86D\uAC8C \uC815\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.</div>
          <div class="reminder-schedule mt-2">
            ${WEEKDAYS.map(({ day, label }) => {
      const scheduled = reminderSchedule[day];
      return `<div class="reminder-day-row">
                <label class="check-row grow">
                  <input type="checkbox" data-reminder-enabled-day="${day}" ${scheduled ? "checked" : ""}>
                  <span><b>${label}\uC694\uC77C</b><span class="reminder-day-state">${scheduled ? "\uC54C\uB9BC \uC0AC\uC6A9" : "\uC54C\uB9BC \uB054"}</span></span>
                </label>
                <input class="input time-input" data-reminder-time-day="${day}" type="time" value="${escapeAttr(scheduled || timeValue)}"
                  aria-label="${label}\uC694\uC77C \uC54C\uB9BC \uC2DC\uAC04" ${scheduled ? "" : "disabled"}>
              </div>`;
    }).join("")}
          </div>
          <div class="mt-3">${sectionHeader("\uBBF8\uB9AC\uBCF4\uAE30")}</div>
          <div class="preview-card mt-2">
            <div class="preview-title">${escapeHtml(REMINDER_TITLE)}</div>
            <div class="tiny muted">${escapeHtml(REMINDER_MESSAGE)}</div>
          </div>
          ${notificationSupported() ? permission === "granted" ? infoBanner("\uBE0C\uB77C\uC6B0\uC800 \uC54C\uB9BC\uC774 \uD5C8\uC6A9\uB418\uC5B4 \uC788\uC2B5\uB2C8\uB2E4. \uC571 \uB610\uB294 \uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\uD55C VocaBloom\uC774 \uC2E4\uD589 \uC911\uC77C \uB54C \uC124\uC815\uD55C \uC2DC\uAC04\uC5D0 \uC54C\uB9BC\uC744 \uBCF4\uB0C5\uB2C8\uB2E4.", "success") : permission === "denied" ? infoBanner("\uC54C\uB9BC \uAD8C\uD55C\uC774 \uCC28\uB2E8\uB418\uC5B4 \uC788\uC5B4 \uC2E4\uC81C \uC54C\uB9BC\uC774 \uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uBE0C\uB77C\uC6B0\uC800 \uC0AC\uC774\uD2B8 \uC124\uC815\uC5D0\uC11C \uC54C\uB9BC\uC744 \uD5C8\uC6A9\uD574 \uC8FC\uC138\uC694.", "warning") : infoBanner("\uC54C\uB9BC\uC744 \uCF1C\uBA74 \uBE0C\uB77C\uC6B0\uC800\uAC00 \uAD8C\uD55C\uC744 \uC694\uCCAD\uD569\uB2C8\uB2E4. \uD5C8\uC6A9\uD558\uC9C0 \uC54A\uC73C\uBA74 \uC571 \uC548\uC758 \uC548\uB0B4\uB85C \uB300\uC2E0 \uC54C\uB824 \uB4DC\uB9BD\uB2C8\uB2E4.") : infoBanner("\uC774 \uBE0C\uB77C\uC6B0\uC800\uB294 \uC2DC\uC2A4\uD15C \uC54C\uB9BC\uC744 \uC9C0\uC6D0\uD558\uC9C0 \uC54A\uC544 \uC571 \uC548\uC758 \uC548\uB0B4\uB85C\uB9CC \uC54C\uB824 \uB4DC\uB9BD\uB2C8\uB2E4.", "warning")}
          <div class="mt-2">${infoBanner("\uC11C\uBC84 \uC5C6\uB294 \uC815\uC801 \uC571\uC774\uBBC0\uB85C \uBE0C\uB77C\uC6B0\uC800\uB97C \uC644\uC804\uD788 \uC885\uB8CC\uD558\uAC70\uB098 \uC6B4\uC601\uCCB4\uC81C\uAC00 \uC571\uC744 \uC911\uC9C0\uD558\uBA74 \uC608\uC57D \uC54C\uB9BC\uC744 \uC2E4\uD589\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4. \uC815\uD655\uD55C \uC54C\uB9BC\uC744 \uBC1B\uC73C\uB824\uBA74 \uD648 \uD654\uBA74\uC5D0 \uCD94\uAC00\uD55C \uB4A4 \uC571\uC744 \uC2E4\uD589 \uC0C1\uD0DC\uB85C \uC720\uC9C0\uD574 \uC8FC\uC138\uC694.", "warning")}</div>
          <button type="button" class="btn secondary mt-2" id="reminder-preview">${icon("bell", 17)}\uBBF8\uB9AC\uBCF4\uAE30 \uC54C\uB9BC \uBCF4\uB0B4\uAE30</button>
        ` : `<div class="mt-2">${infoBanner("\uC54C\uB9BC\uC744 \uB044\uBA74 \uC608\uC57D\uB41C \uC54C\uB9BC\uB3C4 \uD568\uAED8 \uCDE8\uC18C\uB429\uB2C8\uB2E4.")}</div>`}
      </section>

      <section class="card">
        ${cardHeader("\uB370\uC774\uD130 \uC815\uBCF4")}
        ${kv("\uAE30\uBCF8 \uB2E8\uC5B4 \uB370\uC774\uD130 \uBC84\uC804", `${prefs.seedVersion}`)}
        ${kv("\uD559\uC2B5 \uB2E8\uC5B4 \uC720\uD615", `${activeTypeCount}\uC885`)}
        <div class="mt-2">${infoBanner(`\uAC80\uC218 \uC5D1\uC140 \uC6D0\uBCF8 ${((_b = (_a = counts.reviewed) == null ? void 0 : _a.toLocaleString) == null ? void 0 : _b.call(_a, "ko-KR")) || "7,061"}\uAC1C\uC640 \uAE30\uC874 \uD559\uB144\uBCC4 \uBCF4\uC874 \uB2E8\uC5B4 ${((_d = (_c = counts.legacy) == null ? void 0 : _c.toLocaleString) == null ? void 0 : _d.call(_c, "ko-KR")) || "877"}\uAC1C\uAC00 \uD3EC\uD568\uB418\uC5B4 \uC788\uC2B5\uB2C8\uB2E4. \uBCF4\uC874 \uB2E8\uC5B4\xB7\uC219\uC5B4\xB7\uAD6C\uB3D9\uC0AC\uB294 \uBCC4\uB3C4 \uCD9C\uCC98\uB85C \uAD6C\uBD84\uD558\uBA70, \uB73B \uC218\uC815\uACFC \uD559\uC2B5 \uAE30\uB85D\uC740 \uC5C5\uB370\uC774\uD2B8 \uD6C4\uC5D0\uB3C4 \uC720\uC9C0\uB429\uB2C8\uB2E4.`)}</div>
        <button type="button" class="btn secondary mt-2" id="reload-seed">${icon("refresh", 17)}\uAE30\uBCF8 \uB2E8\uC5B4 \uB370\uC774\uD130 \uB2E4\uC2DC \uBD88\uB7EC\uC624\uAE30</button>
        <div class="btn-row mt-2">
          <button type="button" class="btn ghost" id="export-data">${icon("download", 17)}\uAE30\uB85D \uB0B4\uBCF4\uB0B4\uAE30</button>
          <button type="button" class="btn ghost" id="open-github">${icon("info", 17)}\uC6D0\uBCF8 \uC571</button>
        </div>
      </section>

      <section class="card">
        ${cardHeader("\uB370\uC774\uD130 \uCD9C\uCC98", "\uB2E8\uC5B4\xB7\uB73B\xB7\uC608\uBB38\xB7\uBC1C\uC74C\uAE30\uD638\uB97C \uC5B4\uB514\uC11C \uAC00\uC838\uC654\uB294\uC9C0 \uBC1D\uD799\uB2C8\uB2E4.")}
        ${attribution.map(([label, value]) => `<div class="attribution"><div class="attr-label">${escapeHtml(label)}</div><div class="tiny muted">${escapeHtml(value)}</div></div>`).join("")}
        <div class="mt-2">${infoBanner("\uC81C\uACF5\uBC1B\uC740 \uC5D1\uC140\uACFC \uC0AC\uC804\uC5D0\uC11C \uAC00\uC838\uC628 \uB73B\uC758 \uC7AC\uBC30\uD3EC \uC870\uAC74\uC740 \uC544\uC9C1 \uD655\uC778\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4. \uC678\uBD80 \uBC30\uD3EC \uC804\uC5D0 \uC81C\uACF5 \uC790\uB8CC\uC640 \uCD9C\uCC98\uBCC4 \uC774\uC6A9 \uC870\uAC74\uC744 \uD655\uC778\uD574\uC57C \uD569\uB2C8\uB2E4.", "warning")}</div>
      </section>

      <section class="card">
        ${cardHeader("\uC124\uC815 \uB2E4\uC2DC \uD558\uAE30")}
        <p class="small muted">\uC774\uB984\uACFC \uCE90\uB9AD\uD130\uB97C \uB2E4\uC2DC \uACE0\uB978 \uB4A4 \uCD08\uAE30 \uC124\uC815\uC744 \uC9C4\uD589\uD569\uB2C8\uB2E4. \uD559\uC2B5 \uAE30\uB85D\xB7\uC624\uB2F5\xB7\uC990\uACA8\uCC3E\uAE30\uB294 \uADF8\uB300\uB85C \uB0A8\uC2B5\uB2C8\uB2E4.</p>
        <button type="button" class="btn danger mt-2" id="restart-onboarding">\uCD08\uAE30 \uC124\uC815 \uB2E4\uC2DC \uD558\uAE30</button>
      </section>
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a2, _b2, _c2, _d2, _e, _f, _g;
        const nameInput = root.querySelector("#profile-name");
        const saveName = root.querySelector("#save-name");
        if (nameInput && saveName) {
          const sync = () => {
            saveName.disabled = !nameInput.value.trim() || nameInput.value.trim() === prefs.userName;
            if (nameInput.value.trim().length > 20) nameInput.value = nameInput.value.slice(0, 20);
          };
          nameInput.addEventListener("input", sync);
          saveName.addEventListener("click", () => {
            const value = nameInput.value.trim();
            if (!value) {
              toast("\uC774\uB984\uC740 \uACF5\uBC31\uC77C \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.", "warning", "warn");
              return;
            }
            store.setUserName(value);
            toast("\uC774\uB984\uC744 \uC800\uC7A5\uD588\uC5B4\uC694.", "success", "check");
            ctx.rerender();
          });
        }
        root.querySelectorAll("[data-gender]").forEach((button) => {
          button.addEventListener("click", () => {
            store.updatePrefs({ studentGender: button.dataset.gender });
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-grade]").forEach((button) => {
          button.addEventListener("click", () => {
            store.updatePrefs({ gradeLevel: button.dataset.grade });
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-goal]").forEach((button) => {
          button.addEventListener("click", () => {
            store.updatePrefs({ dailyGoal: Number(button.dataset.goal) });
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-new-limit]").forEach((button) => {
          button.addEventListener("click", () => {
            store.updatePrefs({ dailyNewLimit: Number(button.dataset.newLimit) });
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-type]").forEach((input) => {
          input.addEventListener("change", () => {
            const key = input.dataset.type;
            const enabled = ["includeWords", "includePhrases", "includePhrasalVerbs"].filter((name) => name === key ? input.checked : store.prefs[name]);
            if (!enabled.length) {
              input.checked = true;
              toast("\uD55C \uAC00\uC9C0 \uC774\uC0C1 \uD559\uC2B5 \uBC94\uC704\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
              return;
            }
            store.updatePrefs({ [key]: input.checked });
          });
        });
        (_a2 = root.querySelector("#tts-toggle")) == null ? void 0 : _a2.addEventListener("change", (event) => {
          store.updatePrefs({ ttsEnabled: event.target.checked });
          if (event.target.checked) speak("Hello", { explicit: true });
          ctx.rerender();
        });
        (_b2 = root.querySelector("#reminder-toggle")) == null ? void 0 : _b2.addEventListener("change", async (event) => {
          const enabled = event.target.checked;
          if (enabled && notificationSupported() && Notification.permission === "default") {
            const result2 = await requestNotificationPermission();
            if (result2 !== "granted") toast("\uC54C\uB9BC \uAD8C\uD55C\uC774 \uD5C8\uC6A9\uB418\uC9C0 \uC54A\uC544 \uC571 \uC548\uC758 \uC548\uB0B4\uB85C \uC54C\uB824 \uB4DC\uB9BD\uB2C8\uB2E4.", "warning", "bell");
          }
          store.updatePrefs({ dailyReminderEnabled: enabled, reminderLastFiredDay: enabled ? "" : store.prefs.reminderLastFiredDay });
          ctx.rerender();
        });
        root.querySelectorAll("[data-reminder-enabled-day]").forEach((input) => {
          input.addEventListener("change", () => {
            const day = Number(input.dataset.reminderEnabledDay);
            const timeInput = root.querySelector(`[data-reminder-time-day="${day}"]`);
            const schedule = { ...store.prefs.reminderSchedule || {} };
            schedule[day] = input.checked ? (timeInput == null ? void 0 : timeInput.value) || timeValue : null;
            store.updatePrefs({ reminderSchedule: schedule, reminderLastFiredDay: "" });
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-reminder-time-day]").forEach((input) => {
          input.addEventListener("change", () => {
            var _a3;
            if (!input.value) return;
            const day = Number(input.dataset.reminderTimeDay);
            const schedule = { ...store.prefs.reminderSchedule || {}, [day]: input.value };
            store.updatePrefs({ reminderSchedule: schedule, reminderLastFiredDay: "" });
            toast(`${((_a3 = WEEKDAYS.find((item) => item.day === day)) == null ? void 0 : _a3.label) || ""}\uC694\uC77C \uC54C\uB9BC \uC2DC\uAC04\uC744 \uC800\uC7A5\uD588\uC5B4\uC694.`, "success", "check");
          });
        });
        (_c2 = root.querySelector("#reminder-preview")) == null ? void 0 : _c2.addEventListener("click", async () => {
          if (notificationSupported() && Notification.permission !== "granted") await requestNotificationPermission();
          await sendReminderPreview();
        });
        (_d2 = root.querySelector("#reload-seed")) == null ? void 0 : _d2.addEventListener("click", async (event) => {
          const button = event.currentTarget;
          button.disabled = true;
          button.innerHTML = `${icon("refresh", 17)}\uBD88\uB7EC\uC624\uB294 \uC911\u2026`;
          try {
            await store.reloadSeed();
            toast("\uAE30\uBCF8 \uB2E8\uC5B4 \uB370\uC774\uD130\uB97C \uB2E4\uC2DC \uBD88\uB7EC\uC654\uC5B4\uC694.", "success", "check");
            ctx.rerender();
          } catch (error) {
            button.disabled = false;
            button.innerHTML = `${icon("refresh", 17)}\uAE30\uBCF8 \uB2E8\uC5B4 \uB370\uC774\uD130 \uB2E4\uC2DC \uBD88\uB7EC\uC624\uAE30`;
            toast((error == null ? void 0 : error.message) || "\uB370\uC774\uD130\uB97C \uB2E4\uC2DC \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.", "warning", "warn");
          }
        });
        (_e = root.querySelector("#export-data")) == null ? void 0 : _e.addEventListener("click", () => {
          const payload = {
            exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
            app: "VocaBloom Web",
            version: 1,
            state: store.state
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = `vocabloom-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2e3);
          toast("\uD559\uC2B5 \uAE30\uB85D\uC744 JSON \uD30C\uC77C\uB85C \uB0B4\uB824\uBC1B\uC558\uC5B4\uC694.", "success", "download");
        });
        (_f = root.querySelector("#open-github")) == null ? void 0 : _f.addEventListener("click", () => {
          window.open("https://github.com/euijunlee/EngVocaAppNew", "_blank", "noopener");
        });
        (_g = root.querySelector("#restart-onboarding")) == null ? void 0 : _g.addEventListener("click", async () => {
          const yes = await confirmDialog({
            title: "\uCD08\uAE30 \uC124\uC815 \uB2E4\uC2DC \uD558\uAE30",
            message: "\uC774\uB984\uACFC \uCE90\uB9AD\uD130\uB97C \uB2E4\uC2DC \uACE0\uB985\uB2C8\uB2E4. \uD559\uC2B5 \uAE30\uB85D\xB7\uC624\uB2F5\xB7\uC990\uACA8\uCC3E\uAE30\uB294 \uADF8\uB300\uB85C \uB0A8\uC2B5\uB2C8\uB2E4. \uACC4\uC18D\uD560\uAE4C\uC694?",
            confirmLabel: "\uB2E4\uC2DC \uD558\uAE30",
            iconName: "refresh",
            danger: true
          });
          if (!yes) return;
          store.resetProfileOnboarding();
          ctx.navigate("#/name-entry", { replace: true });
        });
      }
    };
  }
  function deck(ctx) {
    const deckItem = store.getDeck(ctx.params[0]);
    if (!deckItem) {
      return missingScreen(ctx, "\uB2E8\uC5B4\uC7A5\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC0AD\uC81C\uB418\uC5C8\uAC70\uB098 \uC8FC\uC18C\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "#/library");
    }
    const words = store.getDeckWords(deckItem);
    const stats = store.deckStats(deckItem);
    const started = words.filter((word2) => {
      var _a;
      return (((_a = store.getProgress(word2.id)) == null ? void 0 : _a.status) || "NEW") !== "NEW";
    }).length;
    const mastered = words.filter((word2) => {
      var _a;
      return ((_a = store.getProgress(word2.id)) == null ? void 0 : _a.status) === "MASTERED";
    }).length;
    const editable = deckItem.type === "USER";
    const shown = words.slice(0, 200);
    const candidates = editable ? store.allWords.filter((word2) => !deckItem.words.includes(String(word2.id))).filter((word2) => !deckQuery || looseKey(word2.term).includes(looseKey(deckQuery)) || looseKey(word2.meaning).includes(looseKey(deckQuery))).slice(0, 30) : [];
    const html = `<div class="page focused">
    ${topBar(deckItem.name, { back: "#/library", subtitle: `\uB2E8\uC5B4 ${words.length}\uAC1C`, actions: tag(editable ? "\uB0B4 \uB2E8\uC5B4\uC7A5" : "\uAE30\uBCF8 \uB2E8\uC5B4\uC7A5") })}
    <div class="stack-lg">
      <section class="card">
        <img class="deck-hero" src="${editable ? "assets/illust_my_vocabulary.png" : "assets/illust_essential_deck.png"}" alt="">
        <div class="plan-top mt-3">
          ${progressRing(words.length ? Math.round(started * 100 / words.length) : 0, `${started}/${words.length}`, "\uD559\uC2B5 \uC2DC\uC791")}
          <div class="grow">
            <p class="small muted">${escapeHtml(deckItem.description || "\uC774 \uB2E8\uC5B4\uC7A5\uC758 \uB2E8\uC5B4\uB85C \uBC14\uB85C \uD559\uC2B5\uC744 \uC2DC\uC791\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")}</p>
            ${statRow([
      { label: "\uD559\uC2B5 \uC2DC\uC791", value: `${started}` },
      { label: "\uC554\uAE30 \uC644\uB8CC", value: `${mastered}` }
    ])}
          </div>
        </div>
        <button type="button" class="btn primary mt-3" data-deck-start ${words.length ? "" : "disabled"}>${icon("play", 17)}\uC774 \uB2E8\uC5B4\uC7A5\uC73C\uB85C \uD559\uC2B5</button>
        <button type="button" class="btn secondary mt-2" data-deck-flashcard ${words.length ? "" : "disabled"}>${icon("flip", 17)}\uD50C\uB798\uC2DC\uCE74\uB4DC\uB85C \uBCF4\uAE30</button>
        ${editable ? `<div class="btn-row mt-3">
          <button type="button" class="btn secondary" id="rename-deck">${icon("edit", 16)}\uC815\uBCF4 \uBC14\uAFB8\uAE30</button>
          <button type="button" class="btn danger" id="delete-deck">${icon("trash", 16)}\uB2E8\uC5B4\uC7A5 \uC0AD\uC81C</button>
        </div>` : ""}
      </section>

      <section>
        ${sectionHeader("\uB2E8\uC5B4 \uBAA9\uB85D", words.length > 200 ? `\uC804\uCCB4 ${words.length}\uAC1C \uC911 200\uAC1C\uB9CC \uD45C\uC2DC\uD569\uB2C8\uB2E4.` : "", tag(`${words.length}\uAC1C`))}
        ${words.length ? `<div class="word-list mt-2">${shown.map((word2) => wordRow(word2, {
      sideHtml: editable ? `<button type="button" class="icon-btn danger" data-remove-word="${escapeAttr(word2.id)}" aria-label="${escapeAttr(word2.term)} \uBE7C\uAE30">${icon("trash", 18)}</button><button type="button" class="icon-btn" data-speak="${escapeAttr(word2.term)}" aria-label="\uBC1C\uC74C \uB4E3\uAE30">${icon("volume", 18)}</button>` : void 0
    })).join("")}</div>` : `<div class="card mt-2">${emptyState({
      title: "\uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
      message: editable ? "\uC544\uB798\uC5D0\uC11C \uB2E8\uC5B4\uB97C \uCD94\uAC00\uD574 \uBCF4\uC138\uC694." : "\uC774 \uB2E8\uC5B4\uC7A5\uC5D0 \uC5F0\uACB0\uB41C \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.",
      image: "assets/illust_my_vocabulary.png"
    })}</div>`}
      </section>

      ${editable ? `<section class="card">
        ${cardHeader("\uB2E8\uC5B4 \uCD94\uAC00", "\uC804\uCCB4 \uB2E8\uC5B4\uC5D0\uC11C \uAC80\uC0C9\uD574 \uC774 \uB2E8\uC5B4\uC7A5\uC5D0 \uB123\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")}
        <div class="search-wrap">
          ${icon("search", 18, "search-ico")}
          <input class="input" id="deck-add-search" type="search" maxlength="${MAX_QUERY_LENGTH}" placeholder="\uB2E8\uC5B4\uB098 \uB73B \uAC80\uC0C9" value="${escapeAttr(deckQuery)}">
        </div>
        <div class="word-list mt-3" id="deck-candidates">
          ${candidates.map((word2) => wordRow(word2, {
      actions: false,
      showStatus: false,
      sideHtml: `<button type="button" class="icon-btn add" data-add-word="${escapeAttr(word2.id)}" aria-label="${escapeAttr(word2.term)} \uCD94\uAC00\uD558\uAE30">${icon("plus", 19)}</button>`
    })).join("") || `<div class="tiny muted center">${deckQuery ? "\uCD94\uAC00\uD560 \uC218 \uC788\uB294 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." : "\uCD94\uAC00\uD560 \uC218 \uC788\uB294 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4."}</div>`}
        </div>
      </section>` : ""}
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b, _c, _d, _e;
        (_a = root.querySelector("[data-deck-start]")) == null ? void 0 : _a.addEventListener("click", () => {
          beginSession(ctx, {
            mode: "DECK",
            deckId: deckItem.id,
            types: [],
            gradeLevels: [],
            emptyMessage: "\uC774 \uB2E8\uC5B4\uC7A5\uC5D0\uB294 \uD559\uC2B5\uD560 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4."
          });
        });
        (_b = root.querySelector("[data-deck-flashcard]")) == null ? void 0 : _b.addEventListener("click", () => {
          beginSession(ctx, {
            mode: "FLASHCARD",
            flashcard: true,
            deckId: deckItem.id,
            types: [],
            gradeLevels: [],
            emptyMessage: "\uC774 \uB2E8\uC5B4\uC7A5\uC5D0\uB294 \uBCFC \uCE74\uB4DC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4."
          });
        });
        (_c = root.querySelector("#rename-deck")) == null ? void 0 : _c.addEventListener("click", () => {
          deckFormModal(deckItem, () => ctx.rerender());
        });
        (_d = root.querySelector("#delete-deck")) == null ? void 0 : _d.addEventListener("click", async () => {
          const yes = await confirmDialog({
            title: "\uB2E8\uC5B4\uC7A5 \uC0AD\uC81C",
            message: `\u2018${deckItem.name}\u2019 \uB2E8\uC5B4\uC7A5\uC744 \uC0AD\uC81C\uD569\uB2C8\uB2E4. \uC548\uC5D0 \uC788\uB294 \uB2E8\uC5B4\uC640 \uD559\uC2B5 \uAE30\uB85D\uC740 \uC9C0\uC6CC\uC9C0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uACC4\uC18D\uD560\uAE4C\uC694?`,
            confirmLabel: "\uC0AD\uC81C",
            danger: true,
            iconName: "trash"
          });
          if (!yes) return;
          store.deleteDeck(deckItem.id);
          toast("\uB2E8\uC5B4\uC7A5\uC744 \uC0AD\uC81C\uD588\uC5B4\uC694.", "success", "check");
          ctx.navigate("#/library");
        });
        root.querySelectorAll("[data-remove-word]").forEach((button) => {
          button.addEventListener("click", (event) => {
            event.stopPropagation();
            const word2 = store.getWord(button.dataset.removeWord);
            store.removeWordFromDeck(deckItem.id, button.dataset.removeWord);
            toast(`${(word2 == null ? void 0 : word2.term) || "\uB2E8\uC5B4"}\uC744(\uB97C) \uBE90\uC5B4\uC694.`, "", "check");
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-add-word]").forEach((button) => {
          button.addEventListener("click", (event) => {
            event.stopPropagation();
            const word2 = store.getWord(button.dataset.addWord);
            store.addWordToDeck(deckItem.id, button.dataset.addWord);
            toast(`${(word2 == null ? void 0 : word2.term) || "\uB2E8\uC5B4"}\uC744(\uB97C) \uCD94\uAC00\uD588\uC5B4\uC694.`, "success", "check");
            ctx.rerender();
          });
        });
        (_e = root.querySelector("#deck-add-search")) == null ? void 0 : _e.addEventListener("input", (event) => {
          deckQuery = event.target.value.slice(0, MAX_QUERY_LENGTH);
          ctx.rerender({ preserveScroll: true, preserveFocus: "#deck-add-search" });
        });
      }
    };
  }
  var deckQuery = "";
  function senseEditorModal(sense, onSaved) {
    const current = sense || null;
    const body = `
    <div class="form-grid">
      ${current ? `<div class="tiny muted">\uD604\uC7AC \uB73B: ${escapeHtml(current.meaning)}</div>` : ""}
      <div class="field"><label for="sense-meaning">\uD55C\uAE00 \uB73B</label>
        <textarea class="textarea" id="sense-meaning" maxlength="120" placeholder="\uC608: ~\uD560 \uC218 \uC788\uB294">${escapeHtml((current == null ? void 0 : current.meaning) || "")}</textarea>
      </div>
      <div class="field"><label for="sense-pos">\uD488\uC0AC</label>
        <select class="select" id="sense-pos">
          <option value="">\uC120\uD0DD\uD574 \uC8FC\uC138\uC694</option>
          ${POS_CHOICES.map((pos) => `<option value="${escapeAttr(pos)}" ${(current == null ? void 0 : current.pos) === pos ? "selected" : ""}>${escapeHtml(pos)}</option>`).join("")}
        </select>
      </div>
    </div>`;
    openModal({
      title: current ? "\uB2E8\uC5B4 \uB73B \uC218\uC815" : "\uC0C8\uB85C\uC6B4 \uB73B \uCD94\uAC00",
      iconName: current ? "edit" : "plus",
      body,
      actions: [
        { label: "\uCDE8\uC18C", kind: "secondary" },
        {
          label: "\uC800\uC7A5",
          kind: "primary",
          onClick: ({ modal }) => {
            const meaning = modal.querySelector("#sense-meaning").value.trim();
            const pos = modal.querySelector("#sense-pos").value;
            if (!meaning) {
              toast("\uD55C\uAE00 \uB73B\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
              return false;
            }
            if (!pos) {
              toast("\uD488\uC0AC\uB97C \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
              return false;
            }
            if (onSaved(meaning, pos) === false) return false;
            return true;
          }
        }
      ]
    });
  }
  function word(ctx) {
    var _a;
    const item = store.getWord(ctx.params[0]);
    if (!item) {
      return missingScreen(ctx, "\uB2E8\uC5B4\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC0AD\uC81C\uB418\uC5C8\uAC70\uB098 \uC8FC\uC18C\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "#/library");
    }
    const senses = store.getSenses(item.id);
    const visible = senses.filter((sense) => !sense.hidden);
    const hidden = senses.filter((sense) => sense.hidden);
    const progress = store.getProgress(item.id);
    const wrongCount = store.wrongCountFor(item.id);
    const favorite = store.isFavorite(item.id);
    const anyModified = senses.some((sense) => sense.isModified);
    const actions = `${favoriteButton(item.id, favorite)}
    <button type="button" class="icon-btn" id="word-more" aria-label="\uB354\uBCF4\uAE30">${icon("more", 20)}</button>
    ${item.isUser ? `<button type="button" class="btn small soft" data-go="#/word-edit/${encodeURIComponent(item.id)}">\uD3B8\uC9D1</button>` : ""}`;
    const html = `<div class="page focused">
    ${topBar("\uB2E8\uC5B4 \uC0C1\uC138", { back: "back", actions })}
    <div class="stack-lg">
      <section class="card">
        <div class="row">
          <div class="grow">
            <h2 class="detail-term">${escapeHtml(item.term)}</h2>
            ${item.ipa ? `<span class="phonetic-pill">${escapeHtml(item.ipa)}</span>` : ""}
          </div>
          <button type="button" class="talk-btn" data-speak="${escapeAttr(item.term)}">${icon("volume", 17)}\uBC1C\uC74C</button>
        </div>
        <div class="row wrap mt-3">
          ${tag(gradeLabel(item.grade), "lavender")}
          ${tag(typeLabel(item.type))}
          ${tag(levelLabel(item.level), "outline")}
          ${progress && progress.status !== "NEW" ? tag(statusLabel(progress.status), progress.status === "MASTERED" ? "success" : progress.status === "REVIEW" ? "mint" : "warning") : ""}
          ${wrongCount > 0 ? tag(`\uC624\uB2F5 ${wrongCount}\uD68C`, "danger") : ""}
          ${item.isUser ? tag("\uB0B4 \uB2E8\uC5B4", "outline") : ""}
        </div>
        ${item.pos ? `<div class="detail-row mt-3">${icon("info", 17)}<span class="k">\uD488\uC0AC</span><span class="v">${escapeHtml(item.pos)}</span></div>` : ""}
        <button type="button" class="detail-row" id="word-synonym">${icon("info", 17)}<span class="k">\uC720\uC758\uC5B4</span><span class="v">\uC900\uBE44 \uC911 ${icon("next", 15)}</span></button>
        <div class="mt-3">${sectionHeader("\uC8FC\uC694 \uB73B")}</div>
        <p class="meaning-main">${escapeHtml(((_a = visible[0]) == null ? void 0 : _a.meaning) || item.meaning || "\uD45C\uC2DC\uD560 \uB73B\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.")}</p>
      </section>

      <section class="card">
        ${cardHeader("\uD559\uC2B5 \uC815\uBCF4", "", iconTile("chart", "lavender"))}
        ${kv("\uD559\uC2B5 \uC0C1\uD0DC", statusLabel((progress == null ? void 0 : progress.status) || "NEW"))}
        ${kv("\uBCF5\uC2B5 \uC608\uC815", progress ? dueText(progress.dueAt) : "\uC544\uC9C1 \uD559\uC2B5\uD558\uC9C0 \uC54A\uC74C")}
        ${kv("\uC815\uB2F5 / \uC624\uB2F5 \uD69F\uC218", `${(progress == null ? void 0 : progress.totalCorrect) || 0} / ${(progress == null ? void 0 : progress.wrongCount) || 0}`)}
        ${kv("\uC624\uB2F5\uB178\uD2B8 \uAE30\uB85D", wrongCount ? `${wrongCount}\uD68C` : "\uC5C6\uC74C")}
      </section>

      ${item.example ? `<section class="accordion open" id="example-accordion">
        <button type="button" data-accordion="example-accordion"><span>${icon("bookOpen", 18)} \uC608\uBB38</span><span class="chev">${icon("down", 18)}</span></button>
        <div class="acc-body">
          <div>${escapeHtml(item.example)}</div>
          ${item.exampleKo ? `<div class="tiny muted mt-2">${escapeHtml(item.exampleKo)}</div>` : ""}
        </div>
      </section>` : ""}

      <section class="card">
        ${sectionHeader("\uB2E8\uC5B4 \uB73B", "\uB73B\uBCC4\uB85C \uC218\uC815\xB7\uCD94\uAC00\xB7\uC21C\uC11C \uBCC0\uACBD\uD560 \uC218 \uC788\uC5B4\uC694", tag(`${visible.length}\uAC1C`))}
        <div class="mt-2">
          ${visible.map((sense, index) => `<div class="sense-item">
            <div class="row">
              <div class="grow">
                <div class="pos">${escapeHtml(sense.pos || "\uD488\uC0AC \uC5C6\uC74C")}</div>
                <div class="meaning">${escapeHtml(sense.meaning)}</div>
                ${sense.isModified ? `<div class="tiny accent">${sense.origin === "USER" ? "\uC9C1\uC811 \uCD94\uAC00\uD55C \uB73B" : "\uC218\uC815\uD55C \uB73B"}</div>` : ""}
              </div>
              <button type="button" class="icon-btn" data-edit-sense="${escapeAttr(sense.key)}" aria-label="\uB73B \uC218\uC815">${icon("edit", 18)}</button>
            </div>
            <div class="sense-actions">
              ${index > 0 ? `<button type="button" class="text-btn" data-move-sense="${escapeAttr(sense.key)}" data-direction="-1">\uC704\uB85C</button>` : ""}
              ${index < visible.length - 1 ? `<button type="button" class="text-btn" data-move-sense="${escapeAttr(sense.key)}" data-direction="1">\uC544\uB798\uB85C</button>` : ""}
              <button type="button" class="text-btn danger" data-delete-sense="${escapeAttr(sense.key)}" data-origin="${escapeAttr(sense.origin || "SEED")}">${sense.origin === "USER" ? "\uC0AD\uC81C" : "\uC228\uAE30\uAE30"}</button>
              ${sense.origin === "SEED" && sense.isModified ? `<button type="button" class="text-btn" data-restore-sense="${escapeAttr(sense.key)}">\uC6D0\uBCF8 \uBCF5\uC6D0</button>` : ""}
            </div>
          </div>`).join("") || '<div class="tiny muted center">\uD45C\uC2DC\uD560 \uB73B\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.</div>'}
        </div>
        ${hidden.length ? `<div class="hidden-senses mt-2">${hidden.map((sense) => `<div class="row"><span class="grow tiny muted">\uC228\uAE34 \uB73B: ${escapeHtml(sense.originalMeaning || sense.meaning)}</span><button type="button" class="text-btn" data-restore-sense="${escapeAttr(sense.key)}">\uBCF5\uC6D0</button></div>`).join("")}</div>` : ""}
        <button type="button" class="btn primary mt-3" id="add-sense">${icon("plus", 17)}\uC0C8\uB85C\uC6B4 \uB73B \uCD94\uAC00</button>
        ${anyModified ? `<button type="button" class="text-btn block mt-2" id="restore-all-senses">\uAE30\uBCF8 \uB73B\uC73C\uB85C \uBCF5\uC6D0</button>` : ""}
      </section>

      <section class="accordion" id="info-accordion">
        <button type="button" data-accordion="info-accordion"><span>${icon("info", 18)} \uB2E8\uC5B4 \uC815\uBCF4</span><span class="chev">${icon("down", 18)}</span></button>
        <div class="acc-body hidden">
          ${kv("\uD559\uB144 \uADFC\uAC70", gradeLabel(item.grade))}
          ${kv("\uC720\uD615", typeLabel(item.type))}
          ${kv("\uC218\uC900", levelLabel(item.level))}
          ${kv("\uB370\uC774\uD130 \uCD9C\uCC98", item.isUser ? "\uB0B4\uAC00 \uCD94\uAC00" : item.source === "BUNDLED_RELEASE" ? "\uAC80\uC218 \uB2E8\uC5B4 \uB370\uC774\uD130" : "\uAE30\uC874 \uBC88\uB4E4 \uB370\uC774\uD130")}
        </div>
      </section>
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a2, _b, _c, _d;
        (_a2 = root.querySelector("#word-more")) == null ? void 0 : _a2.addEventListener("click", () => toast("\uB354\uBCF4\uAE30\uC640 \uC720\uC758\uC5B4 \uAE30\uB2A5\uC740 \uC900\uBE44 \uC911\uC785\uB2C8\uB2E4.", "", "info"));
        (_b = root.querySelector("#word-synonym")) == null ? void 0 : _b.addEventListener("click", () => toast("\uC720\uC758\uC5B4 \uAE30\uB2A5\uC740 \uC900\uBE44 \uC911\uC785\uB2C8\uB2E4.", "", "info"));
        root.querySelectorAll("[data-accordion]").forEach((button) => {
          button.addEventListener("click", () => {
            const box = root.querySelector(`#${button.dataset.accordion}`);
            box == null ? void 0 : box.classList.toggle("open");
            const body = box == null ? void 0 : box.querySelector(".acc-body");
            body == null ? void 0 : body.classList.toggle("hidden");
          });
        });
        (_c = root.querySelector("#add-sense")) == null ? void 0 : _c.addEventListener("click", () => {
          senseEditorModal(null, (meaning, pos) => {
            if (!store.saveSense(item.id, null, meaning, pos)) return false;
            toast("\uB73B\uC744 \uCD94\uAC00\uD588\uC5B4\uC694.", "success", "check");
            ctx.rerender();
            return true;
          });
        });
        root.querySelectorAll("[data-edit-sense]").forEach((button) => {
          button.addEventListener("click", () => {
            const sense = store.getSenses(item.id).find((entry) => entry.key === button.dataset.editSense);
            if (!sense) return;
            senseEditorModal(sense, (meaning, pos) => {
              if (!store.saveSense(item.id, sense.key, meaning, pos)) return false;
              toast("\uB73B\uC744 \uC218\uC815\uD588\uC5B4\uC694.", "success", "check");
              ctx.rerender();
              return true;
            });
          });
        });
        root.querySelectorAll("[data-move-sense]").forEach((button) => {
          button.addEventListener("click", () => {
            store.moveSense(item.id, button.dataset.moveSense, Number(button.dataset.direction));
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-restore-sense]").forEach((button) => {
          button.addEventListener("click", () => {
            store.restoreSense(item.id, button.dataset.restoreSense);
            toast("\uB73B\uC744 \uBCF5\uC6D0\uD588\uC5B4\uC694.", "success", "check");
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-delete-sense]").forEach((button) => {
          button.addEventListener("click", async () => {
            const key = button.dataset.deleteSense;
            const sense = store.getSenses(item.id).find((entry) => entry.key === key);
            if (!sense) return;
            const isUser = sense.origin === "USER";
            const yes = await confirmDialog({
              title: isUser ? "\uCD94\uAC00\uD55C \uB73B \uC0AD\uC81C" : "\uAE30\uBCF8 \uB73B \uC228\uAE30\uAE30",
              message: `${sense.meaning} \u2014 \uC774 \uB2E8\uC5B4\uC758 \uB73B\uB9CC \uBCC0\uACBD\uD569\uB2C8\uB2E4. \uACC4\uC18D\uD560\uAE4C\uC694?`,
              confirmLabel: isUser ? "\uC0AD\uC81C" : "\uC228\uAE30\uAE30",
              danger: isUser,
              iconName: isUser ? "trash" : "eyeOff"
            });
            if (!yes) return;
            if (isUser) store.deleteSense(item.id, key);
            else store.hideSense(item.id, key);
            toast(isUser ? "\uB73B\uC744 \uC0AD\uC81C\uD588\uC5B4\uC694." : "\uB73B\uC744 \uC228\uACBC\uC5B4\uC694.", "success", "check");
            ctx.rerender();
          });
        });
        (_d = root.querySelector("#restore-all-senses")) == null ? void 0 : _d.addEventListener("click", async () => {
          const yes = await confirmDialog({
            title: "\uAE30\uBCF8 \uB73B\uC73C\uB85C \uBCF5\uC6D0",
            message: "\uC774 \uB2E8\uC5B4\uC5D0\uC11C \uC218\uC815\xB7\uCD94\uAC00\xB7\uC228\uAE40\xB7\uC21C\uC11C \uBCC0\uACBD\uD55C \uB73B\uC744 \uBAA8\uB450 \uC9C0\uC6C1\uB2C8\uB2E4. \uB2E4\uB978 \uB2E8\uC5B4\uC5D0\uB294 \uC601\uD5A5\uC744 \uC8FC\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uBCF5\uC6D0\uD560\uAE4C\uC694?",
            confirmLabel: "\uBCF5\uC6D0",
            iconName: "refresh"
          });
          if (!yes) return;
          store.restoreAllSenses(item.id);
          toast("\uAE30\uBCF8 \uB73B\uC73C\uB85C \uBCF5\uC6D0\uD588\uC5B4\uC694.", "success", "check");
          ctx.rerender();
        });
      }
    };
  }
  function missingScreen(ctx, title, message, back2 = "#/home") {
    return {
      html: `<div class="page focused">
      ${topBar("\uC548\uB0B4", { back: back2 })}
      <div class="card">${emptyState({ title, message, iconName: "info", actionLabel: "\uD648\uC73C\uB85C", actionHash: "#/home" })}</div>
    </div>`,
      mount() {
      }
    };
  }
  function quizRedirect(ctx, session) {
    if (!session) return missingScreen(ctx, "\uD559\uC2B5\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC138\uC158\uC774 \uC0AD\uC81C\uB418\uC5C8\uAC70\uB098 \uC8FC\uC18C\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "#/test");
    if (session.mode === "FLASHCARD") {
      queueMicrotask(() => ctx.navigate(flashcardHref(session.id), { replace: true }));
      return { html: `<div class="page focused"><div class="card">${emptyState({ title: "\uD50C\uB798\uC2DC\uCE74\uB4DC\uB85C \uC774\uB3D9\uD558\uB294 \uC911\u2026", iconName: "flip" })}</div></div>`, mount() {
      } };
    }
    return null;
  }
  function submitQuizAnswer(ctx, session, question, total) {
    var _a;
    if (!quizView || quizView.revealed) return;
    if (question.type === "TYPING_EN" && !quizView.typed.trim()) return;
    if (question.type !== "TYPING_EN" && quizView.selectedIndex == null) return;
    const result2 = store.submitAnswer({
      sessionId: session.id,
      question,
      mode: session.mode,
      userAnswer: question.type === "TYPING_EN" ? quizView.typed.slice(0, MAX_ANSWER_LENGTH) : null,
      selectedIndex: question.type === "TYPING_EN" ? null : quizView.selectedIndex,
      totalQuestions: total
    });
    if (!result2.accepted) {
      toast("\uC774\uBBF8 \uCC44\uC810\uB41C \uBB38\uC81C\uC785\uB2C8\uB2E4.", "warning", "info");
      return;
    }
    quizView.revealed = true;
    quizView.isCorrect = Boolean((_a = result2.evaluation) == null ? void 0 : _a.isCorrect);
    ctx.rerender({ preserveScroll: true });
  }
  function quiz(ctx) {
    var _a;
    const session = store.getSession(ctx.params[0]);
    const redirected = quizRedirect(ctx, session);
    if (redirected) return redirected;
    const questions = store.buildQuestions(session);
    if (!questions.length) {
      return missingScreen(ctx, "\uBB38\uC81C\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\uBB38\uC81C \uB370\uC774\uD130\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4. \uB2E4\uB978 \uD559\uC2B5\uC744 \uC2DC\uC791\uD574 \uC8FC\uC138\uC694.", "#/test");
    }
    const answered = store.answeredSequences(session.id);
    const firstIndex = questions.findIndex((question2) => !answered.has(question2.sequence));
    const showingFeedback = Boolean(
      quizView && Number(quizView.sessionId) === Number(session.id) && quizView.revealed && questions.some((question2) => question2.sequence === quizView.sequence)
    );
    if (!showingFeedback && firstIndex < 0) {
      store.completeSession(session.id);
      queueMicrotask(() => ctx.navigate(resultHref(session.id), { replace: true }));
      return { html: `<div class="page focused"><div class="card">${emptyState({ title: "\uACB0\uACFC\uB97C \uBD88\uB7EC\uC624\uB294 \uC911\u2026", iconName: "trophy" })}</div></div>`, mount() {
      } };
    }
    if (!quizView || Number(quizView.sessionId) !== Number(session.id)) {
      quizView = {
        sessionId: session.id,
        sequence: questions[Math.max(0, firstIndex)].sequence,
        selectedIndex: null,
        typed: "",
        revealed: false,
        isCorrect: null
      };
    }
    let question = questions.find((item) => item.sequence === quizView.sequence);
    if (!question || !quizView.revealed && answered.has(question.sequence)) {
      const index = Math.max(0, questions.findIndex((item) => !answered.has(item.sequence)));
      question = questions[index];
      quizView = { sessionId: session.id, sequence: question.sequence, selectedIndex: null, typed: "", revealed: false, isCorrect: null };
    }
    const position = questions.findIndex((item) => item.sequence === question.sequence) + 1;
    const total = questions.length;
    const latest = store.getSession(session.id);
    const revealed = quizView.revealed;
    const isLast = position >= total;
    const promptIsKorean = question.type === "CHOICE_KO_TO_EN" || question.type === "TYPING_EN";
    const choices = question.choices || [];
    const choiceHtml = choices.map((text, index) => {
      const classes = ["choice"];
      if (!revealed && quizView.selectedIndex === index) classes.push("selected");
      if (revealed && index === question.correctChoiceIndex) classes.push("correct");
      if (revealed && quizView.selectedIndex === index && index !== question.correctChoiceIndex) classes.push("wrong");
      return `<button type="button" class="${classes.join(" ")}" data-quiz-choice="${index}" ${revealed ? "disabled" : ""}>
      <span class="num">${index + 1}</span><span class="grow">${escapeHtml(text)}</span>
    </button>`;
    }).join("");
    const feedback = revealed ? `
    <div class="feedback ${quizView.isCorrect ? "correct" : "wrong"}">
      <div class="grow">
        <div class="fb-title">${quizView.isCorrect ? "\uC815\uB2F5\uC785\uB2C8\uB2E4" : "\uC624\uB2F5\uC785\uB2C8\uB2E4"}</div>
        <div class="fb-detail">\uB73B: ${escapeHtml(store.mainMeaning(question.vocabulary))}</div>
        ${!quizView.isCorrect ? `<div class="fb-answer">\uC815\uB2F5: ${escapeHtml(((_a = question.acceptedAnswers) == null ? void 0 : _a[0]) || (choices[question.correctChoiceIndex] ?? question.vocabulary.term))}</div>` : ""}
      </div>
      ${quizView.isCorrect ? `<img src="assets/illust_correct_result.png" alt="">` : ""}
    </div>
    ${question.vocabulary.example ? `<div class="card">
      <div class="tiny muted">\uC608\uBB38</div>
      <div class="mt-2">${escapeHtml(question.vocabulary.example)}</div>
      ${question.vocabulary.exampleKo ? `<div class="small muted mt-2">${escapeHtml(question.vocabulary.exampleKo)}</div>` : ""}
    </div>` : ""}
  ` : "";
    const html = `<div class="quiz-shell">
    ${topBar("\uD655\uC778 \uD14C\uC2A4\uD2B8", { back: "#/test", actions: `<span class="tag">${escapeHtml(sessionModeLabel(session.mode))}</span>` })}
    <div class="quiz-meta">${escapeHtml(sessionModeLabel(session.mode))} \xB7 ${position} / ${total} \xB7 \uC815\uB2F5 ${(latest == null ? void 0 : latest.correctCount) || 0}</div>
    ${progressBar(Math.round(position / total * 100), `${position} / ${total}`)}

    <div class="stack-lg mt-3">
      <section class="card question-card">
        <div class="question-tags">
          ${tag(gradeLabel(question.vocabulary.grade), "lavender")}
          ${tag(questionTypeLabel(question.type))}
          <span class="grow"></span>
          ${question.type === "CHOICE_EN_TO_KO" ? `<button type="button" class="talk-btn" data-speak="${escapeAttr(question.vocabulary.term)}">${icon("volume", 16)}\uBC1C\uC74C</button>` : ""}
        </div>
        <div class="question-prompt ${promptIsKorean ? "ko" : ""}">${escapeHtml(question.prompt)}</div>
        ${question.type === "CHOICE_EN_TO_KO" && question.vocabulary.ipa ? `<div class="phonetic-pill center-pill">${escapeHtml(question.vocabulary.ipa)}</div>` : ""}
        ${question.type !== "CHOICE_EN_TO_KO" && question.vocabulary.pos ? `<div class="question-sub">\uD488\uC0AC: ${escapeHtml(question.vocabulary.pos)}</div>` : ""}
      </section>

      ${question.type === "TYPING_EN" ? `
        <div class="field">
          <label for="quiz-typed">\uC601\uC5B4\uB85C \uC785\uB825\uD558\uC138\uC694</label>
          <input class="input" id="quiz-typed" type="text" maxlength="${MAX_ANSWER_LENGTH}" autocomplete="off" autocapitalize="off"
            spellcheck="false" placeholder="\uC601\uC5B4 \uB2E8\uC5B4\uB97C \uC785\uB825" value="${escapeAttr(quizView.typed)}" ${revealed ? "disabled" : ""}>
          <div class="tiny muted">\uB300\uC18C\uBB38\uC790\uC640 \uC55E\uB4A4 \uACF5\uBC31\uC740 \uAD6C\uBD84\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uCCA0\uC790\uAC00 \uC815\uD655\uD574\uC57C \uC815\uB2F5\uC73C\uB85C \uC778\uC815\uB429\uB2C8\uB2E4.</div>
        </div>` : `<div class="choice-list">${choiceHtml}</div>`}

      ${feedback}
    </div>

    <div class="quiz-actions">
      ${revealed ? `<button type="button" class="btn primary" data-quiz-next>${icon("next", 18)}${isLast ? "\uACB0\uACFC \uBCF4\uAE30" : "\uB2E4\uC74C \uBB38\uC81C"}</button>` : `<button type="button" class="btn primary" data-quiz-submit ${question.type === "TYPING_EN" ? quizView.typed.trim() ? "" : "disabled" : quizView.selectedIndex != null ? "" : "disabled"}>${icon("check", 18)}\uC815\uB2F5 \uD655\uC778</button>`}
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a2, _b;
        root.querySelectorAll("[data-quiz-choice]").forEach((button) => {
          button.addEventListener("click", () => {
            if (quizView.revealed) return;
            quizView.selectedIndex = Number(button.dataset.quizChoice);
            root.querySelectorAll("[data-quiz-choice]").forEach((item) => item.classList.toggle("selected", item === button));
            const submit = root.querySelector("[data-quiz-submit]");
            if (submit) submit.disabled = false;
          });
        });
        const typed = root.querySelector("#quiz-typed");
        if (typed) {
          typed.addEventListener("input", () => {
            quizView.typed = typed.value.slice(0, MAX_ANSWER_LENGTH);
            const submit = root.querySelector("[data-quiz-submit]");
            if (submit) submit.disabled = !typed.value.trim();
          });
          typed.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              submitQuizAnswer(ctx, session, question, total);
            }
          });
          if (!revealed) setTimeout(() => {
            try {
              typed.focus({ preventScroll: true });
            } catch {
            }
          }, 60);
        }
        (_a2 = root.querySelector("[data-quiz-submit]")) == null ? void 0 : _a2.addEventListener("click", () => {
          submitQuizAnswer(ctx, session, question, total);
        });
        (_b = root.querySelector("[data-quiz-next]")) == null ? void 0 : _b.addEventListener("click", () => {
          if (!quizView.revealed) return;
          if (isLast) {
            store.completeSession(session.id);
            quizView = null;
            ctx.navigate(resultHref(session.id));
            return;
          }
          const currentIndex = questions.findIndex((item) => item.sequence === quizView.sequence);
          const next = questions[currentIndex + 1];
          quizView = {
            sessionId: session.id,
            sequence: next.sequence,
            selectedIndex: null,
            typed: "",
            revealed: false,
            isCorrect: null
          };
          ctx.rerender();
        });
        if (revealed) {
          setTimeout(() => {
            var _a3;
            (_a3 = root.querySelector(".feedback")) == null ? void 0 : _a3.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }, 40);
        }
      }
    };
  }
  function flashcard(ctx) {
    const session = store.getSession(ctx.params[0]);
    if (!session) return missingScreen(ctx, "\uD559\uC2B5\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC138\uC158\uC774 \uC0AD\uC81C\uB418\uC5C8\uAC70\uB098 \uC8FC\uC18C\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "#/test");
    if (session.mode !== "FLASHCARD") {
      queueMicrotask(() => ctx.navigate(quizHref(session.id), { replace: true }));
      return { html: `<div class="page focused"><div class="card">${emptyState({ title: "\uD034\uC988\uB85C \uC774\uB3D9\uD558\uB294 \uC911\u2026", iconName: "test" })}</div></div>`, mount() {
      } };
    }
    const cards = store.buildQuestions(session);
    if (!cards.length) return missingScreen(ctx, "\uCE74\uB4DC\uB97C \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4", "\uC774 \uC138\uC158\uC5D0\uB294 \uCE74\uB4DC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.", "#/test");
    if (!flashcardView || Number(flashcardView.sessionId) !== Number(session.id)) {
      const answers = store.sessionAnswers(session.id);
      const answered = new Set(answers.map((answer) => answer.sequenceInSession));
      let index = cards.findIndex((card2) => !answered.has(card2.sequence));
      if (index < 0) index = 0;
      flashcardView = {
        sessionId: session.id,
        index,
        revealed: false,
        finished: index >= cards.length,
        knownCount: answers.filter((answer) => answer.isCorrect).length,
        againCount: answers.filter((answer) => !answer.isCorrect).length
      };
    }
    if (flashcardView.finished) {
      const html2 = `<div class="quiz-shell">
      ${topBar("\uD50C\uB798\uC2DC\uCE74\uB4DC", { back: "#/test" })}
      <div class="card mt-3">
        <div class="card-title">\uCE74\uB4DC \uD559\uC2B5\uC744 \uB9C8\uCCE4\uC2B5\uB2C8\uB2E4</div>
        <div class="small muted mt-2">\uC54C\uC558\uC5B4\uC694 ${flashcardView.knownCount} \xB7 \uB2E4\uC2DC \uBCF4\uAE30 ${flashcardView.againCount}</div>
        <div class="mt-2">${infoBanner("\uC774 \uACB0\uACFC\uB294 \uBCF5\uC2B5 \uC77C\uC815\uC5D0 \uBC18\uC601\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC2E4\uC81C \uBCF5\uC2B5 \uAC04\uACA9\uC740 \uD034\uC988 \uC815\uB2F5\uC744 \uAE30\uC900\uC73C\uB85C \uC815\uD574\uC9D1\uB2C8\uB2E4.")}</div>
        <button type="button" class="btn primary mt-3" data-fc-finish>${icon("trophy", 17)}\uACB0\uACFC \uBCF4\uAE30</button>
        <button type="button" class="btn secondary mt-2" data-fc-restart>${icon("refresh", 17)}\uCE74\uB4DC \uB2E4\uC2DC \uBCF4\uAE30</button>
        <button type="button" class="btn ghost mt-2" data-go="#/home">\uD648\uC73C\uB85C</button>
      </div>
    </div>`;
      return {
        html: html2,
        mount(root) {
          var _a, _b;
          (_a = root.querySelector("[data-fc-finish]")) == null ? void 0 : _a.addEventListener("click", () => {
            store.completeSession(session.id);
            flashcardView = null;
            ctx.navigate(resultHref(session.id));
          });
          (_b = root.querySelector("[data-fc-restart]")) == null ? void 0 : _b.addEventListener("click", () => {
            flashcardView = { sessionId: session.id, index: 0, revealed: false, finished: false, knownCount: 0, againCount: 0 };
            ctx.rerender();
          });
        }
      };
    }
    const card = cards[flashcardView.index];
    if (!card) {
      flashcardView.finished = true;
      return flashcard(ctx);
    }
    const word2 = card.vocabulary;
    const position = flashcardView.index + 1;
    const total = cards.length;
    const listening = new Set(store.sessionAnswers(session.id).filter((answer) => !answer.isCorrect).map((answer) => String(answer.vocabularyId)));
    const html = `<div class="quiz-shell">
    ${topBar("\uD50C\uB798\uC2DC\uCE74\uB4DC", { back: "back", actions: tag(`${position}/${total}`) })}
    <div class="quiz-meta">\uC54C\uC558\uC5B4\uC694 ${flashcardView.knownCount} \xB7 \uB2E4\uC2DC \uBCF4\uAE30 ${flashcardView.againCount}</div>
    ${progressBar(Math.round(position / total * 100), `${position} / ${total}`)}

    <div class="flash-card mt-3" id="fc-card" role="button" tabindex="0" aria-label="\uCE74\uB4DC\uB97C \uB20C\uB7EC \uB73B \uBCF4\uAE30">
      <div class="flash-top">
        <div class="row wrap grow">
          ${tag(gradeLabel(word2.grade), "lavender")}
          ${tag(typeLabel(word2.type))}
          ${listening.has(String(word2.id)) ? tag("\uB2E4\uC2DC \uBCF4\uB294 \uC911", "warning") : ""}
        </div>
        ${favoriteButton(word2.id, store.isFavorite(word2.id))}
      </div>

      <div class="flash-term">${escapeHtml(word2.term)}</div>
      ${word2.ipa ? `<div class="center"><span class="phonetic-pill">${escapeHtml(word2.ipa)}</span></div>` : ""}
      <div class="center mt-2">
        <button type="button" class="talk-btn" data-speak="${escapeAttr(word2.term)}">${icon("volume", 17)}\uBC1C\uC74C \uB4E3\uAE30</button>
      </div>

      ${flashcardView.revealed ? `<div class="flash-body">
        <div class="revealed-meaning">${escapeHtml(store.mainMeaning(word2))}</div>
        ${word2.pos ? `<div class="revealed-line">\uD488\uC0AC: ${escapeHtml(word2.pos)}</div>` : ""}
        ${word2.example ? `<div class="revealed-line">${escapeHtml(word2.example)}</div>` : ""}
        ${word2.exampleKo ? `<div class="tiny muted mt-2">${escapeHtml(word2.exampleKo)}</div>` : ""}
      </div>` : `<div class="flash-hint">\uCE74\uB4DC\uB97C \uB204\uB974\uBA74 \uB73B\uC774 \uBCF4\uC785\uB2C8\uB2E4</div>`}
    </div>

    <div class="mt-3">
      ${flashcardView.revealed ? `<div class="btn-row">
            <button type="button" class="btn secondary" data-fc-again>${icon("back", 17)}\uB2E4\uC2DC \uBCF4\uAE30</button>
            <button type="button" class="btn primary" data-fc-known>${icon("check", 17)}\uC54C\uC558\uC5B4\uC694</button>
          </div>` : `<button type="button" class="btn secondary" data-fc-reveal>${icon("eye", 17)}\uB73B \uBCF4\uAE30</button>`}
    </div>
    <p class="tiny muted center mt-2">\uCE74\uB4DC\uC5D0\uC11C \uACE0\uB978 \uD310\uB2E8\uC740 \uCC38\uACE0\uC6A9\uC785\uB2C8\uB2E4. \uC2E4\uC81C \uC554\uAE30 \uC5EC\uBD80\uB294 \uD034\uC988 \uC815\uB2F5\uC73C\uB85C \uD310\uB2E8\uD569\uB2C8\uB2E4.</p>
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b, _c;
        const reveal = () => {
          if (flashcardView.revealed) return;
          flashcardView.revealed = true;
          ctx.rerender({ preserveScroll: true });
        };
        (_a = root.querySelector("[data-fc-reveal]")) == null ? void 0 : _a.addEventListener("click", reveal);
        const cardEl = root.querySelector("#fc-card");
        cardEl == null ? void 0 : cardEl.addEventListener("click", (event) => {
          if (event.target.closest("button")) return;
          reveal();
        });
        cardEl == null ? void 0 : cardEl.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            reveal();
          }
        });
        const assess = (known) => {
          if (!flashcardView.revealed) return;
          const result2 = store.submitAnswer({
            sessionId: session.id,
            question: card,
            mode: session.mode,
            userAnswer: known ? "known" : "again",
            flashcardKnown: known,
            totalQuestions: total
          });
          if (!result2.accepted && !result2.evaluation) {
          }
          flashcardView.knownCount += known ? 1 : 0;
          flashcardView.againCount += known ? 0 : 1;
          const nextIndex = flashcardView.index + 1;
          if (nextIndex >= cards.length) {
            flashcardView.finished = true;
          } else {
            flashcardView.index = nextIndex;
            flashcardView.revealed = false;
          }
          ctx.rerender();
        };
        (_b = root.querySelector("[data-fc-known]")) == null ? void 0 : _b.addEventListener("click", () => assess(true));
        (_c = root.querySelector("[data-fc-again]")) == null ? void 0 : _c.addEventListener("click", () => assess(false));
      }
    };
  }
  function result(ctx) {
    const session = store.getSession(ctx.params[0]);
    if (!session) return missingScreen(ctx, "\uD559\uC2B5 \uACB0\uACFC\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC138\uC158\uC774 \uC0AD\uC81C\uB418\uC5C8\uAC70\uB098 \uC8FC\uC18C\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "#/profile");
    if (!session.completed) store.completeSession(session.id);
    const details = store.sessionDetails(session.id);
    const accuracy = percent(details.correctCount, details.answeredCount);
    const hasWrong = details.wrongWords.length > 0;
    const flashcardSession = session.mode === "FLASHCARD";
    const html = `<div class="page focused">
    ${topBar("\uD559\uC2B5 \uACB0\uACFC", { back: "#/home", subtitle: sessionModeLabel(session.mode) })}
    <div class="stack-lg">
      <section class="card">
        <div class="plan-top">
          ${progressRing(accuracy, `${accuracy}%`, "\uC815\uB2F5\uB960")}
          <div class="grow">
            ${kv("\uD47C \uBB38\uC81C", `${details.answeredCount}`)}
            ${kv("\uC815\uB2F5", `${details.correctCount}`)}
            ${kv("\uC624\uB2F5", `${details.wrongCount}`)}
          </div>
        </div>
        <div class="mt-3">
          ${kv("\uC0C8\uB85C \uD559\uC2B5\uD55C \uC5B4\uD718", `${details.newLearnedCount}\uAC1C`)}
          ${kv(flashcardSession ? "\uCE74\uB4DC\uB85C \uD655\uC778\uD55C \uC5B4\uD718" : "\uBCF5\uC2B5 \uC77C\uC815\uC774 \uAC31\uC2E0\uB41C \uC5B4\uD718", `${details.answeredCount}\uAC1C`)}
        </div>
      </section>

      ${hasWrong ? `
        <div class="feedback wrong">
          <div class="grow"><div class="fb-title">\uD2C0\uB9B0 \uB2E8\uC5B4 ${details.wrongCount}\uAC1C</div><div class="fb-detail">\uC624\uB2F5\uB178\uD2B8\uC5D0 \uAE30\uB85D\uB418\uC5C8\uC2B5\uB2C8\uB2E4. \uC544\uB798\uC5D0\uC11C \uBC14\uB85C \uB2E4\uC2DC \uD480 \uC218 \uC788\uC2B5\uB2C8\uB2E4.</div></div>
        </div>
      ` : details.answeredCount > 0 ? `
        <div class="center result-celebrate">
          <img src="assets/illust_correct_result.png" alt="">
        </div>
        <div class="feedback correct">
          <div class="grow"><div class="fb-title">\uD2C0\uB9B0 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4</div><div class="fb-detail">\uC774\uBC88 \uC138\uC158\uC758 \uBAA8\uB4E0 \uBB38\uC81C\uB97C \uB9DE\uD614\uC2B5\uB2C8\uB2E4.</div></div>
        </div>
      ` : infoBanner("\uC544\uC9C1 \uD47C \uBB38\uC81C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.")}

      ${hasWrong ? `<section class="card">
        ${sectionHeader("\uD2C0\uB9B0 \uB2E8\uC5B4", "\uB2E4\uC74C \uBCF5\uC2B5 \uB54C \uB2E4\uC2DC \uCD9C\uC81C\uB429\uB2C8\uB2E4.", tag(`${details.wrongWords.length}\uAC1C`))}
        <div class="word-list mt-2">${details.wrongWords.map((word2) => wordRow(word2, { slim: true, actions: false, showStatus: false })).join("")}</div>
      </section>` : ""}

      ${details.learnedWords.length ? `<section class="card">
        ${sectionHeader("\uC0C8\uB85C \uD559\uC2B5\uD55C \uC5B4\uD718", "", tag(`${details.learnedWords.length}\uAC1C`))}
        <div class="mt-2">${details.learnedWords.slice(0, 12).map((word2) => `<div class="bullet-line">\u2022 ${escapeHtml(word2.term)} \u2014 ${escapeHtml(store.mainMeaning(word2))}</div>`).join("")}</div>
        ${details.learnedWords.length > 12 ? `<div class="tiny muted mt-2">\uC678 ${details.learnedWords.length - 12}\uAC1C</div>` : ""}
      </section>` : ""}

      <section class="card">
        ${hasWrong ? `<button type="button" class="btn primary" id="retry-wrong">${icon("refresh", 17)}\uD2C0\uB9B0 \uB2E8\uC5B4\uB9CC \uB2E4\uC2DC \uD480\uAE30</button>` : ""}
        <button type="button" class="btn secondary ${hasWrong ? "mt-2" : ""}" id="retry-all" ${details.answeredCount ? "" : "disabled"}>\uC774 \uC138\uC158 \uC804\uCCB4 \uB2E4\uC2DC \uD480\uAE30</button>
        <button type="button" class="btn secondary mt-2" data-go="#/home">\uD648\uC73C\uB85C</button>
      </section>

      <div class="center">
        <div class="tiny muted">\uC624\uB2F5\uB178\uD2B8\uC5D0\uC11C \uC9C0\uAE08\uAE4C\uC9C0 \uD2C0\uB9B0 \uB2E8\uC5B4\uB97C \uBAA8\uB450 \uBCFC \uC218 \uC788\uC2B5\uB2C8\uB2E4.</div>
        <button type="button" class="btn secondary mt-2" data-go="#/wrong-notes">\uC624\uB2F5\uB178\uD2B8 \uC5F4\uAE30</button>
      </div>
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b;
        const retry = (onlyWrong) => {
          const next = store.retrySession(session.id, onlyWrong);
          if (!next) {
            toast("\uB2E4\uC2DC \uD480 \uBB38\uC81C\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4.", "warning", "info");
            return;
          }
          ctx.navigate(next.mode === "FLASHCARD" ? flashcardHref(next.id) : quizHref(next.id));
        };
        (_a = root.querySelector("#retry-wrong")) == null ? void 0 : _a.addEventListener("click", () => retry(true));
        (_b = root.querySelector("#retry-all")) == null ? void 0 : _b.addEventListener("click", () => retry(false));
      }
    };
  }
  var WRONG_TABS = ["\uC804\uCCB4", "\uC624\uB2F5\uB178\uD2B8", "\uD559\uC2B5 \uD328\uD134"];
  var WRONG_SORTS = ["\uC790\uC8FC \uD2C0\uB9B0 \uC21C", "\uCD5C\uADFC \uD2C0\uB9B0 \uC21C", "\uB2E8\uC5B4 \uC21C"];
  function wrongAddWordCard() {
    return `<section class="card">
    ${sectionHeader("\uD5F7\uAC08\uB9AC\uB294 \uB2E8\uC5B4 \uCD94\uAC00\uD558\uAE30", "\uB73B\uC774 \uD5F7\uAC08\uB9AC\uB294 \uB2E8\uC5B4\uB294 \uC9C1\uC811 \uCD94\uAC00\uD574 \uB2E8\uC5B4\uC7A5\uC5D0\uC11C \uAD00\uB9AC\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")}
    <button type="button" class="btn primary mt-2" data-go="#/word-edit">${icon("plus", 17)}\uC0C8 \uB2E8\uC5B4 \uCD94\uAC00</button>
  </section>`;
  }
  function wrongNotes(ctx) {
    const tab = clamp(Number(store.state.ui.wrongTab ?? 1), 0, 2);
    const sort = clamp(Number(store.state.ui.wrongSort) || 0, 0, 2);
    const query = String(store.state.ui.wrongQuery || "");
    const all = store.wrongNoteEntries();
    const key = looseKey(query);
    let entries = key ? all.filter((entry) => looseKey(entry.vocabulary.term).includes(key) || looseKey(entry.vocabulary.meaning).includes(key)) : [...all];
    if (sort === 1) entries.sort((a, b) => b.lastAnsweredAt - a.lastAnsweredAt);
    else if (sort === 2) entries.sort((a, b) => a.vocabulary.term.toLowerCase().localeCompare(b.vocabulary.term.toLowerCase()));
    else entries.sort((a, b) => b.wrongCount - a.wrongCount || b.lastAnsweredAt - a.lastAnsweredAt);
    const totalWrongs = all.reduce((sum, entry) => sum + entry.wrongCount, 0);
    const maxWrong = all.reduce((max, entry) => Math.max(max, entry.wrongCount), 0);
    const list = entries.map((entry) => {
      const word2 = entry.vocabulary;
      return `<div data-wrong-row data-key="${escapeAttr(looseKey(`${word2.term} ${word2.meaning}`))}">
      ${wordRow(word2, {
        wrongCount: entry.wrongCount,
        showStatus: false,
        sideHtml: `<div class="wrong-side">
          ${favoriteButton(word2.id, store.isFavorite(word2.id))}
          <span class="tiny muted">${escapeHtml(lastSeenText(entry.lastAnsweredAt))}</span>
          ${tag(entry.lastWasCorrect ? "\uCD5C\uADFC \uC815\uB2F5" : "\uCD5C\uADFC \uC624\uB2F5", entry.lastWasCorrect ? "success" : "warning")}
        </div>`
      })}
    </div>`;
    }).join("");
    const html = `<div class="page focused">
    ${topBar("\uD559\uC2B5 \uD1B5\uACC4", { back: "back", subtitle: "\uC624\uB2F5\uB178\uD2B8\uC640 \uD559\uC2B5 \uAE30\uB85D" })}
    <div class="pill-tabs">
      ${WRONG_TABS.map((label, index) => `<button type="button" class="${tab === index ? "selected" : ""}" data-wrong-tab="${index}">${label}</button>`).join("")}
    </div>

    ${tab === 2 ? `
      <div class="card mt-3">
        ${emptyState({
      title: "\uD559\uC2B5 \uD328\uD134 \uBD84\uC11D\uC740 \uC900\uBE44 \uC911\uC774\uC5D0\uC694",
      message: "\uC694\uC77C\xB7\uC2DC\uAC04\uB300\uBCC4 \uD559\uC2B5 \uC2B5\uAD00\uC744 \uBD84\uC11D\uD574 \uBCF4\uC5EC \uB4DC\uB9B4 \uC608\uC815\uC785\uB2C8\uB2E4. \uADF8\uB3D9\uC548\uC740 \uC624\uB2F5\uB178\uD2B8\uB85C \uBCF5\uC2B5\uD574 \uBCF4\uC138\uC694.",
      iconName: "chart",
      actionLabel: "\uC624\uB2F5\uB178\uD2B8 \uBCF4\uAE30",
      actionId: "go-wrong-tab"
    })}
      </div>
      <div class="mt-3">${wrongAddWordCard()}</div>
    ` : `
      <section class="card tint-pink mt-3 clickable" ${all.length ? 'id="wrong-practice-card" role="button" tabindex="0"' : ""}>
        <div class="row">
          <div class="grow">
            <div class="wrong-big">\uD2C0\uB9B0 \uB2E8\uC5B4 ${all.length}\uAC1C</div>
            <div class="small">\uD2C0\uB9B0 \uB2E8\uC5B4\uB97C \uC9D1\uC911 \uBCF5\uC2B5\uD574\uC694!</div>
          </div>
          <img class="wrong-illust" src="assets/illust_wrong_answer.png" alt="">
          ${icon("next", 20)}
        </div>
      </section>

      <button type="button" class="btn primary mt-3" id="wrong-practice" ${all.length ? "" : "disabled"}>${icon("play", 17)}\uC624\uB2F5\uB9CC \uB2E4\uC2DC \uD480\uAE30</button>
      <p class="tiny muted mt-2">\uD2C0\uB9B0 \uAE30\uB85D\uC740 \uB0A8\uACE0, \uCD5C\uADFC \uC815\uB2F5 \uC5EC\uBD80\uB97C \uD568\uAED8 \uBCF4\uC5EC \uC90D\uB2C8\uB2E4. \uB9DE\uD78C \uB4A4\uC5D0\uB3C4 \uBCF5\uC2B5\uC774 \uD544\uC694\uD558\uBA74 \uC774 \uBAA9\uB85D\uC5D0\uC11C \uB2E4\uC2DC \uD480 \uC218 \uC788\uC5B4\uC694.</p>

      <section class="card mt-3">
        ${sectionHeader("\uC694\uC57D", "\uC774 \uD654\uBA74\uC774 \uAC00\uC9C4 \uAC12\uB9CC \uC149\uB2C8\uB2E4.")}
        ${statRow([
      { label: "\uC624\uB2F5 \uB2E8\uC5B4", value: `${all.length}` },
      { label: "\uC624\uB2F5 \uD69F\uC218 \uD569\uACC4", value: `${totalWrongs}` },
      { label: "\uAC00\uC7A5 \uC790\uC8FC \uD2C0\uB9BC", value: `${maxWrong}\uD68C` }
    ])}
      </section>

      <div class="mt-3">${sectionHeader("\uD2C0\uB9B0 \uB2E8\uC5B4 \uBAA9\uB85D", "", `<span class="tag" id="wrong-visible-count">${entries.length}\uAC1C</span>`)}</div>

      ${tab === 1 && all.length ? `
        <div class="search-wrap mt-2">
          ${icon("search", 18, "search-ico")}
          <input class="input" id="wrong-search" type="search" maxlength="${MAX_QUERY_LENGTH}" placeholder="\uB2E8\uC5B4\uB098 \uB73B \uAC80\uC0C9" value="${escapeAttr(query)}">
        </div>
        <div class="pill-tabs mt-2">
          ${WRONG_SORTS.map((label, index) => `<button type="button" class="${sort === index ? "selected" : ""}" data-wrong-sort="${index}">${label}</button>`).join("")}
        </div>
      ` : ""}

      ${all.length === 0 ? `<div class="card mt-2">${emptyState({
      title: "\uD2C0\uB9B0 \uB2E8\uC5B4\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4",
      message: "\uD034\uC988\uC5D0\uC11C \uD2C0\uB9B0 \uB2E8\uC5B4\uAC00 \uC5EC\uAE30\uC5D0 \uC313\uC785\uB2C8\uB2E4. \uC544\uC9C1 \uD559\uC2B5\uC744 \uD558\uC9C0 \uC54A\uC558\uB2E4\uBA74 \uC624\uB298\uC758 \uD559\uC2B5\uC744 \uC2DC\uC791\uD574 \uBCF4\uC138\uC694.",
      image: "assets/illust_wrong_answer.png",
      actionLabel: "\uC624\uB298\uC758 \uD559\uC2B5",
      actionHash: "#/home"
    })}</div>` : `<div class="word-list mt-2" id="wrong-list">${list || `<div class="card">${emptyState({ title: "\uAC80\uC0C9 \uACB0\uACFC\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4", message: "\uB2E4\uB978 \uAC80\uC0C9\uC5B4\uB85C \uCC3E\uC544\uBCF4\uC138\uC694.", iconName: "search" })}</div>`}</div>
           <div class="list-note tiny muted">\uC804\uCCB4 ${all.length}\uAC1C \uC911 <span id="wrong-visible-inline">${entries.length}</span>\uAC1C \uD45C\uC2DC</div>`}

      <div class="mt-3">${wrongAddWordCard()}</div>
    `}
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b;
        const startPractice = () => {
          beginSession(ctx, {
            mode: "WRONG_NOTE",
            emptyMessage: "\uC9C0\uAE08 \uD559\uC2B5 \uBC94\uC704\uC5D0\uC11C \uB2E4\uC2DC \uD480 \uC624\uB2F5\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uD559\uC2B5\uD1B5\uACC4\uC5D0\uC11C \uBC94\uC704\uB97C \uB113\uD600 \uBCF4\uC138\uC694."
          });
        };
        root.querySelectorAll("[data-wrong-tab]").forEach((button) => {
          button.addEventListener("click", () => {
            store.state.ui.wrongTab = Number(button.dataset.wrongTab);
            store.save();
            ctx.rerender();
          });
        });
        (_a = root.querySelector("#go-wrong-tab")) == null ? void 0 : _a.addEventListener("click", () => {
          store.state.ui.wrongTab = 1;
          store.save();
          ctx.rerender();
        });
        root.querySelectorAll("[data-wrong-sort]").forEach((button) => {
          button.addEventListener("click", () => {
            store.state.ui.wrongSort = Number(button.dataset.wrongSort);
            store.save();
            ctx.rerender();
          });
        });
        (_b = root.querySelector("#wrong-practice")) == null ? void 0 : _b.addEventListener("click", startPractice);
        const practiceCard = root.querySelector("#wrong-practice-card");
        practiceCard == null ? void 0 : practiceCard.addEventListener("click", startPractice);
        practiceCard == null ? void 0 : practiceCard.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            startPractice();
          }
        });
        const search = root.querySelector("#wrong-search");
        if (search) {
          search.addEventListener("input", () => {
            const value = looseKey(search.value);
            store.state.ui.wrongQuery = search.value.slice(0, MAX_QUERY_LENGTH);
            store.save();
            let visible = 0;
            root.querySelectorAll("[data-wrong-row]").forEach((row) => {
              const match = !value || String(row.dataset.key || "").includes(value);
              row.classList.toggle("hidden", !match);
              if (match) visible += 1;
            });
            const label = root.querySelector("#wrong-visible-count");
            const inline = root.querySelector("#wrong-visible-inline");
            if (label) label.textContent = `${visible}\uAC1C`;
            if (inline) inline.textContent = `${visible}`;
          });
        }
      }
    };
  }
  function wordEdit(ctx) {
    const editingId = ctx.params[0] || null;
    const existing = editingId ? store.getWord(editingId) : null;
    if (editingId && !existing) {
      return missingScreen(ctx, "\uB2E8\uC5B4\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC0AD\uC81C\uB418\uC5C8\uAC70\uB098 \uC8FC\uC18C\uAC00 \uC62C\uBC14\uB974\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.", "#/library");
    }
    if (existing && !existing.isUser) {
      return missingScreen(ctx, "\uAE30\uBCF8 \uB2E8\uC5B4\uB294 \uC5EC\uAE30\uC11C \uD3B8\uC9D1\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uAE30\uBCF8 \uB2E8\uC5B4\uC758 \uB73B\uC740 \uB2E8\uC5B4 \uC0C1\uC138 \uD654\uBA74\uC5D0\uC11C \uC218\uC815\xB7\uCD94\uAC00\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", wordHref(existing.id));
    }
    const word2 = existing || {
      term: "",
      meaning: "",
      type: "WORD",
      grade: store.prefs.gradeLevel,
      level: "STANDARD",
      pos: "",
      ipa: "",
      example: "",
      exampleKo: ""
    };
    const html = `<div class="page focused">
    ${topBar(existing ? "\uB2E8\uC5B4 \uD3B8\uC9D1" : "\uC0C8 \uB2E8\uC5B4 \uCD94\uAC00", { back: "#/library", subtitle: existing ? "\uB0B4\uAC00 \uCD94\uAC00\uD55C \uB2E8\uC5B4" : "\uB0B4 \uB2E8\uC5B4\uC7A5\uC5D0 \uC800\uC7A5\uB429\uB2C8\uB2E4" })}
    <div class="stack-lg">
      <section class="card">
        <div class="form-grid">
          <div class="field"><label for="we-term">\uC601\uC5B4 \uB2E8\uC5B4 / \uD45C\uD604 *</label>
            <input class="input" id="we-term" maxlength="80" autocomplete="off" autocapitalize="off" placeholder="\uC608: serendipity" value="${escapeAttr(word2.term)}">
          </div>
          <div class="field"><label for="we-meaning">\uD55C\uAE00 \uB73B *</label>
            <input class="input" id="we-meaning" maxlength="120" placeholder="\uC608: \uB73B\uBC16\uC758 \uD589\uC6B4" value="${escapeAttr(word2.meaning)}">
          </div>
          <div class="form-2">
            <div class="field"><label for="we-type">\uC720\uD615</label>
              <select class="select" id="we-type">
                ${WORD_TYPES.map((item) => `<option value="${item.code}" ${word2.type === item.code ? "selected" : ""}>${item.label}</option>`).join("")}
              </select>
            </div>
            <div class="field"><label for="we-grade">\uD559\uB144</label>
              <select class="select" id="we-grade">
                ${GRADES.map((item) => `<option value="${item.code}" ${word2.grade === item.code ? "selected" : ""}>${item.label}</option>`).join("")}
              </select>
            </div>
          </div>
          <div class="form-2">
            <div class="field"><label for="we-level">\uC218\uC900</label>
              <select class="select" id="we-level">
                ${[["BASIC", "\uAE30\uCD08"], ["STANDARD", "\uD45C\uC900"], ["ADVANCED", "\uC2EC\uD654"]].map(([code, label]) => `<option value="${code}" ${word2.level === code ? "selected" : ""}>${label}</option>`).join("")}
              </select>
            </div>
            <div class="field"><label for="we-pos">\uD488\uC0AC (\uC120\uD0DD)</label>
              <input class="input" id="we-pos" maxlength="30" placeholder="\uC608: \uBA85\uC0AC" value="${escapeAttr(word2.pos || "")}">
            </div>
          </div>
          <div class="field"><label for="we-ipa">\uBC1C\uC74C\uAE30\uD638 (\uC120\uD0DD)</label>
            <input class="input" id="we-ipa" maxlength="60" placeholder="\uC608: /\u02CCser\u0259n\u02C8d\u026Ap\u0259ti/" value="${escapeAttr(word2.ipa || "")}">
          </div>
          <div class="field"><label for="we-example">\uC608\uBB38 (\uC120\uD0DD)</label>
            <textarea class="textarea" id="we-example" maxlength="240" placeholder="\uC608: Finding this caf\xE9 was pure serendipity.">${escapeHtml(word2.example || "")}</textarea>
          </div>
          <div class="field"><label for="we-example-ko">\uC608\uBB38 \uD574\uC11D (\uC120\uD0DD)</label>
            <input class="input" id="we-example-ko" maxlength="240" placeholder="\uC608: \uC774 \uCE74\uD398\uB97C \uCC3E\uC740 \uAC83\uC740 \uC21C\uC804\uD788 \uD589\uC6B4\uC774\uC5C8\uB2E4." value="${escapeAttr(word2.exampleKo || "")}">
          </div>
        </div>
        <div class="mt-2">${infoBanner("\uB0B4\uAC00 \uCD94\uAC00\uD55C \uB2E8\uC5B4\uB294 \uC774 \uAE30\uAE30\uC5D0\uB9CC \uC800\uC7A5\uB429\uB2C8\uB2E4. \uAE30\uBCF8 \uB2E8\uC5B4\uC758 \uB73B\uC740 \uB2E8\uC5B4 \uC0C1\uC138 \uD654\uBA74\uC5D0\uC11C \uB73B\uBCC4\uB85C \uC218\uC815\uD560 \uC218 \uC788\uC5B4\uC694.")}</div>
      </section>
      <button type="button" class="btn primary" id="save-word">${icon("check", 18)}${existing ? "\uC800\uC7A5" : "\uB2E8\uC5B4 \uCD94\uAC00"}</button>
      ${existing ? `<button type="button" class="btn danger" id="delete-word">${icon("trash", 17)}\uB2E8\uC5B4 \uC0AD\uC81C</button>` : ""}
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b;
        const collect = () => ({
          term: root.querySelector("#we-term").value.trim(),
          meaning: root.querySelector("#we-meaning").value.trim(),
          type: root.querySelector("#we-type").value,
          grade: root.querySelector("#we-grade").value,
          level: root.querySelector("#we-level").value,
          pos: root.querySelector("#we-pos").value.trim(),
          ipa: root.querySelector("#we-ipa").value.trim(),
          example: root.querySelector("#we-example").value.trim(),
          exampleKo: root.querySelector("#we-example-ko").value.trim()
        });
        (_a = root.querySelector("#save-word")) == null ? void 0 : _a.addEventListener("click", () => {
          const fields = collect();
          if (!fields.term) {
            toast("\uC601\uC5B4 \uB2E8\uC5B4\uB098 \uD45C\uD604\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
            root.querySelector("#we-term").focus();
            return;
          }
          if (!fields.meaning) {
            toast("\uD55C\uAE00 \uB73B\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
            root.querySelector("#we-meaning").focus();
            return;
          }
          const saved = existing ? (store.updateUserWord(existing.id, fields), store.getWord(existing.id)) : store.createUserWord(fields);
          toast(existing ? "\uB2E8\uC5B4\uB97C \uC218\uC815\uD588\uC5B4\uC694." : "\uB2E8\uC5B4\uB97C \uCD94\uAC00\uD588\uC5B4\uC694.", "success", "check");
          ctx.navigate(wordHref(saved.id));
        });
        (_b = root.querySelector("#delete-word")) == null ? void 0 : _b.addEventListener("click", async () => {
          const yes = await confirmDialog({
            title: "\uB2E8\uC5B4 \uC0AD\uC81C",
            message: `\u2018${existing.term}\u2019 \uB2E8\uC5B4\uB97C \uC0AD\uC81C\uD569\uB2C8\uB2E4. \uB2E8\uC5B4\uC7A5\uACFC \uC990\uACA8\uCC3E\uAE30\uC5D0\uC11C\uB3C4 \uBE60\uC9C0\uBA70, \uD559\uC2B5 \uAE30\uB85D\uC740 \uB0A8\uC2B5\uB2C8\uB2E4. \uACC4\uC18D\uD560\uAE4C\uC694?`,
            confirmLabel: "\uC0AD\uC81C",
            danger: true,
            iconName: "trash"
          });
          if (!yes) return;
          store.deleteUserWord(existing.id);
          toast("\uB2E8\uC5B4\uB97C \uC0AD\uC81C\uD588\uC5B4\uC694.", "success", "check");
          ctx.navigate("#/library");
        });
      }
    };
  }
  function deckEdit(ctx) {
    const editingId = ctx.params[0] || null;
    const existing = editingId ? store.getDeck(editingId) : null;
    if (editingId && (!existing || existing.type !== "USER")) {
      return missingScreen(ctx, "\uB2E8\uC5B4\uC7A5\uC744 \uD3B8\uC9D1\uD560 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uB0B4 \uB2E8\uC5B4\uC7A5\uB9CC \uC774\uB984\uACFC \uC124\uBA85\uC744 \uBC14\uAFC0 \uC218 \uC788\uC2B5\uB2C8\uB2E4.", "#/library");
    }
    const html = `<div class="page focused">
    ${topBar(existing ? "\uB2E8\uC5B4\uC7A5 \uD3B8\uC9D1" : "\uC0C8 \uB2E8\uC5B4\uC7A5", { back: existing ? deckHref(existing.id) : "#/library" })}
    <div class="stack-lg">
      <section class="card">
        <div class="form-grid">
          <div class="field"><label for="de-name">\uB2E8\uC5B4\uC7A5 \uC774\uB984 *</label>
            <input class="input" id="de-name" maxlength="30" placeholder="\uC608: \uC2DC\uD5D8 \uB300\uBE44 \uB2E8\uC5B4" value="${escapeAttr((existing == null ? void 0 : existing.name) || "")}">
          </div>
          <div class="field"><label for="de-desc">\uC124\uBA85 (\uC120\uD0DD)</label>
            <textarea class="textarea" id="de-desc" maxlength="120" placeholder="\uC774 \uB2E8\uC5B4\uC7A5\uC5D0 \uB300\uD55C \uC9E7\uC740 \uC124\uBA85">${escapeHtml((existing == null ? void 0 : existing.description) || "")}</textarea>
          </div>
        </div>
        ${infoBanner("\uB2E8\uC5B4\uC7A5\uC744 \uB9CC\uB4E0 \uB4A4 \uC0C1\uC138 \uD654\uBA74\uC5D0\uC11C \uC804\uCCB4 \uB2E8\uC5B4\uB97C \uAC80\uC0C9\uD574 \uD558\uB098\uC529 \uB2F4\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4.")}
      </section>
      <button type="button" class="btn primary" id="save-deck">${icon("check", 18)}${existing ? "\uC800\uC7A5" : "\uB2E8\uC5B4\uC7A5 \uB9CC\uB4E4\uAE30"}</button>
      ${existing ? `<button type="button" class="btn danger" id="delete-deck-page">${icon("trash", 17)}\uB2E8\uC5B4\uC7A5 \uC0AD\uC81C</button>` : ""}
    </div>
  </div>`;
    return {
      html,
      mount(root) {
        var _a, _b;
        (_a = root.querySelector("#save-deck")) == null ? void 0 : _a.addEventListener("click", () => {
          const name = root.querySelector("#de-name").value.trim();
          const description = root.querySelector("#de-desc").value.trim();
          if (!name) {
            toast("\uB2E8\uC5B4\uC7A5 \uC774\uB984\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
            root.querySelector("#de-name").focus();
            return;
          }
          if (existing) {
            store.updateDeck(existing.id, name, description);
            toast("\uB2E8\uC5B4\uC7A5 \uC815\uBCF4\uB97C \uC800\uC7A5\uD588\uC5B4\uC694.", "success", "check");
            ctx.navigate(deckHref(existing.id));
          } else {
            const created = store.createDeck(name, description);
            toast("\uC0C8 \uB2E8\uC5B4\uC7A5\uC744 \uB9CC\uB4E4\uC5C8\uC5B4\uC694.", "success", "check");
            ctx.navigate(deckHref(created.id));
          }
        });
        (_b = root.querySelector("#delete-deck-page")) == null ? void 0 : _b.addEventListener("click", async () => {
          const yes = await confirmDialog({
            title: "\uB2E8\uC5B4\uC7A5 \uC0AD\uC81C",
            message: `\u2018${existing.name}\u2019 \uB2E8\uC5B4\uC7A5\uC744 \uC0AD\uC81C\uD569\uB2C8\uB2E4. \uC548\uC5D0 \uC788\uB294 \uB2E8\uC5B4\uC640 \uD559\uC2B5 \uAE30\uB85D\uC740 \uC9C0\uC6CC\uC9C0\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.`,
            confirmLabel: "\uC0AD\uC81C",
            danger: true,
            iconName: "trash"
          });
          if (!yes) return;
          store.deleteDeck(existing.id);
          toast("\uB2E8\uC5B4\uC7A5\uC744 \uC0AD\uC81C\uD588\uC5B4\uC694.", "success", "check");
          ctx.navigate("#/library");
        });
      }
    };
  }
  var onboardingDraft = null;
  function ensureOnboardingDraft() {
    if (!onboardingDraft) {
      const prefs = store.prefs;
      onboardingDraft = {
        gradeLevel: prefs.gradeLevel,
        dailyGoal: Number(prefs.dailyGoal) || 10,
        includeWords: prefs.includeWords !== false,
        includePhrases: prefs.includePhrases !== false,
        includePhrasalVerbs: prefs.includePhrasalVerbs !== false
      };
    }
    return onboardingDraft;
  }
  function nameEntry(ctx) {
    const prefs = store.prefs;
    const html = `<div class="onboarding-shell">
    <div class="center">
      <div class="brand">VocaBloom</div>
      <p class="brand-sub">\uBC18\uAC00\uC6CC\uC694! \uC774\uB984\uC744 \uC54C\uB824 \uC8FC\uC138\uC694</p>
      <p class="small muted">\uD568\uAED8 \uACF5\uBD80\uD560 \uCE90\uB9AD\uD130\uB97C \uACE8\uB77C \uC8FC\uC138\uC694</p>
    </div>
    <div class="name-cards mt-3">
      <button type="button" class="gender-card ${prefs.studentGender !== "MALE" ? "selected" : ""}" data-name-gender="FEMALE" aria-pressed="${prefs.studentGender !== "MALE"}">
        <img src="assets/illust_student.png" alt="\uC5EC\uD559\uC0DD \uCE90\uB9AD\uD130">
        <span class="gender-label">\uC5EC\uD559\uC0DD ${prefs.studentGender !== "MALE" ? icon("check", 15) : ""}</span>
      </button>
      <button type="button" class="gender-card ${prefs.studentGender === "MALE" ? "selected" : ""}" data-name-gender="MALE" aria-pressed="${prefs.studentGender === "MALE"}">
        <img src="assets/illust_student_male.png" alt="\uB0A8\uD559\uC0DD \uCE90\uB9AD\uD130">
        <span class="gender-label">\uB0A8\uD559\uC0DD ${prefs.studentGender === "MALE" ? icon("check", 15) : ""}</span>
      </button>
    </div>
    <div class="card mt-3">
      <div class="field">
        <label for="name-input">\uC774\uB984\uD45C \xB7 \uC774\uB984</label>
        <input class="input" id="name-input" maxlength="20" placeholder="\uC608: \uC9C0\uC6B0" value="${escapeAttr(prefs.userName || "")}" autocomplete="nickname">
      </div>
      <div class="tiny muted mt-2">\uC774\uB984\uACFC \uCE90\uB9AD\uD130\uB294 \uD559\uC2B5\uD1B5\uACC4 \uD654\uBA74\uC5D0\uC11C \uC5B8\uC81C\uB4E0 \uBC14\uAFC0 \uC218 \uC788\uC5B4\uC694.</div>
    </div>
    <button type="button" class="btn primary mt-3" id="name-start" ${prefs.userName ? "" : "disabled"}>${icon("sparkle", 18)}\uC2DC\uC791\uD558\uAE30</button>
    <p class="tiny muted center mt-2">\uC774\uB984\uC740 \uC774 \uAE30\uAE30\uC758 \uBE0C\uB77C\uC6B0\uC800\uC5D0\uB9CC \uC800\uC7A5\uB429\uB2C8\uB2E4.</p>
  </div>`;
    return {
      html,
      mount(root) {
        let gender = prefs.studentGender === "MALE" ? "MALE" : "FEMALE";
        const input = root.querySelector("#name-input");
        const start = root.querySelector("#name-start");
        const sync = () => {
          start.disabled = !input.value.trim();
          if (input.value.length > 20) input.value = input.value.slice(0, 20);
        };
        input.addEventListener("input", sync);
        input.addEventListener("keydown", (event) => {
          if (event.key === "Enter" && !start.disabled) start.click();
        });
        root.querySelectorAll("[data-name-gender]").forEach((button) => {
          button.addEventListener("click", () => {
            gender = button.dataset.nameGender;
            store.updatePrefs({ studentGender: gender });
            ctx.rerender();
          });
        });
        start.addEventListener("click", () => {
          const value = input.value.trim();
          if (!value) {
            toast("\uC774\uB984\uC744 \uC785\uB825\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
            return;
          }
          store.setUserName(value);
          store.updatePrefs({ studentGender: gender });
          ctx.navigate("#/onboarding", { replace: true });
        });
        setTimeout(() => {
          try {
            input.focus({ preventScroll: true });
          } catch {
          }
        }, 80);
      }
    };
  }
  function onboarding(ctx) {
    const draft = ensureOnboardingDraft();
    const canStart = draft.includeWords || draft.includePhrases || draft.includePhrasalVerbs;
    const html = `<div class="onboarding-shell">
    <div class="center">
      <div class="brand">VocaBloom</div>
      <p class="brand-sub">\uC624\uB298\uB3C4, \uB354 \uB113\uC740 \uC138\uC0C1\uC744 \uB9CC\uB098\uB294 \uB2E8\uC5B4</p>
      <p class="small muted">\uC911\xB7\uACE0\uB4F1\uD559\uC0DD\uC744 \uC704\uD55C \uAC00\uC7A5 \uC0B0\uB73B\uD55C \uC601\uC5B4 \uB2E8\uC5B4 \uD559\uC2B5 \uC571</p>
    </div>
    <img class="onboarding-hero" src="assets/illust_student.png" alt="">

    <section class="card">
      ${sectionHeader("\uD559\uB144", "\uD559\uC2B5\uD560 \uB2E8\uC5B4\uC758 \uAE30\uC900 \uD559\uB144\uC744 \uACE8\uB77C \uC8FC\uC138\uC694.")}
      <div class="chip-row mt-2">
        ${GRADES.map((item) => chip(item.label, draft.gradeLevel === item.code, `data-on-grade="${item.code}"`)).join("")}
      </div>
    </section>

    <section class="card mt-3">
      ${sectionHeader("\uD558\uB8E8 \uBAA9\uD45C", "\uD558\uB8E8\uC5D0 \uD480 \uBB38\uC81C \uC218\uC785\uB2C8\uB2E4. \uB098\uC911\uC5D0 \uBC14\uAFC0 \uC218 \uC788\uC5B4\uC694.")}
      <div class="chip-row mt-2">
        ${GOAL_OPTIONS.map((value) => chip(`${value}\uAC1C`, draft.dailyGoal === value, `data-on-goal="${value}"`)).join("")}
      </div>
    </section>

    <section class="card mt-3">
      ${sectionHeader("\uBB34\uC5C7\uC744 \uACF5\uBD80\uD560\uAE4C\uC694?", "\uC5EC\uB7EC \uAC1C\uB97C \uACE0\uB97C \uC218 \uC788\uC2B5\uB2C8\uB2E4.")}
      <label class="check-row"><input type="checkbox" data-on-type="includeWords" ${draft.includeWords ? "checked" : ""}><span>\uB2E8\uC5B4</span></label>
      <label class="check-row"><input type="checkbox" data-on-type="includePhrases" ${draft.includePhrases ? "checked" : ""}><span>\uC219\uC5B4</span></label>
      <label class="check-row"><input type="checkbox" data-on-type="includePhrasalVerbs" ${draft.includePhrasalVerbs ? "checked" : ""}><span>\uAD6C\uB3D9\uC0AC</span></label>
    </section>

    ${!canStart ? `<div class="mt-3">${infoBanner("\uD55C \uAC00\uC9C0 \uC774\uC0C1 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.", "warning")}</div>` : ""}
    <button type="button" class="btn primary mt-3" id="onboarding-start" ${canStart ? "" : "disabled"}>${icon("sparkle", 18)}\uC2DC\uC791\uD558\uAE30</button>
    <p class="tiny muted center mt-2">\uAE30\uBCF8 \uB2E8\uC5B4 \uB370\uC774\uD130\uB294 \uC571\uC5D0 \uD3EC\uD568\uB418\uC5B4 \uC788\uC5B4 \uC778\uD130\uB137 \uC5C6\uC774\uB3C4 \uD559\uC2B5\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.</p>
  </div>`;
    return {
      html,
      mount(root) {
        var _a;
        root.querySelectorAll("[data-on-grade]").forEach((button) => {
          button.addEventListener("click", () => {
            draft.gradeLevel = button.dataset.onGrade;
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-on-goal]").forEach((button) => {
          button.addEventListener("click", () => {
            draft.dailyGoal = Number(button.dataset.onGoal);
            ctx.rerender();
          });
        });
        root.querySelectorAll("[data-on-type]").forEach((input) => {
          input.addEventListener("change", () => {
            const key = input.dataset.onType;
            const next = {
              includeWords: draft.includeWords,
              includePhrases: draft.includePhrases,
              includePhrasalVerbs: draft.includePhrasalVerbs,
              [key]: input.checked
            };
            if (!next.includeWords && !next.includePhrases && !next.includePhrasalVerbs) {
              input.checked = true;
              toast("\uD55C \uAC00\uC9C0 \uC774\uC0C1 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
              return;
            }
            draft[key] = input.checked;
            ctx.rerender();
          });
        });
        (_a = root.querySelector("#onboarding-start")) == null ? void 0 : _a.addEventListener("click", () => {
          if (!(draft.includeWords || draft.includePhrases || draft.includePhrasalVerbs)) {
            toast("\uD55C \uAC00\uC9C0 \uC774\uC0C1 \uC120\uD0DD\uD574 \uC8FC\uC138\uC694.", "warning", "warn");
            return;
          }
          store.updatePrefs({
            gradeLevel: draft.gradeLevel,
            dailyGoal: draft.dailyGoal,
            includeWords: draft.includeWords,
            includePhrases: draft.includePhrases,
            includePhrasalVerbs: draft.includePhrasalVerbs,
            onboardingCompleted: true
          });
          onboardingDraft = null;
          toast("VocaBloom\uC5D0 \uC624\uC2E0 \uAC83\uC744 \uD658\uC601\uD574\uC694!", "success", "sparkle");
          ctx.navigate("#/home", { replace: true });
        });
      }
    };
  }
  function notFound(ctx) {
    return missingScreen(ctx, "\uD398\uC774\uC9C0\uB97C \uCC3E\uC744 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4", "\uC8FC\uC18C\uAC00 \uBC14\uB00C\uC5C8\uAC70\uB098 \uC874\uC7AC\uD558\uC9C0 \uC54A\uB294 \uD654\uBA74\uC785\uB2C8\uB2E4.", "#/home");
  }
  var screens = {
    home,
    library,
    test,
    profile,
    deck,
    word,
    quiz,
    flashcard,
    result,
    "wrong-notes": wrongNotes,
    "word-edit": wordEdit,
    "deck-edit": deckEdit,
    nameEntry,
    onboarding,
    notFound
  };

  // js/app.js
  var app = document.getElementById("app");
  var VERSION = "1.0.0";
  var NAV_ITEMS = [
    { key: "home", label: "\uD648", icon: "home", href: "#/home" },
    { key: "library", label: "\uB2E8\uC5B4\uC7A5", icon: "book", href: "#/library" },
    { key: "test", label: "\uD14C\uC2A4\uD2B8", icon: "test", href: "#/test" },
    { key: "profile", label: "\uD559\uC2B5\uD1B5\uACC4", icon: "chart", href: "#/profile" }
  ];
  var TITLES = {
    home: "\uD648",
    library: "\uB2E8\uC5B4\uC7A5",
    test: "\uD14C\uC2A4\uD2B8",
    profile: "\uD559\uC2B5\uD1B5\uACC4",
    deck: "\uB2E8\uC5B4\uC7A5",
    word: "\uB2E8\uC5B4 \uC0C1\uC138",
    quiz: "\uD655\uC778 \uD14C\uC2A4\uD2B8",
    flashcard: "\uD50C\uB798\uC2DC\uCE74\uB4DC",
    result: "\uD559\uC2B5 \uACB0\uACFC",
    "wrong-notes": "\uC624\uB2F5\uB178\uD2B8",
    "word-edit": "\uB2E8\uC5B4 \uD3B8\uC9D1",
    "deck-edit": "\uB2E8\uC5B4\uC7A5 \uD3B8\uC9D1",
    nameEntry: "\uC774\uB984 \uB4F1\uB85D",
    onboarding: "\uCD08\uAE30 \uC124\uC815",
    notFound: "\uC548\uB0B4"
  };
  var ready = false;
  var rendering = false;
  var lastHash = "";
  function parseRoute() {
    let raw = location.hash || "#/home";
    if (raw === "#" || raw === "#/") raw = "#/home";
    const body = raw.replace(/^#\/?/, "");
    const [pathPart = "", queryPart = ""] = body.split("?");
    const parts = pathPart.split("/").filter(Boolean).map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    });
    const name = parts.shift() || "home";
    let query;
    try {
      query = new URLSearchParams(queryPart);
    } catch {
      query = new URLSearchParams();
    }
    return { name, params: parts, query, hash: `#/${[name, ...parts.map((part) => encodeURIComponent(part))].join("/")}` };
  }
  function navigate(path, options = {}) {
    const target = String(path || "#/home").startsWith("#") ? String(path || "#/home") : `#/${path}`;
    if (options.replace) {
      if (location.hash !== target) history.replaceState(null, "", target);
      render();
      return;
    }
    if (location.hash === target) {
      render();
      return;
    }
    location.hash = target;
  }
  function back() {
    if (history.length > 1) history.back();
    else navigate("#/home", { replace: true });
  }
  function navKeyFor(name) {
    if (name === "deck" || name === "word" || name === "word-edit" || name === "deck-edit") return "library";
    if (name === "quiz" || name === "flashcard") return "test";
    if (name === "wrong-notes" || name === "result") return name === "result" ? "" : "profile";
    return name;
  }
  function navMarkup(active, rail = false) {
    return NAV_ITEMS.map((item) => {
      const selected = active === item.key;
      if (rail) {
        return `<button type="button" class="rail-item ${selected ? "selected" : ""}" data-go="${item.href}" aria-current="${selected ? "page" : "false"}">
        <span class="ico">${icon(item.icon, 21)}</span><span>${item.label}</span>
      </button>`;
      }
      return `<button type="button" class="nav-item ${selected ? "selected" : ""}" data-go="${item.href}" aria-current="${selected ? "page" : "false"}">
      <span class="ico">${icon(item.icon, 21)}</span><span>${item.label}</span>
    </button>`;
    }).join("");
  }
  function shellMarkup(content, active) {
    return `<div class="shell">
    <aside class="rail" aria-label="\uC8FC \uBA54\uB274">
      <img class="rail-logo" src="assets/icon-192.png" alt="VocaBloom">
      ${navMarkup(active, true)}
      <div class="rail-spacer"></div>
      <div class="rail-version">v${VERSION}</div>
    </aside>
    <div class="main-shell">
      <main class="main-content" id="main-content">${content}</main>
      <nav class="bottom-nav" aria-label="\uC8FC \uBA54\uB274">${navMarkup(active, false)}</nav>
    </div>
  </div>`;
  }
  function gateRoute(route) {
    if (!store.prefs.userName) return { name: "nameEntry", params: [], query: route.query, hash: "#/name-entry", gated: true };
    if (!store.prefs.onboardingCompleted) return { name: "onboarding", params: [], query: route.query, hash: "#/onboarding", gated: true };
    return route;
  }
  function makeContext(route) {
    return {
      params: route.params,
      query: route.query,
      route,
      navigate,
      back,
      rerender(options = {}) {
        render({ preserveScroll: Boolean(options.preserveScroll), focus: options.preserveFocus || null });
      }
    };
  }
  function errorPage(error) {
    const message = (error == null ? void 0 : error.message) || "\uC54C \uC218 \uC5C6\uB294 \uC624\uB958\uAC00 \uBC1C\uC0DD\uD588\uC2B5\uB2C8\uB2E4.";
    return {
      html: `<div class="page focused">
      <div class="card error-card">
        <div class="error-ico">${icon("warn", 34)}</div>
        <h1 class="page-title">\uC571\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4</h1>
        <p class="page-sub">${escapeHtml(message)}</p>
        <button type="button" class="btn primary mt-3" id="error-retry">\uB2E4\uC2DC \uC2DC\uB3C4</button>
        <button type="button" class="btn secondary mt-2" id="error-reset">\uC800\uC7A5\uB41C \uC124\uC815 \uCD08\uAE30\uD654</button>
        <p class="tiny muted mt-2">\uB2E8\uC5B4 \uB370\uC774\uD130 \uD30C\uC77C\uC740 data/vocabulary.json \uC785\uB2C8\uB2E4. GitHub Pages\uC5D0\uC11C index.html\uACFC \uAC19\uC740 \uC704\uCE58\uC5D0 \uC788\uB294\uC9C0 \uD655\uC778\uD574 \uC8FC\uC138\uC694.</p>
      </div>
    </div>`,
      mount(root) {
        var _a, _b;
        (_a = root.querySelector("#error-retry")) == null ? void 0 : _a.addEventListener("click", () => boot());
        (_b = root.querySelector("#error-reset")) == null ? void 0 : _b.addEventListener("click", () => {
          try {
            localStorage.removeItem("vocabloom.web.state.v1");
          } catch {
          }
          boot();
        });
      }
    };
  }
  function loadingPage(message = "\uD559\uC2B5 \uB370\uC774\uD130\uB97C \uC900\uBE44\uD558\uB294 \uC911\u2026") {
    return {
      html: `<div class="page focused"><div class="card center loading-card">
      <img class="boot-logo" src="assets/icon-192.png" alt="">
      <div class="boot-text mt-2">${escapeHtml(message)}</div>
      <div class="boot-bar mt-2"><span></span></div>
    </div></div>`,
      mount() {
      }
    };
  }
  function render(options = {}) {
    var _a;
    if (!ready || rendering) return;
    rendering = true;
    const scroll = options.preserveScroll ? window.scrollY : 0;
    const parsed = parseRoute();
    const route = gateRoute(parsed);
    if (route.gated) {
      const target = route.hash;
      if (location.hash !== target) history.replaceState(null, "", target);
    }
    const screenName = route.name;
    const screen = screens[screenName] || screens.notFound;
    const ctx = makeContext(route);
    let output;
    try {
      output = screen(ctx);
    } catch (error) {
      console.error(error);
      output = errorPage(error);
    }
    const shellless = ["nameEntry", "onboarding"].includes(screenName);
    const active = navKeyFor(screenName);
    const content = (output == null ? void 0 : output.html) || "";
    app.innerHTML = shellless ? content : shellMarkup(content, active);
    document.body.classList.toggle("screen-onboarding", shellless);
    document.title = `${TITLES[screenName] || "VocaBloom"} \xB7 VocaBloom`;
    if (route.hash !== lastHash) {
      stopSpeaking();
      lastHash = route.hash;
    }
    try {
      (_a = output == null ? void 0 : output.mount) == null ? void 0 : _a.call(output, app);
    } catch (error) {
      console.error(error);
      toast("\uD654\uBA74\uC744 \uD45C\uC2DC\uD558\uB294 \uC911 \uBB38\uC81C\uAC00 \uC0DD\uACBC\uC2B5\uB2C8\uB2E4.", "warning", "warn");
    }
    requestAnimationFrame(() => {
      window.scrollTo({ top: scroll, behavior: "auto" });
      if (options.focus) {
        const target = app.querySelector(options.focus);
        if (target) {
          try {
            target.focus({ preventScroll: true });
          } catch {
          }
          if (typeof target.setSelectionRange === "function" && target.value != null) {
            const end = target.value.length;
            try {
              target.setSelectionRange(end, end);
            } catch {
            }
          }
        }
      }
    });
    rendering = false;
  }
  function bindGlobalActions() {
    document.addEventListener("click", (event) => {
      const action = event.target.closest("[data-speak],[data-fav],[data-back]");
      if (action) {
        if (action.hasAttribute("data-speak")) {
          event.preventDefault();
          event.stopPropagation();
          speak(action.getAttribute("data-speak"));
          return;
        }
        if (action.hasAttribute("data-fav")) {
          event.preventDefault();
          event.stopPropagation();
          const id = action.getAttribute("data-fav");
          const added = store.toggleFavorite(id);
          if (action.isConnected) {
            action.classList.toggle("off", !added);
            action.setAttribute("aria-pressed", String(added));
            action.setAttribute("aria-label", added ? "\uC990\uACA8\uCC3E\uAE30 \uD574\uC81C" : "\uC990\uACA8\uCC3E\uAE30 \uCD94\uAC00");
          }
          if (added) toast("\uC990\uACA8\uCC3E\uAE30\uC5D0 \uCD94\uAC00\uD588\uC5B4\uC694.", "success", "heart");
          render({ preserveScroll: true });
          return;
        }
        if (action.hasAttribute("data-back")) {
          event.preventDefault();
          event.stopPropagation();
          back();
          return;
        }
      }
      const go = event.target.closest("[data-go]");
      if (!go) return;
      const inner = event.target.closest("button,a,input,select,textarea,label");
      if (inner && inner !== go) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      navigate(go.getAttribute("data-go"));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const target = event.target.closest('[data-go][role="button"]');
      if (!target || target.tagName === "BUTTON" || target.tagName === "A") return;
      event.preventDefault();
      navigate(target.getAttribute("data-go"));
    });
    window.addEventListener("hashchange", () => render());
  }
  async function boot() {
    ready = false;
    app.innerHTML = loadingPage().html;
    try {
      await store.init();
      ready = true;
      startReminderLoop();
      render();
      registerServiceWorker();
    } catch (error) {
      console.error(error);
      ready = true;
      const page = errorPage(error);
      app.innerHTML = page.html;
      page.mount(app);
    }
  }
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((error) => {
        console.warn("Service worker registration failed", error);
      });
    });
  }
  bindGlobalActions();
  boot();
})();
