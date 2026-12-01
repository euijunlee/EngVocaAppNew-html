/* Persistence + study engine. Mirrors the Android domain rules closely. */
import {
  BUILTIN_DECK_DEFS, GOAL_OPTIONS, LAPSE_DELAY_MINUTES, MAX_NAME_LENGTH, MAX_QUERY_LENGTH,
  REVIEW_DAYS, REVIEW_FLOOD_FACTOR, REVIEW_FROM_STEP, SEED_VERSION, STORAGE_KEY,
  clamp, dayKey, endOfDay, grade, levelOrdinal, looseKey, modeLabel, normalize, percent,
  schoolYear, startOfDay, statusLabel, typeLabel, uid
} from './core.js';

const GRADED_CYCLE = ['CHOICE_EN_TO_KO', 'CHOICE_KO_TO_EN', 'TYPING_EN'];
const CHOICE_COUNT = 4;
const MAX_ANSWER_LENGTH = 80;

function defaultState() {
  return {
    version: 1,
    prefs: {
      onboardingCompleted: false,
      userName: '',
      studentGender: 'FEMALE',
      gradeLevel: 'M1',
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
        1: '20:00', 2: '20:00', 3: '20:00', 4: '20:00',
        5: '20:00', 6: '20:00', 7: '20:00'
      },
      reminderLastFiredDay: '',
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
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    version: 1,
    prefs: { ...base.prefs, ...(raw.prefs || {}) },
    progress: raw.progress || {},
    answers: Array.isArray(raw.answers) ? raw.answers : [],
    sessions: Array.isArray(raw.sessions) ? raw.sessions : [],
    favorites: Array.isArray(raw.favorites) ? raw.favorites : [],
    userWords: Array.isArray(raw.userWords) ? raw.userWords : [],
    userDecks: Array.isArray(raw.userDecks) ? raw.userDecks : [],
    senseOverrides: raw.senseOverrides || {},
    ui: { ...base.ui, ...(raw.ui || {}) },
    nextSessionId: Number(raw.nextSessionId) || 1,
    nextAnswerId: Number(raw.nextAnswerId) || 1
  };
}

class Store {
  constructor() {
    this.data = null;
    this.entries = [];
    this.userEntries = [];
    this.allWords = [];
    this.byId = new Map();
    this.decks = [];
    this.builtInById = new Map();
    this.state = defaultState();
    this.version = 0;
    this.questionCache = null;
    this.indexCache = null;
    this.listeners = new Set();
    this.lastSaveError = null;
  }

  async init() {
    if (globalThis.__VOCABLOOM_DATA__) {
      this.data = globalThis.__VOCABLOOM_DATA__;
    } else {
      const response = await fetch('./data/vocabulary.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error(`단어 데이터를 불러오지 못했습니다 (${response.status})`);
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
      term: String(raw.term || ''),
      meaning: String(raw.meaning || ''),
      type: raw.type || 'WORD',
      grade: raw.grade || 'M1',
      level: raw.level || 'STANDARD',
      pos: raw.pos || '',
      ipa: raw.ipa || '',
      example: raw.example || '',
      exampleKo: raw.exampleKo || '',
      source: raw.source || 'BUNDLED_SAMPLE',
      order: Number.isFinite(raw.order) ? raw.order : index,
      senses: Array.isArray(raw.senses) ? raw.senses : [],
      n: index + 1,
      isUser: false
    };
  }

  loadState() {
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch {
      raw = null;
    }
    this.state = mergedState(raw);
    const legacyTime = `${String(this.state.prefs.dailyReminderHour ?? 20).padStart(2, '0')}:${String(this.state.prefs.dailyReminderMinute ?? 0).padStart(2, '0')}`;
    const legacyDays = Array.isArray(this.state.prefs.reminderDays) ? this.state.prefs.reminderDays : [1, 2, 3, 4, 5, 6, 7];
    const savedSchedule = raw?.prefs?.reminderSchedule;
    const validTime = (value) => typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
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
    this.state.prefs.dailyGoal = GOAL_OPTIONS.includes(Number(this.state.prefs.dailyGoal))
      ? Number(this.state.prefs.dailyGoal) : 10;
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
      try { fn(this); } catch { /* keep the app alive */ }
    });
  }

  /* ------------------------------------------------------------ words */
  rebuildWords() {
    this.userEntries = this.state.userWords.map((word, index) => ({
      ...word,
      id: String(word.id),
      isUser: true,
      senses: Array.isArray(word.senses) ? word.senses : [],
      n: 100000 + index
    }));
    this.allWords = [...this.entries, ...this.userEntries];
    this.byId = new Map(this.allWords.map((word) => [word.id, word]));
    this.version += 1;
    this.questionCache = null;
    this.indexCache = null;
    this.buildDecks();
  }

  buildDecks() {
    const themes = this.data?.themes || {};
    const builtIns = BUILTIN_DECK_DEFS.map((def) => {
      let ids = [];
      if (def.grade) {
        ids = this.entries
          .filter((word) => word.type === 'WORD' && word.grade === def.grade)
          .sort((a, b) => (a.order - b.order) || a.term.toLowerCase().localeCompare(b.term.toLowerCase()) || a.n - b.n)
          .map((word) => word.id);
      } else if (def.theme) {
        const terms = new Set((themes[def.theme] || []).map((term) => normalize(term)));
        ids = this.entries
          .filter((word) => terms.has(normalize(word.term)))
          .sort((a, b) => (a.order - b.order) || a.n - b.n)
          .map((word) => word.id);
      } else if (def.type) {
        ids = this.entries.filter((word) => word.type === def.type).map((word) => word.id);
      }
      return {
        id: def.key,
        builtInKey: def.key,
        name: def.name,
        description: def.description,
        type: 'BUILT_IN',
        gradeLevel: def.grade || null,
        vocabularyType: def.type || null,
        words: ids,
        vocabCount: ids.length,
        order: def.order,
        tone: def.tone
      };
    });
    const userDecks = this.state.userDecks.map((deck) => ({
      id: String(deck.id),
      name: deck.name,
      description: deck.description || '',
      type: 'USER',
      gradeLevel: null,
      vocabularyType: null,
      words: (deck.wordIds || []).filter((id) => this.byId.has(String(id))).map(String),
      vocabCount: (deck.wordIds || []).filter((id) => this.byId.has(String(id))).length,
      createdAt: deck.createdAt,
      updatedAt: deck.updatedAt,
      tone: 'tint-mint'
    }));
    this.decks = [...userDecks, ...builtIns];
    this.builtInById = new Map(builtIns.map((deck) => [deck.id, deck]));
  }

  getWord(id) { return this.byId.get(String(id)) || null; }

  allWordsSorted() {
    return [...this.allWords].sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase()) || a.n - b.n);
  }

  userWordLimitReached() { return false; }

  createUserWord(fields) {
    const id = `user:${uid('w')}`;
    const term = String(fields.term || '').trim();
    const meaning = String(fields.meaning || '').trim();
    const now = Date.now();
    const word = {
      id,
      term,
      meaning,
      type: fields.type || 'WORD',
      grade: fields.grade || 'M1',
      level: fields.level || 'STANDARD',
      pos: fields.pos || '',
      ipa: fields.ipa || '',
      example: fields.example || '',
      exampleKo: fields.exampleKo || '',
      source: 'USER_CREATED',
      order: 900000 + this.state.userWords.length,
      createdAt: now,
      senses: [{
        key: `user:${id}:original`,
        pos: fields.pos || '',
        meaning,
        stage: 'UNCLASSIFIED',
        priority: 1,
        source: '내가 추가',
        verified: 'USER'
      }]
    };
    this.state.userWords.push(word);
    this.rebuildWords();
    this.save();
    this.emit();
    return this.getWord(id);
  }

  updateUserWord(id, fields) {
    const index = this.state.userWords.findIndex((word) => String(word.id) === String(id));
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
        stage: 'UNCLASSIFIED',
        priority: 1,
        source: '내가 추가',
        verified: 'USER'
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
    this.state.userWords = this.state.userWords.filter((word) => String(word.id) !== key);
    this.state.userDecks = this.state.userDecks.map((deck) => ({
      ...deck,
      wordIds: (deck.wordIds || []).filter((wordId) => String(wordId) !== key)
    }));
    this.state.favorites = this.state.favorites.filter((wordId) => String(wordId) !== key);
    delete this.state.senseOverrides[key];
    this.rebuildWords();
    this.save();
    this.emit();
    return true;
  }

  /* ------------------------------------------------------------ decks */
  getDeck(id) { return this.decks.find((deck) => deck.id === String(id)) || null; }

  getDeckWords(deck) {
    if (!deck) return [];
    if (deck.type === 'USER') return deck.words.map((id) => this.getWord(id)).filter(Boolean);
    if (deck.builtInKey?.startsWith('builtin:theme:')) return deck.words.map((id) => this.getWord(id)).filter(Boolean);
    if (deck.gradeLevel) {
      return deck.words.map((id) => this.getWord(id)).filter(Boolean);
    }
    return deck.words.map((id) => this.getWord(id)).filter(Boolean);
  }

  deckStats(deck) {
    const words = this.getDeckWords(deck);
    let mastered = 0;
    let started = 0;
    for (const word of words) {
      const progress = this.state.progress[word.id];
      if (!progress) continue;
      if (progress.status !== 'NEW') started += 1;
      if (progress.status === 'MASTERED') mastered += 1;
    }
    return {
      total: words.length,
      mastered,
      started,
      percent: words.length ? Math.round((mastered * 100) / words.length) : 0
    };
  }

  userDecks() { return this.decks.filter((deck) => deck.type === 'USER'); }
  builtInDecks() {
    return this.decks
      .filter((deck) => deck.type === 'BUILT_IN')
      .sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name));
  }

  createDeck(name, description) {
    const now = Date.now();
    const deck = {
      id: `deck:${uid('d')}`,
      name: String(name || '').trim(),
      description: String(description || '').trim(),
      wordIds: [],
      createdAt: now,
      updatedAt: now
    };
    this.state.userDecks.unshift(deck);
    this.rebuildWords();
    this.save();
    this.emit();
    return this.getDeck(deck.id);
  }

  updateDeck(id, name, description) {
    const deck = this.state.userDecks.find((item) => String(item.id) === String(id));
    if (!deck) return false;
    deck.name = String(name || deck.name).trim();
    deck.description = String(description || '').trim();
    deck.updatedAt = Date.now();
    this.rebuildWords();
    this.save();
    this.emit();
    return true;
  }

  deleteDeck(id) {
    const key = String(id);
    this.state.userDecks = this.state.userDecks.filter((deck) => String(deck.id) !== key);
    this.rebuildWords();
    this.save();
    this.emit();
    return true;
  }

  addWordToDeck(deckId, wordId) {
    const deck = this.state.userDecks.find((item) => String(item.id) === String(deckId));
    if (!deck || !this.byId.has(String(wordId))) return false;
    if (!deck.wordIds.includes(String(wordId))) deck.wordIds.push(String(wordId));
    deck.updatedAt = Date.now();
    this.rebuildWords();
    this.save();
    this.emit();
    return true;
  }

  removeWordFromDeck(deckId, wordId) {
    const deck = this.state.userDecks.find((item) => String(item.id) === String(deckId));
    if (!deck) return false;
    deck.wordIds = deck.wordIds.filter((id) => String(id) !== String(wordId));
    deck.updatedAt = Date.now();
    this.rebuildWords();
    this.save();
    this.emit();
    return true;
  }

  /* ------------------------------------------------------------ prefs */
  get prefs() { return this.state.prefs; }

  updatePrefs(patch) {
    this.state.prefs = { ...this.state.prefs, ...patch };
    this.state.prefs.gradeLevel = grade(this.state.prefs.gradeLevel).code;
    this.state.prefs.userName = String(this.state.prefs.userName || '').slice(0, MAX_NAME_LENGTH);
    this.save();
    this.emit();
  }

  setUserName(name) {
    const value = String(name || '').replace(/\n/g, ' ').trim().slice(0, MAX_NAME_LENGTH);
    if (!value) return false;
    this.updatePrefs({ userName: value });
    return true;
  }

  resetProfileOnboarding() {
    this.updatePrefs({ onboardingCompleted: false, userName: '', studentGender: 'FEMALE' });
  }

  activeTypes() {
    const prefs = this.state.prefs;
    const types = [];
    if (prefs.includeWords) types.push('WORD');
    if (prefs.includePhrases) types.push('PHRASE');
    if (prefs.includePhrasalVerbs) types.push('PHRASAL_VERB');
    return types.length ? types : ['WORD'];
  }

  studyGradeLevels() {
    const year = schoolYear(this.state.prefs.gradeLevel);
    return new Set(this.data?.meta?.grades?.filter((code) => schoolYear(code) <= year) || ['M1']);
  }

  /* ------------------------------------------------------------ favorites */
  isFavorite(id) { return this.state.favorites.includes(String(id)); }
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
  baseSenses(word) {
    if (word.senses && word.senses.length) return word.senses;
    return [{
      key: `${word.id}:original`,
      pos: word.pos || '',
      meaning: word.meaning,
      stage: 'UNCLASSIFIED',
      priority: 1,
      source: word.source === 'USER_CREATED' ? '내가 추가' : '기본 데이터',
      verified: word.source === 'USER_CREATED' ? 'USER' : 'PENDING'
    }];
  }

  getSenses(wordId) {
    const id = String(wordId);
    const word = this.getWord(id);
    if (!word) return [];
    if (this.state.senseOverrides[id]) {
      return this.state.senseOverrides[id].map((sense) => ({ ...sense }));
    }
    return this.baseSenses(word).map((sense, index) => ({
      ...sense,
      key: sense.key || `${id}:original:${index}`,
      origin: sense.origin || 'SEED',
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
    const word = this.getWord(id);
    if (!word) return null;
    if (!this.state.senseOverrides[id]) {
      this.state.senseOverrides[id] = this.baseSenses(word).map((sense, index) => ({
        ...sense,
        key: sense.key || `${id}:original:${index}`,
        origin: 'SEED',
        originalMeaning: sense.meaning,
        hidden: false,
        isModified: false,
        priority: Number(sense.priority) || index + 1
      }));
    }
    return this.state.senseOverrides[id];
  }

  hasSenseOverride(wordId) { return Boolean(this.state.senseOverrides[String(wordId)]); }

  saveSense(wordId, key, meaning, pos) {
    const id = String(wordId);
    const senses = this.ensureOverride(id);
    if (!senses) return false;
    const cleanMeaning = String(meaning || '').trim();
    const cleanPos = String(pos || '').trim();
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
        key: `user:${uid('sense')}`,
        pos: cleanPos,
        meaning: cleanMeaning,
        stage: 'UNCLASSIFIED',
        priority: maxPriority + 1,
        source: '내가 추가',
        verified: 'USER',
        origin: 'USER',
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
    if (sense.origin === 'USER') {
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

  mainMeaning(word) {
    const visible = this.visibleSenses(word.id);
    return visible[0]?.meaning || word.meaning;
  }

  /* ------------------------------------------------------------ stats */
  getProgress(wordId) { return this.state.progress[String(wordId)] || null; }

  isDue(progress, now = Date.now()) {
    return Boolean(progress && progress.dueAt && progress.dueAt <= now);
  }

  stats(now = Date.now()) {
    const progress = Object.values(this.state.progress);
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);
    const gradedToday = this.state.answers.filter((answer) =>
      answer.questionType !== 'FLASHCARD' && answer.answeredAt >= todayStart && answer.answeredAt < todayEnd
    );
    const correctToday = gradedToday.filter((answer) => answer.isCorrect).length;
    return {
      totalVocabulary: this.allWords.length,
      newCount: progress.filter((item) => item.status === 'NEW').length,
      learningCount: progress.filter((item) => item.status === 'LEARNING').length,
      reviewCount: progress.filter((item) => item.status === 'REVIEW').length,
      masteredCount: progress.filter((item) => item.status === 'MASTERED').length,
      dueNowCount: progress.filter((item) => item.status !== 'NEW' && this.isDue(item, now)).length,
      wrongNoteCount: this.wrongNoteEntries(now).length,
      studiedTodayCount: gradedToday.length,
      correctTodayCount: correctToday
    };
  }

  gradeProgress() {
    const list = this.data?.meta?.grades || ['M1', 'M2', 'M3', 'H1', 'H2', 'H3'];
    return list.map((code) => {
      const words = this.entries.filter((word) => word.type === 'WORD' && word.grade === code);
      const mastered = words.filter((word) => this.state.progress[word.id]?.status === 'MASTERED').length;
      return {
        grade: code,
        label: grade(code).label,
        total: words.length,
        mastered,
        percent: words.length ? Math.round((mastered * 100) / words.length) : 0
      };
    });
  }

  currentGradeProgress() {
    return this.gradeProgress().find((item) => item.grade === this.state.prefs.gradeLevel) || null;
  }

  gradeCompletion() {
    const progress = this.currentGradeProgress();
    if (!progress || progress.total <= 0 || progress.mastered < progress.total) return null;
    if ((this.state.prefs.acknowledgedGradeCompletions || []).includes(progress.grade)) return null;
    const grades = this.data?.meta?.grades || [];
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
      this.state.sessions
        .filter((session) => session.completed || session.answeredCount > 0)
        .map((session) => dayKey(session.startedAt))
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
    const mode = request.mode || 'DAILY';
    const prefs = this.state.prefs;
    const dailyGoal = clamp(Number(request.dailyGoal ?? prefs.dailyGoal) || 10, 1, 50);
    const dailyNewLimit = clamp(Number(request.dailyNewLimit ?? prefs.dailyNewLimit) || 10, 0, 100);
    const types = request.types == null ? this.activeTypes() : new Set(request.types);
    const gradeLevels = request.gradeLevels == null ? this.studyGradeLevels() : new Set(request.gradeLevels);
    const deckId = request.deckId || null;

    let pool;
    if (deckId) {
      const deck = this.getDeck(deckId);
      pool = this.getDeckWords(deck).filter((word) =>
        (!gradeLevels.size || gradeLevels.has(word.grade)) &&
        (!types.size || types.has(word.type))
      );
    } else {
      pool = this.allWords.filter((word) =>
        (!gradeLevels.size || gradeLevels.has(word.grade)) &&
        (!types.size || types.has(word.type))
      );
    }

    const progressByWord = new Map();
    for (const word of pool) {
      const progress = this.state.progress[word.id];
      if (progress) progressByWord.set(word.id, progress);
    }

    const reviewCap = Math.max(1, dailyGoal * REVIEW_FLOOD_FACTOR);
    let items = [];

    const dueItems = () => {
      return [...progressByWord.values()]
        .filter((progress) => progress.status !== 'NEW' && this.isDue(progress, now))
        .sort((a, b) => (a.dueAt ?? Number.MAX_SAFE_INTEGER) - (b.dueAt ?? Number.MAX_SAFE_INTEGER) ||
          this.compareWordIds(a.vocabularyId, b.vocabularyId))
        .slice(0, reviewCap)
        .map((progress) => {
          const word = this.byId.get(String(progress.vocabularyId));
          return word ? { word, isNew: false, progress } : null;
        })
        .filter(Boolean);
    };

    const newItems = (relaxQuota = false) => {
      const dueNow = [...progressByWord.values()].filter((progress) =>
        progress.status !== 'NEW' && this.isDue(progress, now)
      ).length;
      const goalSlotsLeft = Math.max(0, dailyGoal - dueNow);
      const learnedToday = Object.values(this.state.progress).filter((progress) =>
        progress.firstStudiedAt && progress.firstStudiedAt >= startOfDay(now) && progress.firstStudiedAt < endOfDay(now)
      ).length;
      // An explicitly chosen deck is its own study scope, so the global daily new
      // quota should not silently empty the deck. Flashcards also prefer showing
      // something over an empty session when the daily quota is already spent.
      const quotaLeft = relaxQuota ? dailyNewLimit : Math.max(0, dailyNewLimit - learnedToday);
      const target = Math.min(goalSlotsLeft, quotaLeft);
      if (target <= 0) return [];
      return pool
        .filter((word) => !progressByWord.has(word.id))
        .map((word) => ({ word, lower: word.term.toLowerCase() }))
        .sort((a, b) =>
          (schoolYear(b.word.grade) - schoolYear(a.word.grade)) ||
          (levelOrdinal(a.word.level) - levelOrdinal(b.word.level)) ||
          a.lower.localeCompare(b.lower) ||
          this.compareWordIds(a.word.id, b.word.id)
        )
        .slice(0, target)
        .map(({ word }) => ({ word, isNew: true, progress: null }));
    };

    if (mode === 'WRONG_NOTE') {
      const ids = this.wrongNoteIds();
      items = ids
        .map((id) => this.byId.get(String(id)))
        .filter((word) => word && pool.some((candidate) => candidate.id === word.id))
        .slice(0, reviewCap)
        .map((word) => ({ word, isNew: false, progress: this.state.progress[word.id] || null }));
    } else if (mode === 'REVIEW') {
      items = dueItems();
    } else {
      items = [...dueItems(), ...newItems(Boolean(deckId) || mode === 'FLASHCARD')];

      // A card review should never claim there is nothing to see merely because the
      // daily quota is used up. Fill the remaining slots with deck/available words.
      const wantsBrowse = mode === 'FLASHCARD' || (mode === 'DECK' && Boolean(deckId));
      if (wantsBrowse && items.length < Math.min(dailyGoal, pool.length)) {
        const seen = new Set(items.map((item) => item.word.id));
        const filler = pool
          .filter((word) => !seen.has(word.id))
          .slice(0, Math.min(dailyGoal, pool.length) - items.length)
          .map((word) => ({
            word,
            isNew: !progressByWord.has(word.id),
            progress: progressByWord.get(word.id) || null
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
    return (wordA?.n ?? 0) - (wordB?.n ?? 0);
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

  startSession({ mode = 'DAILY', dailyGoal, dailyNewLimit, types, gradeLevels, deckId, nowMillis } = {}) {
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
    return this.state.sessions
      .filter((session) => !session.completed && session.answeredCount < session.targetCount)
      .sort((a, b) => b.startedAt - a.startedAt)[0] || null;
  }

  recentSessions(limit = 5) {
    return this.state.sessions
      .filter((session) => session.completed || session.answeredCount > 0)
      .sort((a, b) => b.startedAt - a.startedAt)
      .slice(0, limit);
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
    const alreadyPromoted = current.lastPromotedSessionId != null &&
      Number(current.lastPromotedSessionId) === Number(sessionId);
    if (alreadyPromoted || !isFirstAnswerOfSession) return base;
    const maxStep = REVIEW_DAYS.length - 1;
    const nextStep = current.status === 'NEW' ? 0 : Math.min((current.stepIndex || 0) + 1, maxStep);
    const intervalDays = REVIEW_DAYS[nextStep];
    return {
      ...base,
      status: this.statusForStep(nextStep),
      stepIndex: nextStep,
      intervalDays,
      dueAt: now + intervalDays * 86400000,
      lastPromotedSessionId: sessionId,
      lapsedFromMastered: false
    };
  }

  scheduleIncorrect(progressBefore, wordId, now) {
    const current = progressBefore || this.initialProgress(wordId, now);
    const wasMastered = current.status === 'MASTERED';
    return {
      ...current,
      status: 'LEARNING',
      stepIndex: 0,
      intervalDays: REVIEW_DAYS[0],
      dueAt: now + LAPSE_DELAY_MINUTES * 60000,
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
      status: 'NEW',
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
    if (step >= REVIEW_DAYS.length - 1) return 'MASTERED';
    if (step >= REVIEW_FROM_STEP) return 'REVIEW';
    return 'LEARNING';
  }

  gradeAtSubmit(question, userAnswer, selectedIndex, flashcardKnown) {
    if (question.type === 'FLASHCARD') {
      return { isCorrect: flashcardKnown === true, normalizedUserAnswer: '', acceptedAnswers: [] };
    }
    if (question.type === 'CHOICE_EN_TO_KO' || question.type === 'CHOICE_KO_TO_EN') {
      return {
        isCorrect: Number(selectedIndex) === Number(question.correctChoiceIndex) && question.correctChoiceIndex >= 0,
        normalizedUserAnswer: String(selectedIndex ?? ''),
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
    const session = this.getSession(sessionId);
    if (!session) return { accepted: false, evaluation: null };
    const duplicate = this.state.answers.some((answer) =>
      Number(answer.sessionId) === Number(sessionId) &&
      String(answer.vocabularyId) === String(question.wordId) &&
      Number(answer.sequenceInSession) === Number(question.sequence)
    );
    if (duplicate) return { accepted: false, evaluation: null };

    const word = this.getWord(question.wordId);
    if (!word) return { accepted: false, evaluation: null };
    const progressBefore = this.getProgress(word.id);
    const wasNew = !progressBefore || progressBefore.status === 'NEW';
    const evaluation = this.gradeAtSubmit(question, userAnswer, selectedIndex, flashcardKnown);

    let progressAfter = progressBefore;
    if (question.type !== 'FLASHCARD') {
      const answeredBefore = this.state.answers.filter((answer) =>
        Number(answer.sessionId) === Number(sessionId) && String(answer.vocabularyId) === String(word.id)
      ).length;
      progressAfter = evaluation.isCorrect
        ? this.scheduleCorrect(progressBefore, word.id, sessionId, nowMillis, answeredBefore === 0)
        : this.scheduleIncorrect(progressBefore, word.id, nowMillis);
      this.state.progress[word.id] = progressAfter;
    }

    const canonicalAnswer = question.type === 'FLASHCARD'
      ? word.term
      : (question.choices?.length && question.correctChoiceIndex >= 0
        ? question.choices[question.correctChoiceIndex]
        : word.term);

    const record = {
      id: this.state.nextAnswerId++,
      sessionId: Number(sessionId),
      vocabularyId: String(word.id),
      questionType: question.type,
      userAnswer: userAnswer != null ? String(userAnswer) : (selectedIndex != null ? String(selectedIndex) : null),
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
      correctCount: refreshed?.correctCount || 0,
      answeredCount: refreshed?.answeredCount || 0
    };
  }

  /* ------------------------------------------------------------ quiz building */
  distractorIndex() {
    if (this.indexCache && this.indexCache.version === this.version) return this.indexCache;
    const entries = this.allWords.map((word) => ({
      word,
      keyEnToKo: normalize(word.meaning),
      keyKoToEn: normalize(word.term),
      partOfSpeech: word.pos || '',
      type: word.type,
      grade: word.grade,
      firstChar: word.term[0] || null,
      meaningLength: word.meaning.length
    }));
    const seenMeaning = new Set();
    const byMeaning = [];
    const seenTerm = new Set();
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
        const better = previous.score < score ||
          (previous.score === score && previous.entry.word.n > entry.word.n);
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
    const items = session.plan
      .map((ref) => {
        const word = this.getWord(ref.wordId);
        return word ? { word, isNew: Boolean(ref.isNew) } : null;
      })
      .filter(Boolean);

    const questions = [];
    if (session.mode === 'FLASHCARD') {
      items.forEach((item, sequence) => {
        questions.push({
          sessionId: session.id,
          wordId: item.word.id,
          vocabulary: item.word,
          type: 'FLASHCARD',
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
          if (type === 'CHOICE_EN_TO_KO' || type === 'CHOICE_KO_TO_EN') {
            const enToKo = type === 'CHOICE_EN_TO_KO';
            const options = this.distractors(item.word, enToKo);
            if (options.length >= CHOICE_COUNT - 1) {
              const correctText = enToKo ? item.word.meaning : item.word.term;
              const correctIndex = sequence % CHOICE_COUNT;
              const texts = options.map((word) => enToKo ? word.meaning : word.term);
              const choices = new Array(CHOICE_COUNT).fill('');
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
          } else if (type === 'TYPING_EN') {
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
      ...this.createSession(origin.mode, plan.map((ref) => ({ word: this.getWord(ref.wordId), isNew: ref.isNew })).filter((item) => item.word), now),
    };
    return session;
  }

  /* ------------------------------------------------------------ wrong notes */
  wrongNoteEntries(now = Date.now()) {
    const groups = new Map();
    for (const answer of this.state.answers) {
      if (answer.questionType === 'FLASHCARD') continue;
      const key = String(answer.vocabularyId);
      if (!groups.has(key)) {
        groups.set(key, { wordId: key, wrongCount: 0, correctCount: 0, lastAnsweredAt: 0, lastWasCorrect: false, _lastId: -1 });
      }
      const group = groups.get(key);
      if (!answer.isCorrect) group.wrongCount += 1;
      else group.correctCount += 1;
      if (answer.answeredAt > group.lastAnsweredAt ||
          (answer.answeredAt === group.lastAnsweredAt && Number(answer.id) > group._lastId)) {
        group.lastAnsweredAt = answer.answeredAt;
        group.lastWasCorrect = Boolean(answer.isCorrect);
        group._lastId = Number(answer.id);
      }
    }
    return [...groups.values()]
      .filter((group) => group.wrongCount > 0)
      .map((group) => {
        const vocabulary = this.getWord(group.wordId);
        return vocabulary ? { ...group, vocabulary } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.lastAnsweredAt - a.lastAnsweredAt);
  }

  wrongNoteIds() {
    return this.wrongNoteEntries().map((entry) => entry.vocabulary.id);
  }

  wrongCountFor(wordId) {
    return this.state.answers.filter((answer) =>
      String(answer.vocabularyId) === String(wordId) && !answer.isCorrect && answer.questionType !== 'FLASHCARD'
    ).length;
  }

  hintCountFor(wordId) {
    return this.state.answers.filter((answer) =>
      String(answer.vocabularyId) === String(wordId) && answer.userAnswer === 'hint'
    ).length;
  }

  /* ------------------------------------------------------------ session details */
  sessionDetails(sessionId) {
    const session = this.getSession(sessionId);
    if (!session) return null;
    const answers = this.sessionAnswers(sessionId);
    const correct = answers.filter((answer) => answer.isCorrect);
    const wrong = answers.filter((answer) => !answer.isCorrect);
    const seen = new Set();
    const wrongWords = [];
    for (const answer of wrong) {
      const id = String(answer.vocabularyId);
      if (seen.has(id)) continue;
      seen.add(id);
      const word = this.getWord(id);
      if (word) wrongWords.push(word);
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

  libraryWords({ tab = 0, gradeFilter = null, query = '' } = {}) {
    let words = tab === 2
      ? this.state.favorites.map((id) => this.getWord(id)).filter(Boolean)
      : this.allWords;
    if (gradeFilter) words = words.filter((word) => word.grade === gradeFilter);
    const key = looseKey(query);
    if (key) {
      words = words.filter((word) =>
        looseKey(word.term).includes(key) || looseKey(word.meaning).includes(key)
      );
    }
    return words;
  }

  searchWords(query, gradeFilter = null, limit = 120) {
    return this.libraryWords({ tab: 0, gradeFilter, query }).slice(0, limit);
  }

  totalWrongs() { return this.wrongNoteEntries().reduce((sum, entry) => sum + entry.wrongCount, 0); }

  statusCounts() {
    return {
      new: this.stats().newCount,
      learning: this.stats().learningCount,
      review: this.stats().reviewCount,
      mastered: this.stats().masteredCount
    };
  }

  seedInfo() {
    return this.data?.meta || { counts: { entries: this.allWords.length } };
  }

  async reloadSeed() {
    if (globalThis.__VOCABLOOM_DATA__) {
      this.data = globalThis.__VOCABLOOM_DATA__;
    } else {
      const response = await fetch('./data/vocabulary.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('데이터를 다시 불러오지 못했습니다.');
      this.data = await response.json();
    }
    this.entries = (this.data.entries || []).map((entry, index) => this.normalizeEntry(entry, index));
    this.rebuildWords();
    this.save();
    this.emit();
  }
}

export const store = new Store();

/* Re-export a few labels so screens can import from one place if useful. */
export { modeLabel, statusLabel, typeLabel };
