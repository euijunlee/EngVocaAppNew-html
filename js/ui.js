/* Shared UI helpers: toast, modal, TTS, notifications and HTML components. */
import {
  dayKey, dueLabel, escapeAttr, escapeHtml, icon, percent, relativeLabel,
  statusLabel, typeLabel, gradeLabel
} from './core.js';
import { store } from './store.js';

/* ===================================================================== toast */
let toastId = 0;

export function toast(message, kind = '', iconName = 'info', duration = 2800) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const node = document.createElement('div');
  node.className = `toast ${kind}`.trim();
  node.dataset.toastId = String(++toastId);
  node.innerHTML = `${icon(iconName, 18)}<div class="grow">${escapeHtml(message)}</div>`;
  root.appendChild(node);
  const remove = () => {
    node.style.opacity = '0';
    node.style.transform = 'translateY(6px)';
    setTimeout(() => node.remove(), 180);
  };
  node.addEventListener('click', remove);
  setTimeout(remove, Math.max(1200, duration));
}

/* ===================================================================== modal */
export function openModal({
  title = '',
  subtitle = '',
  body = '',
  actions = [],
  onClose = null,
  dismissible = true,
  className = '',
  iconName = null
} = {}) {
  const root = document.getElementById('modal-root');
  if (!root) return null;

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  const actionHtml = actions.map((action, index) => {
    const kind = action.kind || 'secondary';
    return `<button type="button" class="btn ${kind}" data-modal-action="${index}">${action.icon ? icon(action.icon, 17) : ''}${escapeHtml(action.label)}</button>`;
  }).join('');

  backdrop.innerHTML = `
    <div class="modal ${className}" role="dialog" aria-modal="true" aria-label="${escapeAttr(title || '대화상자')}">
      <div class="modal-head">
        <div class="row between">
          <div class="grow">
            <div class="modal-title">${iconName ? icon(iconName, 19) + ' ' : ''}${escapeHtml(title)}</div>
            ${subtitle ? `<div class="modal-subtitle">${escapeHtml(subtitle)}</div>` : ''}
          </div>
          ${dismissible ? `<button type="button" class="icon-btn" data-modal-close aria-label="닫기">${icon('close', 20)}</button>` : ''}
        </div>
      </div>
      <div class="modal-body">${body || ''}</div>
      ${actions.length ? `<div class="modal-actions">${actionHtml}</div>` : ''}
    </div>`;

  root.appendChild(backdrop);
  const modal = backdrop.querySelector('.modal');
  let closed = false;
  const close = (reason = 'close') => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey);
    backdrop.remove();
    if (typeof onClose === 'function') onClose(reason);
  };

  const onKey = (event) => {
    if (event.key === 'Escape' && dismissible) close('escape');
  };
  document.addEventListener('keydown', onKey);

  if (dismissible) {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) close('backdrop');
    });
    backdrop.querySelectorAll('[data-modal-close]').forEach((button) => {
      button.addEventListener('click', () => close('button'));
    });
  }

  backdrop.querySelectorAll('[data-modal-action]').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.modalAction);
      const action = actions[index];
      if (!action) return;
      let keepOpen = false;
      if (typeof action.onClick === 'function') {
        keepOpen = action.onClick({ close, modal, backdrop, button }) === false;
      }
      if (!keepOpen && action.close !== false) close(action.label || 'action');
    });
  });

  // Focus the first field when the dialog opens, but avoid scrolling the page.
  const focusTarget = modal.querySelector('input:not([type="hidden"]), textarea, select, button');
  if (focusTarget) setTimeout(() => { try { focusTarget.focus({ preventScroll: true }); } catch { /* ignored */ } }, 30);

  return { close, modal, backdrop, body: modal.querySelector('.modal-body') };
}

export function confirmDialog({
  title = '확인',
  message = '',
  confirmLabel = '확인',
  cancelLabel = '취소',
  danger = false,
  iconName = 'info'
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
        { label: cancelLabel, kind: 'secondary', onClick: () => settle(false) },
        { label: confirmLabel, kind: danger ? 'danger-solid' : 'primary', onClick: () => settle(true) }
      ],
      onClose: () => settle(false)
    });
    if (!dialog) settle(false);
  });
}

/* ===================================================================== TTS */
let voices = [];
let voicesLoaded = false;

function loadVoices() {
  if (!('speechSynthesis' in window)) return;
  const list = window.speechSynthesis.getVoices() || [];
  if (list.length) {
    voices = list;
    voicesLoaded = true;
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  try { window.speechSynthesis.addEventListener('voiceschanged', loadVoices); } catch { /* older safari */ }
}

export function ttsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
}

export function ttsProblem() {
  if (!ttsSupported()) return '이 브라우저에서는 음성 재생을 사용할 수 없습니다.';
  if (voicesLoaded && !voices.some((voice) => String(voice.lang || '').toLowerCase().startsWith('en'))) {
    return '영어 음성 데이터를 찾지 못했습니다. 기기 설정에서 영어 음성을 추가해 주세요.';
  }
  return null;
}

function englishVoice() {
  if (!voicesLoaded) loadVoices();
  const english = voices.filter((voice) => String(voice.lang || '').toLowerCase().startsWith('en'));
  if (!english.length) return null;
  return english.find((voice) => /en[-_]US/i.test(voice.lang) && voice.localService)
    || english.find((voice) => /en[-_]US/i.test(voice.lang))
    || english.find((voice) => /en[-_]GB/i.test(voice.lang))
    || english[0];
}

export function stopSpeaking() {
  if (ttsSupported()) {
    try { window.speechSynthesis.cancel(); } catch { /* ignored */ }
  }
}

/**
 * Reads English text aloud. Explicit calls (buttons) explain why nothing happened when
 * TTS is disabled, while automatic reads stay silent.
 */
export function speak(text, { explicit = true, rate = 0.92 } = {}) {
  const clean = String(text || '').trim();
  if (!clean) return;
  if (!store.prefs.ttsEnabled) {
    if (explicit) toast('발음 듣기가 꺼져 있습니다. 학습통계 > 발음 듣기에서 켜 주세요.', 'warning', 'volumeOff');
    return;
  }
  if (!ttsSupported()) {
    if (explicit) toast('이 브라우저에서는 음성 재생을 사용할 수 없습니다.', 'warning', 'volumeOff');
    return;
  }
  try {
    const utterance = new window.SpeechSynthesisUtterance(clean);
    const voice = englishVoice();
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang || 'en-US';
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = rate;
    utterance.pitch = 1;
    utterance.onerror = (event) => {
      if (explicit && event.error && event.error !== 'interrupted' && event.error !== 'canceled') {
        toast('음성을 재생하지 못했습니다.', 'warning', 'volumeOff');
      }
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    if (explicit) toast('음성을 재생하지 못했습니다.', 'warning', 'volumeOff');
  }
}

/* ===================================================================== notifications */
export function notificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission() {
  if (!notificationSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission() {
  if (!notificationSupported()) return 'unsupported';
  try {
    if (Notification.permission === 'granted') return 'granted';
    return await Notification.requestPermission();
  } catch {
    return 'unsupported';
  }
}

const REMINDER_TITLE = 'VocaBloom 🌸';
const REMINDER_MESSAGE = '오늘의 영어 단어 공부를 시작할 시간이에요!';
const REMINDER_WINDOW_MS = 10 * 60 * 1000;

async function fireNotification(title, body, { silentOnly = false, tagName = 'vocabloom-daily-reminder' } = {}) {
  if (notificationSupported() && Notification.permission === 'granted') {
    try {
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.showNotification(title, {
            body,
            icon: 'assets/icon-192.png',
            badge: 'assets/icon-192.png',
            tag: tagName,
            renotify: true
          });
          return;
        }
      }
      const note = new Notification(title, {
        body,
        icon: 'assets/icon-192.png',
        badge: 'assets/icon-192.png',
        tag: tagName,
        renotify: true
      });
      note.onclick = () => {
        try { window.focus(); } catch { /* ignored */ }
        if (location.hash !== '#/home') location.hash = '#/home';
        note.close();
      };
      return;
    } catch { /* fall through to the in-app toast */ }
  }
  if (!silentOnly) toast(body, '', 'bell', 7000);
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
  const [targetHour, targetMinute] = scheduledTime.split(':').map(Number);
  const targetMinutes = targetHour * 60 + targetMinute;
  const nowMinutes = date.getHours() * 60 + date.getMinutes();
  const diffMs = now - (new Date(now).setHours(targetHour, targetMinute, 0, 0));
  if (nowMinutes < targetMinutes || diffMs > REMINDER_WINDOW_MS) return;
  store.updatePrefs({ reminderLastFiredDay: today });
  fireNotification(REMINDER_TITLE, REMINDER_MESSAGE);
}

export function startReminderLoop() {
  checkReminder();
  setInterval(checkReminder, 30000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) checkReminder();
  });
}

export function sendReminderPreview() {
  return fireNotification(REMINDER_TITLE, REMINDER_MESSAGE, { tagName: 'vocabloom-reminder-preview' });
}

export { REMINDER_TITLE, REMINDER_MESSAGE };

/* ===================================================================== components */
export function tag(text, tone = '', extra = '') {
  return `<span class="tag ${tone} ${extra}">${escapeHtml(text)}</span>`;
}

export function infoBanner(text, kind = '') {
  return `<div class="info-banner ${kind}">${icon(kind === 'warning' ? 'warn' : kind === 'danger' ? 'warn' : kind === 'success' ? 'check' : 'info', 17)}<div class="grow">${escapeHtml(text)}</div></div>`;
}

export function sectionHeader(title, subtitle = '', trailing = '') {
  return `<div class="section-head"><div class="grow"><h2 class="section-title">${escapeHtml(title)}</h2>${subtitle ? `<p class="section-sub">${escapeHtml(subtitle)}</p>` : ''}</div>${trailing}</div>`;
}

export function progressRing(value, centerText, caption, size = 132) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return `<div class="ring" style="--p:${(safe / 100).toFixed(4)};--size:${size}px" role="img" aria-label="${escapeAttr(`${centerText} ${caption}`)}"><div class="ring-center"><b>${escapeHtml(centerText)}</b><span>${escapeHtml(caption)}</span></div></div>`;
}

export function progressBar(value, label = '') {
  const safe = Math.max(0, Math.min(100, Number(value) || 0));
  return `<div><div class="progress"><span style="width:${safe}%"></span></div>${label ? `<div class="tiny muted mt-2">${escapeHtml(label)}</div>` : ''}</div>`;
}

export function statRow(items) {
  return `<div class="stat-row">${items.map((item) => `<div class="stat"><b>${escapeHtml(item.value)}</b><span>${escapeHtml(item.label)}</span></div>`).join('')}</div>`;
}

export function kv(label, value) {
  return `<div class="kv"><span class="k">${escapeHtml(label)}</span><span class="v">${escapeHtml(value)}</span></div>`;
}

export function emptyState({ title, message = '', image = '', iconName = 'info', actionLabel = '', actionHash = '', actionId = '' }) {
  const visual = image
    ? `<img src="${escapeAttr(image)}" alt="" loading="lazy">`
    : `<div class="ico-wrap">${icon(iconName, 30)}</div>`;
  const action = actionLabel
    ? `<button type="button" class="btn primary" ${actionId ? `id="${escapeAttr(actionId)}"` : ''} ${actionHash ? `data-go="${escapeAttr(actionHash)}"` : ''}>${escapeHtml(actionLabel)}</button>`
    : '';
  return `<div class="empty">${visual}<div class="empty-title">${escapeHtml(title)}</div>${message ? `<div class="empty-text">${escapeHtml(message)}</div>` : ''}${action}</div>`;
}

export function topBar(title, { back = 'back', actions = '', subtitle = '' } = {}) {
  return `<div class="topbar">
    <button type="button" class="icon-btn" ${back === 'back' ? 'data-back' : `data-go="${escapeAttr(back)}"`} aria-label="뒤로">${icon('back', 21)}</button>
    <div class="grow"><div class="topbar-title">${escapeHtml(title)}</div>${subtitle ? `<div class="topbar-sub">${escapeHtml(subtitle)}</div>` : ''}</div>
    ${actions}
  </div>`;
}

export function favoriteButton(wordId, favorite) {
  return `<button type="button" class="icon-btn heart ${favorite ? '' : 'off'}" data-fav="${escapeAttr(wordId)}" aria-label="${favorite ? '즐겨찾기 해제' : '즐겨찾기 추가'}" aria-pressed="${favorite}">${icon('heart', 20)}</button>`;
}

export function wordRow(word, options = {}) {
  if (!word) return '';
  const {
    progress = store.getProgress(word.id),
    wrongCount = 0,
    favorite = store.isFavorite(word.id),
    actions = true,
    showStatus = true,
    slim = false,
    sideHtml = null,
    idAttr = '',
    meaning = store.mainMeaning(word)
  } = options;

  const tags = [tag(gradeLabel(word.grade), 'lavender'), tag(typeLabel(word.type))];
  if (showStatus && progress && progress.status !== 'NEW') tags.push(tag(statusLabel(progress.status), progress.status === 'MASTERED' ? 'success' : progress.status === 'REVIEW' ? 'mint' : 'warning'));
  if (wrongCount > 0) tags.push(tag(`오답 ${wrongCount}회`, 'danger'));
  if (word.isUser) tags.push(tag('내 단어', 'outline'));

  const defaultSide = actions
    ? `${favorite ? favoriteButton(word.id, true) : favoriteButton(word.id, false)}<button type="button" class="icon-btn" data-speak="${escapeAttr(word.term)}" aria-label="${escapeAttr(word.term)} 발음 듣기">${icon('volume', 19)}</button>`
    : '';

  return `<div class="word-row ${slim ? 'slim' : ''}" ${idAttr} data-go="#/word/${encodeURIComponent(word.id)}" role="button" tabindex="0">
    <div class="word-main">
      <div class="term">${escapeHtml(word.term)}</div>
      <div class="meaning">${escapeHtml(meaning || '뜻이 없습니다.')}</div>
      <div class="meta">${tags.join('')}</div>
    </div>
    <div class="side">${sideHtml == null ? defaultSide : sideHtml}</div>
  </div>`;
}

export function deckCard(deck, stats = store.deckStats(deck)) {
  const tone = deck.tone || 'tint-lavender';
  return `<button type="button" class="deck-card card ${tone}" data-go="#/deck/${encodeURIComponent(deck.id)}">
    <div class="deck-top">
      <div class="deck-name grow">${escapeHtml(deck.name)}</div>
      ${icon('next', 18)}
    </div>
    <div class="deck-desc">${escapeHtml(deck.description || '')}</div>
    <div class="deck-meta"><span>전체 ${stats.total}개 · 완료 ${stats.mastered}개</span><span>${stats.percent}%</span></div>
    <div class="progress"><span style="width:${stats.percent}%"></span></div>
  </button>`;
}

export function sessionRow(session) {
  const accuracy = percent(session.correctCount || 0, session.answeredCount || 0);
  return `<div class="activity-row">
    <span class="dot"></span>
    <div class="grow"><div class="small"><b>${escapeHtml(sessionModeLabel(session.mode))}</b></div><div class="tiny muted">${escapeHtml(relativeLabel(session.startedAt))}</div></div>
    <span class="tag">${session.correctCount || 0}/${session.answeredCount || 0} · ${accuracy}%</span>
  </div>`;
}

export function sessionModeLabel(mode) {
  return ({
    DAILY: '오늘의 학습',
    REVIEW: '복습',
    WRONG_NOTE: '오답 다시 풀기',
    DECK: '단어장 학습',
    FLASHCARD: '플래시카드'
  })[mode] || '학습';
}

export function dueText(dueAt) {
  return dueLabel(dueAt);
}
