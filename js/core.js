/* Shared constants, formatting helpers and inline icons. */

export const GRADES = [
  { code: 'M1', label: '중1', year: 7 },
  { code: 'M2', label: '중2', year: 8 },
  { code: 'M3', label: '중3', year: 9 },
  { code: 'H1', label: '고1', year: 10 },
  { code: 'H2', label: '고2', year: 11 },
  { code: 'H3', label: '고3', year: 12 }
];

export const TYPES = [
  { code: 'WORD', label: '단어' },
  { code: 'PHRASE', label: '숙어' },
  { code: 'PHRASAL_VERB', label: '구동사' }
];

export const LEVELS = [
  { code: 'BASIC', label: '기초' },
  { code: 'STANDARD', label: '표준' },
  { code: 'ADVANCED', label: '심화' }
];

export const STATUSES = {
  NEW: { code: 'NEW', label: '새 단어' },
  LEARNING: { code: 'LEARNING', label: '학습 중' },
  REVIEW: { code: 'REVIEW', label: '복습 중' },
  MASTERED: { code: 'MASTERED', label: '암기 완료' }
};

export const MODES = {
  DAILY: { code: 'DAILY', label: '오늘의 학습' },
  REVIEW: { code: 'REVIEW', label: '복습' },
  WRONG_NOTE: { code: 'WRONG_NOTE', label: '오답 다시 풀기' },
  DECK: { code: 'DECK', label: '단어장 학습' },
  FLASHCARD: { code: 'FLASHCARD', label: '플래시카드' }
};

export const QUESTION_TYPES = {
  FLASHCARD: { code: 'FLASHCARD', label: '플래시카드' },
  CHOICE_EN_TO_KO: { code: 'CHOICE_EN_TO_KO', label: '영어 → 한글' },
  CHOICE_KO_TO_EN: { code: 'CHOICE_KO_TO_EN', label: '한글 → 영어' },
  TYPING_EN: { code: 'TYPING_EN', label: '직접 입력' }
};

export const GOAL_OPTIONS = [5, 10, 15, 20];
export const NEW_LIMIT_OPTIONS = [5, 10, 15, 20, 30];
export const MAX_NAME_LENGTH = 20;
export const MAX_QUERY_LENGTH = 80;
export const MAX_ANSWER_LENGTH = 80;
export const MAX_LIST_ITEMS = 120;

export const REVIEW_DAYS = [1, 3, 7, 14, 30];
export const REVIEW_FROM_STEP = 2;
export const LAPSE_DELAY_MINUTES = 10;
export const REVIEW_FLOOD_FACTOR = 2;

export const STORAGE_KEY = 'vocabloom.web.state.v1';
export const SEED_VERSION = 8;

export const BUILTIN_DECK_DEFS = [
  { key: 'builtin:grade:M1', name: '중1 단어', description: '중1 수준의 기본 단어 모음입니다.', grade: 'M1', type: 'WORD', order: 0, tone: 'tint-lavender' },
  { key: 'builtin:grade:M2', name: '중2 단어', description: '중2 수준의 기본 단어 모음입니다.', grade: 'M2', type: 'WORD', order: 1, tone: 'tint-mint' },
  { key: 'builtin:grade:M3', name: '중3 단어', description: '중3 수준의 기본 단어 모음입니다.', grade: 'M3', type: 'WORD', order: 2, tone: 'tint-pink' },
  { key: 'builtin:type:PHRASE', name: '숙어 모음', description: '두 단어 이상이 함께 쓰여 특별한 뜻을 만드는 표현입니다.', grade: null, type: 'PHRASE', order: 4, tone: 'tint-sky' },
  { key: 'builtin:theme:ly_s', name: '-ly,-s 혼동어휘', description: '-ly/-s가 붙어 뜻이 달라지는 단어를 짝으로 익힙니다.', grade: null, type: 'WORD', theme: 'ly_s', order: 5, tone: 'tint-peach' },
  { key: 'builtin:theme:affix', name: '접사 혼동어휘', description: '접사에 따라 뜻이 달라지는 단어를 함께 익힙니다.', grade: null, type: 'WORD', theme: 'affix', order: 6, tone: 'tint-lemon' },
  { key: 'builtin:theme:spelling', name: '철자 혼동어휘', description: '철자가 비슷해 헷갈리는 단어를 함께 익힙니다.', grade: null, type: 'WORD', theme: 'spelling', order: 7, tone: 'tint-aqua' },
  { key: 'builtin:grade:H1', name: '고1 단어', description: '고1 수준의 기본 단어 모음입니다.', grade: 'H1', type: 'WORD', order: 8, tone: 'tint-lavender' },
  { key: 'builtin:grade:H2', name: '고2 단어', description: '고2 수준의 기본 단어 모음입니다.', grade: 'H2', type: 'WORD', order: 9, tone: 'tint-mint' },
  { key: 'builtin:grade:H3', name: '고3 단어', description: '고3 수준의 기본 단어 모음입니다.', grade: 'H3', type: 'WORD', order: 10, tone: 'tint-pink' },
  { key: 'builtin:type:PHRASAL_VERB', name: '구동사 모음', description: '동사와 전치사·부사가 결합해 새 뜻을 만드는 표현입니다.', grade: null, type: 'PHRASAL_VERB', order: 3, tone: 'tint-violet' }
];

/* ------------------------------------------------------------- strings */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

export function grade(code) {
  return GRADES.find((g) => g.code === code) || GRADES[0];
}
export function gradeLabel(code) { return grade(code).label; }
export function schoolYear(code) { return grade(code).year; }
export function typeLabel(code) { return (TYPES.find((t) => t.code === code) || TYPES[0]).label; }
export function levelLabel(code) { return (LEVELS.find((l) => l.code === code) || LEVELS[1]).label; }
export function levelOrdinal(code) { return Math.max(0, LEVELS.findIndex((l) => l.code === code)); }
export function statusLabel(code) { return (STATUSES[code] || STATUSES.NEW).label; }
export function modeLabel(code) { return (MODES[code] || MODES.DAILY).label; }
export function questionTypeLabel(code) { return (QUESTION_TYPES[code] || QUESTION_TYPES.CHOICE_EN_TO_KO).label; }
export function percent(correct, total) { return total <= 0 ? 0 : Math.round((correct * 100) / total); }

export function modeOrderLabel(mode) {
  return MODES[mode]?.label || '학습';
}

/* ------------------------------------------------------------- normaliser */
const EDGE_PUNCTUATION = new Set([
  ' ', '.', ',', '!', '?', ';', ':', '"', "'", '(', ')', '[', ']', '{', '}',
  '<', '>', '“', '”', '‘', '’', '…', '·', '~', '—', '–'
]);

export function normalize(raw) {
  if (raw == null) return '';
  let value = String(raw).trim();
  if (!value) return '';
  value = value
    .replace(/\u2018/g, "'")
    .replace(/\u2019/g, "'")
    .replace(/\u02BC/g, "'")
    .replace(/\u02BB/g, "'")
    .replace(/`/g, "'")
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/\u3000/g, ' ');
  value = value.replace(/\s+/g, ' ');
  value = value.toLowerCase();
  let start = 0;
  let end = value.length;
  while (start < end && EDGE_PUNCTUATION.has(value[start])) start++;
  while (end > start && EDGE_PUNCTUATION.has(value[end - 1])) end--;
  value = value.slice(start, end);
  return value.replace(/\s+/g, ' ').trim();
}

export function looseKey(raw) {
  return normalize(raw).replace(/\s+/g, '');
}

/* ------------------------------------------------------------- date helpers */
export function startOfDay(ms = Date.now()) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
export function endOfDay(ms = Date.now()) {
  const d = new Date(ms);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return d.getTime();
}
export function dayKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function relativeLabel(fromMillis, nowMillis = Date.now()) {
  const diff = Math.max(0, nowMillis - fromMillis);
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  if (days < 30) return `${days}일 전`;
  return `${Math.floor(days / 30)}개월 전`;
}
export function dueLabel(dueAt, now = Date.now()) {
  if (!dueAt) return '예정 없음';
  const diff = dueAt - now;
  if (diff <= 0) return '지금 복습';
  const minutes = Math.ceil(diff / 60000);
  if (minutes < 60) return `${minutes}분 후`;
  const hours = Math.ceil(diff / 3600000);
  if (hours < 24) return `${hours}시간 후`;
  return `${Math.ceil(diff / 86400000)}일 후`;
}
export function todayLabel(ms = Date.now()) {
  const d = new Date(ms);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/* ------------------------------------------------------------- misc */
export function uid(prefix = 'u') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
export function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
export function round1(n) { return Math.round(n * 10) / 10; }

/** Simple deterministic string hash used only for visual variety. */
export function hashString(text) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

/* ------------------------------------------------------------- icons */
const PATHS = {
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

export function icon(name, size = 20, extraClass = '') {
  const path = PATHS[name] || PATHS.info;
  return `<svg class="ico ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

export function logo(size = 52) {
  return `<img src="assets/icon-192.png" width="${size}" height="${size}" alt="VocaBloom" style="border-radius:${Math.round(size * .28)}px">`;
}
