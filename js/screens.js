/* Screen renderers. Each function returns { html, mount? } and never touches the shell. */
import {
  GRADES, GOAL_OPTIONS, NEW_LIMIT_OPTIONS, MAX_QUERY_LENGTH, MAX_ANSWER_LENGTH,
  clamp, dueLabel, escapeAttr, escapeHtml, grade, gradeLabel, icon, levelLabel, looseKey,
  modeLabel, normalize, percent, questionTypeLabel, relativeLabel, statusLabel, typeLabel
} from './core.js';
import { store } from './store.js';
import {
  REMINDER_MESSAGE, REMINDER_TITLE, confirmDialog, deckCard, dueText, emptyState,
  favoriteButton, infoBanner, kv, notificationPermission, notificationSupported,
  openModal, progressBar, progressRing, requestNotificationPermission, sectionHeader,
  sendReminderPreview, sessionModeLabel, sessionRow, speak, statRow, tag, toast, topBar, ttsProblem, ttsSupported,
  wordRow
} from './ui.js';

/* ------------------------------------------------------------- shared helpers */
const WORD_TYPES = [
  { code: 'WORD', label: '단어' },
  { code: 'PHRASE', label: '숙어' },
  { code: 'PHRASAL_VERB', label: '구동사' }
];

const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7].map((day) => ({ day, label: '월화수목금토일'[day - 1] }));
const POS_CHOICES = ['명사', '동사', '형용사', '부사', '동사구', '명사구', '전치사', '기타'];

let libraryQuery = '';
let quizView = null;
let flashcardView = null;

function wordHref(id) { return `#/word/${encodeURIComponent(id)}`; }
function deckHref(id) { return `#/deck/${encodeURIComponent(id)}`; }
function quizHref(id) { return `#/quiz/${encodeURIComponent(id)}`; }
function flashcardHref(id) { return `#/flashcard/${encodeURIComponent(id)}`; }
function resultHref(id) { return `#/result/${encodeURIComponent(id)}`; }

function pageHead(title, subtitle, trailing = '') {
  return `<div class="page-head"><div class="grow"><h1 class="page-title">${escapeHtml(title)}</h1>${subtitle ? `<p class="page-sub">${escapeHtml(subtitle)}</p>` : ''}</div>${trailing}</div>`;
}

function chip(label, selected, attrs = '') {
  return `<button type="button" class="chip ${selected ? 'selected' : ''}" ${attrs}>${escapeHtml(label)}</button>`;
}

function iconTile(iconName, tone = 'lavender', image = '') {
  if (image) return `<img class="tile-img" src="${escapeAttr(image)}" alt="">`;
  return `<span class="tile-ico ${tone}">${icon(iconName, 21)}</span>`;
}

function cardHeader(title, subtitle = '', leading = '', trailing = '') {
  return `<div class="row between mb-2"><div class="row grow">${leading}<div class="grow"><div class="card-title">${escapeHtml(title)}</div>${subtitle ? `<div class="card-sub">${escapeHtml(subtitle)}</div>` : ''}</div></div>${trailing}</div>`;
}

function settingsRow(label, control, hint = '') {
  return `<div class="setting-row"><div class="grow"><div class="setting-label">${escapeHtml(label)}</div>${hint ? `<div class="tiny muted">${escapeHtml(hint)}</div>` : ''}</div>${control}</div>`;
}

function switchControl(attrs, checked) {
  return `<label class="switch"><input type="checkbox" ${attrs} ${checked ? 'checked' : ''}><span class="track"></span></label>`;
}

function emptyCard(options) {
  return `<div class="card">${emptyState(options)}</div>`;
}

function lastSeenText(ms) {
  return relativeLabel(ms);
}

function sessionStartError(message) {
  if (message) toast(message, 'warning', 'info');
}

/**
 * Builds and creates a study session. Returns null when there is nothing to study.
 */
function beginSession(ctx, options = {}) {
  const {
    mode = 'DAILY', flashcard = false, count = null, deckId = null,
    types = undefined, gradeLevels = undefined, emptyMessage = '학습할 단어가 없습니다. 학습 범위를 확인해 주세요.'
  } = options;
  const request = { mode };
  if (types !== undefined) request.types = types;
  if (gradeLevels !== undefined) request.gradeLevels = gradeLevels;
  if (deckId) request.deckId = deckId;
  if (count) {
    request.dailyGoal = count;
    request.dailyNewLimit = count;
  }
  let plan;
  try {
    plan = store.buildPlan(request);
  } catch {
    sessionStartError('학습 계획을 만들지 못했습니다.');
    return null;
  }
  let items = plan.items;
  if (count) items = items.slice(0, count);
  if (!items.length) {
    toast(emptyMessage, 'warning', 'info');
    return null;
  }
  const session = store.createSession(mode, items);
  ctx.navigate(flashcard || mode === 'FLASHCARD' ? flashcardHref(session.id) : quizHref(session.id));
  return session;
}

function maybeGradeCompletion(ctx) {
  const completed = store.gradeCompletion();
  if (!completed) return;
  const next = completed.nextGrade;
  const title = completed.allComplete ? '모든 학년 완료! 🎉' : `${completed.grade.label} 단어 학습 완료! 🎉`;
  const body = completed.allComplete
    ? '고3 단어까지 모두 암기 완료했어요. 정말 대단해요! 학습 기록은 그대로 남아 있으니 언제든 다시 복습할 수 있어요.'
    : next
      ? `${completed.grade.label} 단어 ${completed.total}개를 모두 암기했어요.<br>이제 ${escapeHtml(next.label)} 단어로 넘어가 볼까요?`
      : '이 학년 단어를 모두 암기했어요.';
  const actions = next
    ? [
        { label: '나중에', kind: 'secondary', onClick: () => store.acknowledgeGradeCompletion(completed.grade) },
        {
          label: `${next.label} 학습 시작`, kind: 'primary', onClick: () => {
            store.acknowledgeGradeCompletion(completed.grade);
            store.updatePrefs({ gradeLevel: next.code });
            toast(`${next.label} 단어로 학습 범위를 바꿨어요.`, 'success', 'check');
            ctx.rerender();
          }
        }
      ]
    : [{ label: '확인', kind: 'primary', onClick: () => { store.acknowledgeGradeCompletion(completed.grade); ctx.rerender(); } }];
  openModal({
    title,
    iconName: 'trophy',
    body: `<p class="modal-text">${body}</p>`,
    actions
  });
}

/* =============================================================== home */
export function home(ctx) {
  const prefs = store.prefs;
  const stats = store.stats();
  const plan = store.buildPlan({ mode: 'DAILY' });
  const goal = Math.max(1, Number(prefs.dailyGoal) || 10);
  const todayPercent = clamp(percent(stats.studiedTodayCount, goal), 0, 100);
  const name = (prefs.userName || '학습자').trim();
  const resume = store.unfinishedSession();
  const recent = store.recentSessions(4);
  const gradeProgress = store.currentGradeProgress();
  const canStart = plan.items.length > 0;

  const meta = `${grade(prefs.gradeLevel).label}${gradeProgress ? ` · 암기 완료 ${gradeProgress.mastered}/${gradeProgress.total}개` : ''} · 하루 목표 ${goal}개`;

  const quickTiles = [
    { image: 'assets/icon_vocabulary.png', label: '단어장 바로가기', href: '#/library' },
    { image: 'assets/icon_wrong_answer.png', label: '오답노트 복습하기', href: '#/wrong-notes' },
    { image: 'assets/icon_quiz.png', label: '테스트 실력 체크', href: '#/test' },
    { icon: 'chart', label: '학습통계 확인하기', href: '#/profile' }
  ];

  const html = `<div class="page">
    <div class="home-grid">
      <div class="span-2 home-header">
        <div class="home-greeting">
          <div class="row between">
            <div class="grow">
              <h1>${escapeHtml(name)}님,</h1>
              <p>오늘도 즐거운 하루예요 😊</p>
            </div>
            <button type="button" class="icon-btn" data-go="#/profile" aria-label="알림 설정">${icon('bell', 21)}</button>
          </div>
          <div class="home-meta">${escapeHtml(meta)}</div>
        </div>
      </div>

      <section class="card plan-card span-2">
        <div class="row between mb-2">
          <div class="card-title">오늘의 학습</div>
          ${tag(`목표 ${goal}개`, 'lavender')}
        </div>
        <div class="plan-top">
          ${progressRing(todayPercent, `${todayPercent}%`, `${stats.studiedTodayCount} / ${goal}개`)}
          <div class="plan-stats">
            <div class="icon-stat">
              <span class="ico-box" style="background:var(--primary-soft);color:var(--primary-dark)">${icon('sparkle', 18)}</span>
              <span class="label">새 단어</span><span class="value">${plan.newItemCount}개</span>
            </div>
            <div class="icon-stat">
              <span class="ico-box" style="background:var(--mint-soft);color:#1a705f">${icon('refresh', 18)}</span>
              <span class="label">복습 단어</span><span class="value">${plan.reviewItemCount}개</span>
            </div>
            <div class="icon-stat">
              <span class="ico-box" style="background:var(--pink);color:var(--pink-ink)">${icon('flame', 18)}</span>
              <span class="label">연속 학습</span><span class="value">${store.streakDays()}일</span>
            </div>
          </div>
        </div>
        <button type="button" class="btn primary" data-start-daily ${canStart ? '' : 'disabled'}>${icon('play', 17)}오늘 학습 시작</button>
        <button type="button" class="btn secondary" data-start-flashcard ${canStart ? '' : 'disabled'}>${icon('flip', 17)}플래시카드로 훑어보기</button>
        ${stats.wrongNoteCount > 0 ? `<button type="button" class="text-btn block" data-go="#/wrong-notes">오답노트 ${stats.wrongNoteCount}개 다시 풀기</button>` : ''}
        ${!canStart ? `<div class="mt-3">${infoBanner('지금 풀 문제가 없습니다. 플래시카드로 단어를 훑어보거나, 학습통계에서 학습 범위를 넓혀 보세요.')}</div>` : ''}
      </section>

      ${resume ? `<section class="card span-2 resume-card">
        <div class="row between">
          <div class="grow">
            <div class="card-title">이어서 하기</div>
            <div class="card-sub">끝내지 못한 학습이 있습니다.</div>
          </div>
          ${tag(`${resume.answeredCount} / ${resume.targetCount}`)}
        </div>
        <div class="mt-2">${kv('종류', sessionModeLabel(resume.mode))}</div>
        <button type="button" class="btn primary mt-2" data-resume>${icon('refresh', 17)}이어서 학습</button>
      </section>` : ''}

      <section class="card quote-card span-2">
        <div class="quote-text">“꾸준히 쌓은 단어가 너의 가능성을 더 넓혀 줄 거야.”</div>
        <div class="quote-source">VocaBloom</div>
      </section>

      <section class="span-2">
        ${sectionHeader('빠른 이동')}
        <div class="quick-grid mt-2">
          ${quickTiles.map((tile) => `<button type="button" class="quick-tile" data-go="${tile.href}">
            ${tile.image ? `<img src="${tile.image}" alt="">` : `<span class="quick-icon">${icon(tile.icon, 28)}</span>`}
            <span class="quick-label">${escapeHtml(tile.label)}</span>
          </button>`).join('')}
        </div>
      </section>

      <section class="card span-2">
        ${cardHeader('학습 현황', `단어 ${stats.totalVocabulary}개 중`, iconTile('chart', 'lavender'))}
        ${statRow([
          { label: '새 단어', value: stats.newCount },
          { label: '학습 중', value: stats.learningCount },
          { label: '복습 중', value: stats.reviewCount },
          { label: '암기 완료', value: stats.masteredCount }
        ])}
        <div class="mt-3">
          ${kv('지금 복습할 단어', `${stats.dueNowCount}개`)}
          ${kv('오답노트에 남은 단어', `${stats.wrongNoteCount}개`)}
          ${stats.studiedTodayCount > 0 ? kv('오늘 정답률', `${percent(stats.correctTodayCount, stats.studiedTodayCount)}% (${stats.correctTodayCount}/${stats.studiedTodayCount})`) : ''}
        </div>
      </section>

      ${recent.length ? `<section class="span-2">
        ${sectionHeader('최근 학습', '', tag(`${recent.length}건`))}
        <div class="card mt-2 recent-list">
          ${recent.map((session) => `<button type="button" class="activity-btn" data-go="${resultHref(session.id)}">${sessionRow(session)}</button>`).join('')}
        </div>
      </section>` : ''}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelector('[data-start-daily]')?.addEventListener('click', () => {
        beginSession(ctx, { mode: 'DAILY' });
      });
      root.querySelector('[data-start-flashcard]')?.addEventListener('click', () => {
        beginSession(ctx, { mode: 'FLASHCARD', flashcard: true, emptyMessage: '볼 카드가 없습니다.' });
      });
      root.querySelector('[data-resume]')?.addEventListener('click', () => {
        const session = store.unfinishedSession();
        if (!session) { toast('이어서 할 학습이 없습니다.'); ctx.rerender(); return; }
        ctx.navigate(session.mode === 'FLASHCARD' ? flashcardHref(session.id) : quizHref(session.id));
      });
      maybeGradeCompletion(ctx);
    }
  };
}

/* =============================================================== library */
function deckFormModal(existing, onSaved) {
  const body = `
    <div class="form-grid">
      <div class="field"><label for="deck-name-input">이름</label>
        <input class="input" id="deck-name-input" maxlength="30" placeholder="예: 시험 대비 단어" value="${escapeAttr(existing?.name || '')}">
      </div>
      <div class="field"><label for="deck-desc-input">설명 (선택)</label>
        <textarea class="textarea" id="deck-desc-input" maxlength="120" placeholder="이 단어장에 대한 짧은 설명">${escapeHtml(existing?.description || '')}</textarea>
      </div>
    </div>`;
  openModal({
    title: existing ? '단어장 정보' : '새 단어장',
    iconName: existing ? 'edit' : 'plus',
    body,
    actions: [
      { label: '취소', kind: 'secondary' },
      {
        label: '저장', kind: 'primary', onClick: ({ modal }) => {
          const name = modal.querySelector('#deck-name-input').value.trim();
          const description = modal.querySelector('#deck-desc-input').value.trim();
          if (!name) { toast('단어장 이름을 입력해 주세요.', 'warning', 'info'); return false; }
          if (existing) store.updateDeck(existing.id, name, description);
          else store.createDeck(name, description);
          toast(existing ? '단어장 정보를 저장했어요.' : '새 단어장을 만들었어요.', 'success', 'check');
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
      ${sectionHeader('내 단어장', `${userDecks.length}개`, `<button type="button" class="btn small soft" id="new-deck-btn">${icon('plus', 15)}새 단어장</button>`)}
      ${userDecks.length
        ? `<div class="deck-grid mt-2">${userDecks.map((deck) => deckCard(deck, store.deckStats(deck))).join('')}</div>`
        : `<div class="card mt-2">${emptyState({
            title: '아직 내 단어장이 없습니다',
            message: '새 단어장을 만들고 원하는 단어를 모아 보세요.',
            image: 'assets/illust_my_vocabulary.png',
            actionLabel: '첫 단어장 만들기',
            actionId: 'empty-new-deck'
          })}</div>`}
    </section>
    <section class="mt-3">
      ${sectionHeader('기본 단어장', `${builtIns.length}개`)}
      <div class="deck-grid mt-2">${builtIns.map((deck) => deckCard(deck, store.deckStats(deck))).join('')}</div>
    </section>`;
}

function libraryAllTab(ctx, gradeFilter) {
  const words = store.libraryWords({ tab: 0, gradeFilter, query: libraryQuery });
  const shown = words.slice(0, 120);
  const wrongCount = store.wrongNoteEntries().length;
  return `
    <div class="chip-scroll mt-2">
      ${chip('전체', !gradeFilter, 'data-lib-grade=""')}
      ${GRADES.map((item) => chip(item.label, gradeFilter === item.code, `data-lib-grade="${item.code}"`)).join('')}
    </div>

    <div class="search-wrap mt-3">
      ${icon('search', 19, 'search-ico')}
      <input class="input" id="library-search" type="search" maxlength="${MAX_QUERY_LENGTH}" autocomplete="off"
        placeholder="단어나 뜻 검색" value="${escapeAttr(libraryQuery)}" aria-label="단어나 뜻 검색">
      <button type="button" class="icon-btn search-clear ${libraryQuery ? '' : 'hidden'}" id="library-search-clear" aria-label="검색어 지우기">${icon('close', 18)}</button>
    </div>

    <div id="library-extras">
      <div class="stack mt-3">
        <button type="button" class="feature-card card tint-pink" data-go="#/wrong-notes">
          <img src="assets/illust_wrong_answer.png" alt="">
          <div class="grow"><div class="title">오답노트</div><div class="sub">틀린 단어만 모아서 집중 복습해요</div></div>
          <span class="badge">${wrongCount}개</span>
          ${icon('next', 17)}
        </button>
        <button type="button" class="feature-card card tint-mint" data-lib-tab="1">
          <img src="assets/illust_my_vocabulary.png" alt="">
          <div class="grow"><div class="title">내 단어장</div><div class="sub">나만의 단어를 추가해 학습할 수 있어요</div></div>
          <span class="badge">${store.userDecks().length}개</span>
          ${icon('next', 17)}
        </button>
      </div>
      ${libraryDeckSection(ctx)}
    </div>

    <section class="mt-3">
      ${sectionHeader('단어 목록', '', `<span class="tag" id="library-count-label">${words.length}개</span>`)}
      <div class="word-list mt-2" id="library-list">${shown.map((word) => wordRow(word)).join('')}</div>
      <div class="list-note tiny muted" id="library-note">${words.length > 120 ? `전체 ${words.length}개 중 120개만 표시합니다. 검색어를 더 좁혀 보세요.` : ''}</div>
    </section>`;
}

function libraryMyDecksTab(ctx) {
  const userWords = store.state.userWords.map((word) => store.getWord(word.id)).filter(Boolean);
  return `
    <div class="btn-row one mt-2">
      <button type="button" class="btn primary" id="new-deck-btn">${icon('plus', 17)}새 단어장 만들기</button>
      <button type="button" class="btn secondary" data-go="#/word-edit">${icon('plus', 17)}새 단어 추가</button>
    </div>
    ${libraryDeckSection(ctx)}
    <section class="mt-3">
      ${sectionHeader('내가 추가한 단어', `${userWords.length}개`)}
      ${userWords.length
        ? `<div class="word-list mt-2">${userWords.map((word) => wordRow(word)).join('')}</div>`
        : `<div class="card mt-2">${emptyState({
            title: '직접 추가한 단어가 없습니다',
            message: '시험에 나오는 단어나 헷갈리는 표현을 내 단어장에 담아 보세요.',
            iconName: 'bookOpen',
            actionLabel: '새 단어 추가',
            actionHash: '#/word-edit'
          })}</div>`}
    </section>`;
}

function libraryFavoritesTab(ctx) {
  const favorites = store.state.favorites.map((id) => store.getWord(id)).filter(Boolean);
  return `
    <div class="mt-2">
      ${sectionHeader('즐겨찾기', `등록한 단어 ${favorites.length}개 · 하트를 다시 누르면 해제됩니다`, tag('하트'))}
    </div>
    ${favorites.length
      ? `<div class="word-list mt-2">${favorites.map((word) => wordRow(word, { favorite: true })).join('')}</div>`
      : `<div class="card mt-2">${emptyState({
          title: '즐겨찾기한 단어가 없습니다',
          message: '단어 상세나 검색 결과에서 하트를 누르면 이곳에 모입니다.',
          iconName: 'heart',
          actionLabel: '단어장 둘러보기',
          actionHash: '#/library'
        })}</div>`}`;
}

export function library(ctx) {
  const tab = clamp(Number(store.state.ui.libraryTab) || 0, 0, 2);
  const gradeFilter = store.state.ui.libraryGrade || null;
  const total = store.allWords.length;
  const body = tab === 1 ? libraryMyDecksTab(ctx) : tab === 2 ? libraryFavoritesTab(ctx) : libraryAllTab(ctx, gradeFilter);

  const html = `<div class="page">
    ${pageHead('단어장', `전체 ${total}개 · 지금 보이는 단어 ${store.libraryWords({ tab, gradeFilter, query: tab === 2 ? '' : libraryQuery }).length}개`,
      `<button type="button" class="icon-btn" id="library-focus-search" aria-label="단어 검색">${icon('search', 21)}</button>`)}
    <div class="pill-tabs">
      ${['전체', '내 단어장', '즐겨찾기'].map((label, index) => `<button type="button" class="${tab === index ? 'selected' : ''}" data-lib-tab="${index}">${label}</button>`).join('')}
    </div>
    ${body}
    ${tab !== 1 ? `<button type="button" class="fab" data-go="#/word-edit" aria-label="단어 추가">${icon('plus', 24)}</button>` : ''}
  </div>`;

  return {
    html,
    mount(root) {
      const rerender = () => ctx.rerender();
      root.querySelectorAll('[data-lib-tab]').forEach((button) => {
        button.addEventListener('click', () => {
          const next = Number(button.dataset.libTab);
          if (next === tab) return;
          store.state.ui.libraryTab = next;
          libraryQuery = '';
          store.save();
          rerender();
        });
      });
      root.querySelectorAll('[data-lib-grade]').forEach((button) => {
        button.addEventListener('click', () => {
          store.state.ui.libraryGrade = button.dataset.libGrade || null;
          libraryQuery = '';
          store.save();
          rerender();
        });
      });
      const bindNewDeck = () => {
        root.querySelectorAll('#new-deck-btn, #empty-new-deck').forEach((button) => {
          button.addEventListener('click', () => deckFormModal(null, rerender));
        });
      };
      bindNewDeck();

      const search = root.querySelector('#library-search');
      if (search) {
        const clear = root.querySelector('#library-search-clear');
        const list = root.querySelector('#library-list');
        const note = root.querySelector('#library-note');
        const countLabel = root.querySelector('#library-count-label');
        const extras = root.querySelector('#library-extras');
        const subtitle = root.querySelector('.page-sub');

        const apply = () => {
          libraryQuery = search.value.slice(0, MAX_QUERY_LENGTH);
          const words = store.libraryWords({ tab: 0, gradeFilter: store.state.ui.libraryGrade || null, query: libraryQuery });
          list.innerHTML = words.slice(0, 120).map((word) => wordRow(word)).join('')
            || `<div class="card">${emptyState({
                title: '조건에 맞는 단어가 없습니다',
                message: '검색어를 바꾸거나 학년 필터를 초기화해 보세요.',
                iconName: 'search',
                actionLabel: '필터 초기화',
                actionId: 'library-reset'
              })}</div>`;
          countLabel.textContent = `${words.length}개`;
          note.textContent = words.length > 120 ? `전체 ${words.length}개 중 120개만 표시합니다. 검색어를 더 좁혀 보세요.` : '';
          const active = Boolean(looseKey(libraryQuery));
          if (extras) extras.classList.toggle('hidden', active);
          if (subtitle) subtitle.textContent = `전체 ${total}개 · 지금 보이는 단어 ${words.length}개`;
          if (clear) clear.classList.toggle('hidden', !libraryQuery);
          list.querySelector('#library-reset')?.addEventListener('click', () => {
            search.value = '';
            store.state.ui.libraryGrade = null;
            store.save();
            apply();
          });
        };

        let timer = 0;
        search.addEventListener('input', () => {
          clearTimeout(timer);
          timer = setTimeout(apply, 140);
        });
        search.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') { event.preventDefault(); clearTimeout(timer); apply(); }
        });
        clear?.addEventListener('click', () => {
          search.value = '';
          apply();
          search.focus();
        });
      }

      root.querySelector('#library-focus-search')?.addEventListener('click', () => {
        if (tab !== 0) {
          store.state.ui.libraryTab = 0;
          store.save();
          rerender();
          return;
        }
        root.querySelector('#library-search')?.focus();
      });
    }
  };
}

/* =============================================================== test */
export function test(ctx) {
  const prefs = store.prefs;
  const stats = store.stats();
  const plan = store.buildPlan({ mode: 'DAILY' });
  const count = clamp(Number(store.state.ui.testCount) || 10, 5, 30);
  const gradeFilter = store.state.ui.testGrade || null;
  const request = { mode: 'DAILY', dailyGoal: count, dailyNewLimit: count };
  if (gradeFilter) request.gradeLevels = [gradeFilter];
  const testPlan = store.buildPlan(request);
  const plannedCount = Math.min(count, testPlan.items.length);

  const html = `<div class="page">
    ${pageHead('테스트', '객관식과 직접 입력 문제로 실력을 확인합니다.')}
    <div class="home-grid">
      <section class="card span-2">
        <div class="row mb-2">
          <span class="tile-ico lavender">${icon('sparkle', 21)}</span>
          <div class="grow">
            <div class="card-title">오늘의 학습</div>
            <div class="card-sub">만기 복습을 먼저 풀고 남은 자리에 새 단어를 넣습니다.</div>
          </div>
        </div>
        ${statRow([
          { label: '복습할 단어', value: `${plan.reviewItemCount}` },
          { label: '새 단어', value: `${plan.newItemCount}` },
          { label: '오늘 목표', value: `${prefs.dailyGoal}` }
        ])}
        <div class="mt-3">
          <div class="tiny muted mb-2">문제 수</div>
          <div class="chip-row">
            ${[5, 10, 15, 20, 30].map((value) => chip(`${value}문제`, count === value, `data-test-count="${value}"`)).join('')}
          </div>
        </div>
        <div class="mt-3">
          <div class="tiny muted mb-2">학년 범위</div>
          <div class="chip-scroll">
            ${chip('내 학습 범위', !gradeFilter, 'data-test-grade=""')}
            ${GRADES.map((item) => chip(item.label, gradeFilter === item.code, `data-test-grade="${item.code}"`)).join('')}
          </div>
        </div>
        <div class="mt-2">${infoBanner(gradeFilter ? `${gradeLabel(gradeFilter)} 단어만 골라 출제합니다.` : `현재 ${grade(prefs.gradeLevel).label} 이하 학년의 단어가 출제됩니다.`)}</div>
        <button type="button" class="btn primary mt-2" data-start-test="daily" ${plannedCount ? '' : 'disabled'}>
          ${icon('play', 17)}학습 시작 (${plannedCount}문제)
        </button>
      </section>

      <section class="card">
        <div class="row mb-2">
          <span class="tile-ico pink">${icon('clock', 21)}</span>
          <div class="grow"><div class="card-title">복습만 풀기</div><div class="card-sub">오늘 만기가 된 단어만 골라 풉니다.</div></div>
        </div>
        <div class="row between small"><span class="muted">지금 복습할 단어</span>${tag(`${stats.dueNowCount}개`)}</div>
        <button type="button" class="btn secondary mt-3" data-start-test="review" ${stats.dueNowCount ? '' : 'disabled'}>${icon('refresh', 17)}복습 시작</button>
      </section>

      <section class="card">
        <div class="row mb-2">
          <span class="tile-ico mint">${icon('warn', 21)}</span>
          <div class="grow"><div class="card-title">오답만 다시 풀기</div><div class="card-sub">틀린 단어를 다시 풀어 오답노트를 정리합니다.</div></div>
        </div>
        <div class="row between small"><span class="muted">오답노트에 남은 단어</span>${tag(`${stats.wrongNoteCount}개`)}</div>
        <button type="button" class="btn secondary mt-3" data-start-test="wrong" ${stats.wrongNoteCount ? '' : 'disabled'}>${icon('target', 17)}오답 다시 풀기</button>
      </section>

      <section class="card">
        <div class="row mb-2">
          <span class="tile-ico lavender">${icon('flip', 21)}</span>
          <div class="grow"><div class="card-title">플래시카드로 훑어보기</div><div class="card-sub">채점 없이 뜻만 빠르게 확인하고 싶을 때 씁니다.</div></div>
        </div>
        <button type="button" class="btn secondary" data-start-test="flashcard">${icon('flip', 17)}플래시카드 시작</button>
      </section>

      <section class="card">
        <div class="card-title mb-2">문제 유형</div>
        ${infoBanner('문제는 영어→한글 뜻 고르기, 한글→영어 고르기, 영어 직접 입력으로 섞여 나옵니다. 직접 입력은 대소문자와 앞뒤 공백을 구분하지 않지만 철자가 정확해야 정답입니다.')}
        <p class="small muted mt-2">플래시카드에서 고른 ‘알겠어/다시 보기’는 참고용이며, 복습 간격은 퀴즈 정답을 기준으로 정해집니다.</p>
      </section>
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelectorAll('[data-test-count]').forEach((button) => {
        button.addEventListener('click', () => {
          store.state.ui.testCount = Number(button.dataset.testCount);
          store.save();
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-test-grade]').forEach((button) => {
        button.addEventListener('click', () => {
          store.state.ui.testGrade = button.dataset.testGrade || null;
          store.save();
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-start-test]').forEach((button) => {
        button.addEventListener('click', () => {
          const mode = button.dataset.startTest;
          const gradeLevels = gradeFilter ? [gradeFilter] : undefined;
          if (mode === 'daily') {
            beginSession(ctx, { mode: 'DAILY', count, gradeLevels, emptyMessage: '학습할 단어가 없습니다. 학습통계에서 학습 범위를 확인해 주세요.' });
          } else if (mode === 'review') {
            beginSession(ctx, { mode: 'REVIEW', count, gradeLevels, emptyMessage: '지금 복습할 단어가 없습니다.' });
          } else if (mode === 'wrong') {
            beginSession(ctx, { mode: 'WRONG_NOTE', count, gradeLevels, emptyMessage: '아직 틀린 단어가 없습니다.' });
          } else {
            beginSession(ctx, { mode: 'FLASHCARD', flashcard: true, count, gradeLevels, emptyMessage: '볼 카드가 없습니다.' });
          }
        });
      });
    }
  };
}

/* =============================================================== profile */
export function profile(ctx) {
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
  const timeValue = `${String(prefs.dailyReminderHour ?? 20).padStart(2, '0')}:${String(prefs.dailyReminderMinute ?? 0).padStart(2, '0')}`;
  const reminderSchedule = prefs.reminderSchedule || {};
  const activeTypeCount = store.activeTypes().length;

  const attribution = [
    ['검수 단어 · 원문 뜻 · 예문', '제공받은 중1~고3 학년별 검수 엑셀 6개 (7,061개)'],
    ['기존 보존 단어', '기존 번들 CSV 중 검수 목록에 없는 877개'],
    ['이전 번들 학년 기준', '교육부 「기본 어휘 3,000」(2022) 공개 목록'],
    ['이전 번들 추가 뜻', '네이버 영어사전의 옥스퍼드 영한사전 뜻 (단어당 최대 3개)'],
    ['발음기호(IPA)', 'Wiktionary (CC BY-SA)'],
    ['예문 · 해석', 'Tatoeba (CC BY 2.0 FR) 및 이 앱에서 직접 쓴 학습용 문장']
  ];

  const html = `<div class="page">
    ${pageHead('학습통계', '학습 기록과 설정을 한곳에서 확인합니다.', `<span class="page-head-icon">${icon('settings', 22)}</span>`)}
    <div class="home-grid">
      <section class="card span-2">
        ${cardHeader('학습 현황', '', iconTile('chart', 'lavender'), tag(`단어 ${stats.totalVocabulary}개`))}
        <div class="plan-top">
          ${progressRing(todayPercent, `${stats.studiedTodayCount}`, `오늘 / 목표 ${goal}`)}
          <div class="grow">
            ${kv('새 단어', `${stats.newCount}`)}
            ${kv('학습 중', `${stats.learningCount}`)}
            ${kv('복습 중', `${stats.reviewCount}`)}
            ${kv('암기 완료', `${stats.masteredCount}`)}
          </div>
        </div>
        <div class="mt-3">
          ${kv('지금 복습할 단어', `${stats.dueNowCount}개`)}
          ${kv('오답노트에 남은 단어', `${stats.wrongNoteCount}개`)}
          ${kv('오늘 푼 문제', `${stats.studiedTodayCount} / ${goal}개`)}
          ${kv('오늘 정답률', `${percent(stats.correctTodayCount, stats.studiedTodayCount)}% (${stats.correctTodayCount}/${stats.studiedTodayCount})`)}
          ${kv('연속 학습', `${store.streakDays()}일`)}
        </div>
      </section>

      <section class="card span-2">
        ${cardHeader('최근 학습 기록', '', iconTile('clock', 'mint'), tag(`${recent.length}건`))}
        ${recent.length
          ? recent.map((session) => `<button type="button" class="activity-btn" data-go="${resultHref(session.id)}">${sessionRow(session)}</button>`).join('')
          : infoBanner('아직 학습 기록이 없습니다. 홈에서 오늘 학습을 시작해 보세요.')}
      </section>

      <section class="card">
        ${cardHeader('이름', '홈 인사말에 사용됩니다. 언제든 바꿀 수 있어요.', iconTile('user', 'lavender'))}
        <div class="field">
          <label for="profile-name">이름</label>
          <input class="input" id="profile-name" maxlength="20" value="${escapeAttr(prefs.userName)}" placeholder="예: 지우">
        </div>
        <button type="button" class="btn primary mt-2" id="save-name" disabled>이름 저장</button>
        <div class="tiny muted mt-2">캐릭터</div>
        <div class="chip-row mt-2">
          ${[['FEMALE', '여학생'], ['MALE', '남학생']].map(([code, label]) => chip(label, prefs.studentGender === code, `data-gender="${code}"`)).join('')}
        </div>
      </section>

      <section class="card">
        ${cardHeader('학년', '학습할 단어의 기준 학년입니다.')}
        <div class="chip-row">
          ${GRADES.map((item) => chip(item.label, prefs.gradeLevel === item.code, `data-grade="${item.code}"`)).join('')}
        </div>
        <div class="tiny muted mt-2">${escapeHtml(grade(prefs.gradeLevel).label)} 이하 학년의 단어를 함께 학습합니다.</div>
        <div class="mt-3">${sectionHeader('학년별 단어', '앱에 들어 있는 학년별 단어 수와 암기 완료 수입니다.')}</div>
        <div class="mt-2">
          ${progress.map((item) => kv(item.label, `전체 ${item.total}개 · 완료 ${item.mastered}개 (${item.percent}%)`)).join('')}
        </div>
        <div class="tiny muted mt-2">합계 ${progress.reduce((sum, item) => sum + item.total, 0)}개 · 사용자가 추가한 단어와 숙어·구동사는 제외됩니다.</div>
      </section>

      <section class="card">
        ${cardHeader('하루 목표', '하루에 풀 문제 수입니다.', iconTile('target', 'pink'))}
        <div class="chip-row">
          ${GOAL_OPTIONS.map((value) => chip(`${value}개`, Number(prefs.dailyGoal) === value, `data-goal="${value}"`)).join('')}
        </div>
        <div class="mt-3">${sectionHeader('하루 새 단어 한도', '복습이 밀려도 새 단어는 이 수만큼만 들어옵니다.')}</div>
        <div class="chip-row mt-2">
          ${NEW_LIMIT_OPTIONS.map((value) => chip(`${value}개`, Number(prefs.dailyNewLimit) === value, `data-new-limit="${value}"`)).join('')}
        </div>
      </section>

      <section class="card">
        ${cardHeader('학습 범위', '고른 유형만 문제로 출제됩니다.')}
        <div class="setting-row">
          <span class="grow setting-label">단어</span>
          ${switchControl('data-type="includeWords"', prefs.includeWords)}
        </div>
        <div class="setting-row">
          <span class="grow setting-label">숙어</span>
          ${switchControl('data-type="includePhrases"', prefs.includePhrases)}
        </div>
        <div class="setting-row">
          <span class="grow setting-label">구동사</span>
          ${switchControl('data-type="includePhrasalVerbs"', prefs.includePhrasalVerbs)}
        </div>
      </section>

      <section class="card">
        ${cardHeader('발음 듣기 (TTS)', '단어 카드와 문제에서 영어 발음을 들려줍니다.', iconTile('volume', 'mint'))}
        ${settingsRow(prefs.ttsEnabled ? '사용함' : '사용 안 함', switchControl('id="tts-toggle"', prefs.ttsEnabled))}
        ${ttsIssue ? `<div class="mt-2">${infoBanner(ttsIssue, 'warning')}</div>` : ''}
        ${!ttsSupported() ? `<div class="mt-2">${infoBanner('이 브라우저에서는 Web Speech 음성을 지원하지 않습니다.', 'warning')}</div>` : ''}
      </section>

      <section class="card">
        ${cardHeader('학습 알림', '정한 시간에 오늘의 학습을 시작하도록 알려 드려요.', iconTile('bell', 'pink'))}
        ${settingsRow(prefs.dailyReminderEnabled ? '사용함' : '사용 안 함', switchControl('id="reminder-toggle"', prefs.dailyReminderEnabled))}
        ${prefs.dailyReminderEnabled ? `
          <div class="setting-label mt-2">요일별 알림 시간</div>
          <div class="tiny muted">공부할 요일을 켜고 각 요일의 시간을 자유롭게 정할 수 있습니다.</div>
          <div class="reminder-schedule mt-2">
            ${WEEKDAYS.map(({ day, label }) => {
              const scheduled = reminderSchedule[day];
              return `<div class="reminder-day-row">
                <label class="check-row grow">
                  <input type="checkbox" data-reminder-enabled-day="${day}" ${scheduled ? 'checked' : ''}>
                  <span><b>${label}요일</b><span class="reminder-day-state">${scheduled ? '알림 사용' : '알림 끔'}</span></span>
                </label>
                <input class="input time-input" data-reminder-time-day="${day}" type="time" value="${escapeAttr(scheduled || timeValue)}"
                  aria-label="${label}요일 알림 시간" ${scheduled ? '' : 'disabled'}>
              </div>`;
            }).join('')}
          </div>
          <div class="mt-3">${sectionHeader('미리보기')}</div>
          <div class="preview-card mt-2">
            <div class="preview-title">${escapeHtml(REMINDER_TITLE)}</div>
            <div class="tiny muted">${escapeHtml(REMINDER_MESSAGE)}</div>
          </div>
          ${notificationSupported()
            ? permission === 'granted'
              ? infoBanner('브라우저 알림이 허용되어 있습니다. 앱 또는 홈 화면에 추가한 VocaBloom이 실행 중일 때 설정한 시간에 알림을 보냅니다.', 'success')
              : permission === 'denied'
                ? infoBanner('알림 권한이 차단되어 있어 실제 알림이 오지 않습니다. 브라우저 사이트 설정에서 알림을 허용해 주세요.', 'warning')
                : infoBanner('알림을 켜면 브라우저가 권한을 요청합니다. 허용하지 않으면 앱 안의 안내로 대신 알려 드립니다.')
            : infoBanner('이 브라우저는 시스템 알림을 지원하지 않아 앱 안의 안내로만 알려 드립니다.', 'warning')}
          <div class="mt-2">${infoBanner('서버 없는 정적 앱이므로 브라우저를 완전히 종료하거나 운영체제가 앱을 중지하면 예약 알림을 실행할 수 없습니다. 정확한 알림을 받으려면 홈 화면에 추가한 뒤 앱을 실행 상태로 유지해 주세요.', 'warning')}</div>
          <button type="button" class="btn secondary mt-2" id="reminder-preview">${icon('bell', 17)}미리보기 알림 보내기</button>
        ` : `<div class="mt-2">${infoBanner('알림을 끄면 예약된 알림도 함께 취소됩니다.')}</div>`}
      </section>

      <section class="card">
        ${cardHeader('데이터 정보')}
        ${kv('기본 단어 데이터 버전', `${prefs.seedVersion}`)}
        ${kv('학습 단어 유형', `${activeTypeCount}종`)}
        <div class="mt-2">${infoBanner(`검수 엑셀 원본 ${counts.reviewed?.toLocaleString?.('ko-KR') || '7,061'}개와 기존 학년별 보존 단어 ${counts.legacy?.toLocaleString?.('ko-KR') || '877'}개가 포함되어 있습니다. 보존 단어·숙어·구동사는 별도 출처로 구분하며, 뜻 수정과 학습 기록은 업데이트 후에도 유지됩니다.`)}</div>
        <button type="button" class="btn secondary mt-2" id="reload-seed">${icon('refresh', 17)}기본 단어 데이터 다시 불러오기</button>
        <div class="btn-row mt-2">
          <button type="button" class="btn ghost" id="export-data">${icon('download', 17)}기록 내보내기</button>
          <button type="button" class="btn ghost" id="open-github">${icon('info', 17)}원본 앱</button>
        </div>
      </section>

      <section class="card">
        ${cardHeader('데이터 출처', '단어·뜻·예문·발음기호를 어디서 가져왔는지 밝힙니다.')}
        ${attribution.map(([label, value]) => `<div class="attribution"><div class="attr-label">${escapeHtml(label)}</div><div class="tiny muted">${escapeHtml(value)}</div></div>`).join('')}
        <div class="mt-2">${infoBanner('제공받은 엑셀과 사전에서 가져온 뜻의 재배포 조건은 아직 확인되지 않았습니다. 외부 배포 전에 제공 자료와 출처별 이용 조건을 확인해야 합니다.', 'warning')}</div>
      </section>

      <section class="card">
        ${cardHeader('설정 다시 하기')}
        <p class="small muted">이름과 캐릭터를 다시 고른 뒤 초기 설정을 진행합니다. 학습 기록·오답·즐겨찾기는 그대로 남습니다.</p>
        <button type="button" class="btn danger mt-2" id="restart-onboarding">초기 설정 다시 하기</button>
      </section>
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      const nameInput = root.querySelector('#profile-name');
      const saveName = root.querySelector('#save-name');
      if (nameInput && saveName) {
        const sync = () => {
          saveName.disabled = !nameInput.value.trim() || nameInput.value.trim() === prefs.userName;
          if (nameInput.value.trim().length > 20) nameInput.value = nameInput.value.slice(0, 20);
        };
        nameInput.addEventListener('input', sync);
        saveName.addEventListener('click', () => {
          const value = nameInput.value.trim();
          if (!value) { toast('이름은 공백일 수 없습니다.', 'warning', 'warn'); return; }
          store.setUserName(value);
          toast('이름을 저장했어요.', 'success', 'check');
          ctx.rerender();
        });
      }

      root.querySelectorAll('[data-gender]').forEach((button) => {
        button.addEventListener('click', () => {
          store.updatePrefs({ studentGender: button.dataset.gender });
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-grade]').forEach((button) => {
        button.addEventListener('click', () => {
          store.updatePrefs({ gradeLevel: button.dataset.grade });
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-goal]').forEach((button) => {
        button.addEventListener('click', () => {
          store.updatePrefs({ dailyGoal: Number(button.dataset.goal) });
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-new-limit]').forEach((button) => {
        button.addEventListener('click', () => {
          store.updatePrefs({ dailyNewLimit: Number(button.dataset.newLimit) });
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-type]').forEach((input) => {
        input.addEventListener('change', () => {
          const key = input.dataset.type;
          const enabled = ['includeWords', 'includePhrases', 'includePhrasalVerbs'].filter((name) => name === key ? input.checked : store.prefs[name]);
          if (!enabled.length) {
            input.checked = true;
            toast('한 가지 이상 학습 범위를 선택해 주세요.', 'warning', 'warn');
            return;
          }
          store.updatePrefs({ [key]: input.checked });
        });
      });

      root.querySelector('#tts-toggle')?.addEventListener('change', (event) => {
        store.updatePrefs({ ttsEnabled: event.target.checked });
        if (event.target.checked) speak('Hello', { explicit: true });
        ctx.rerender();
      });

      root.querySelector('#reminder-toggle')?.addEventListener('change', async (event) => {
        const enabled = event.target.checked;
        if (enabled && notificationSupported() && Notification.permission === 'default') {
          const result = await requestNotificationPermission();
          if (result !== 'granted') toast('알림 권한이 허용되지 않아 앱 안의 안내로 알려 드립니다.', 'warning', 'bell');
        }
        store.updatePrefs({ dailyReminderEnabled: enabled, reminderLastFiredDay: enabled ? '' : store.prefs.reminderLastFiredDay });
        ctx.rerender();
      });

      root.querySelectorAll('[data-reminder-enabled-day]').forEach((input) => {
        input.addEventListener('change', () => {
          const day = Number(input.dataset.reminderEnabledDay);
          const timeInput = root.querySelector(`[data-reminder-time-day="${day}"]`);
          const schedule = { ...(store.prefs.reminderSchedule || {}) };
          schedule[day] = input.checked ? (timeInput?.value || timeValue) : null;
          store.updatePrefs({ reminderSchedule: schedule, reminderLastFiredDay: '' });
          ctx.rerender();
        });
      });

      root.querySelectorAll('[data-reminder-time-day]').forEach((input) => {
        input.addEventListener('change', () => {
          if (!input.value) return;
          const day = Number(input.dataset.reminderTimeDay);
          const schedule = { ...(store.prefs.reminderSchedule || {}), [day]: input.value };
          store.updatePrefs({ reminderSchedule: schedule, reminderLastFiredDay: '' });
          toast(`${WEEKDAYS.find((item) => item.day === day)?.label || ''}요일 알림 시간을 저장했어요.`, 'success', 'check');
        });
      });

      root.querySelector('#reminder-preview')?.addEventListener('click', async () => {
        if (notificationSupported() && Notification.permission !== 'granted') await requestNotificationPermission();
        await sendReminderPreview();
      });

      root.querySelector('#reload-seed')?.addEventListener('click', async (event) => {
        const button = event.currentTarget;
        button.disabled = true;
        button.innerHTML = `${icon('refresh', 17)}불러오는 중…`;
        try {
          await store.reloadSeed();
          toast('기본 단어 데이터를 다시 불러왔어요.', 'success', 'check');
          ctx.rerender();
        } catch (error) {
          button.disabled = false;
          button.innerHTML = `${icon('refresh', 17)}기본 단어 데이터 다시 불러오기`;
          toast(error?.message || '데이터를 다시 불러오지 못했습니다.', 'warning', 'warn');
        }
      });

      root.querySelector('#export-data')?.addEventListener('click', () => {
        const payload = {
          exportedAt: new Date().toISOString(),
          app: 'VocaBloom Web',
          version: 1,
          state: store.state
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `vocabloom-backup-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast('학습 기록을 JSON 파일로 내려받았어요.', 'success', 'download');
      });

      root.querySelector('#open-github')?.addEventListener('click', () => {
        window.open('https://github.com/euijunlee/EngVocaAppNew', '_blank', 'noopener');
      });

      root.querySelector('#restart-onboarding')?.addEventListener('click', async () => {
        const yes = await confirmDialog({
          title: '초기 설정 다시 하기',
          message: '이름과 캐릭터를 다시 고릅니다. 학습 기록·오답·즐겨찾기는 그대로 남습니다. 계속할까요?',
          confirmLabel: '다시 하기',
          iconName: 'refresh',
          danger: true
        });
        if (!yes) return;
        store.resetProfileOnboarding();
        ctx.navigate('#/name-entry', { replace: true });
      });
    }
  };
}

/* =============================================================== deck detail */
export function deck(ctx) {
  const deckItem = store.getDeck(ctx.params[0]);
  if (!deckItem) {
    return missingScreen(ctx, '단어장을 찾을 수 없습니다', '삭제되었거나 주소가 올바르지 않습니다.', '#/library');
  }
  const words = store.getDeckWords(deckItem);
  const stats = store.deckStats(deckItem);
  const started = words.filter((word) => (store.getProgress(word.id)?.status || 'NEW') !== 'NEW').length;
  const mastered = words.filter((word) => store.getProgress(word.id)?.status === 'MASTERED').length;
  const editable = deckItem.type === 'USER';
  const shown = words.slice(0, 200);
  const candidates = editable
    ? store.allWords
      .filter((word) => !deckItem.words.includes(String(word.id)))
      .filter((word) => !deckQuery || looseKey(word.term).includes(looseKey(deckQuery)) || looseKey(word.meaning).includes(looseKey(deckQuery)))
      .slice(0, 30)
    : [];

  const html = `<div class="page focused">
    ${topBar(deckItem.name, { back: '#/library', subtitle: `단어 ${words.length}개`, actions: tag(editable ? '내 단어장' : '기본 단어장') })}
    <div class="stack-lg">
      <section class="card">
        <img class="deck-hero" src="${editable ? 'assets/illust_my_vocabulary.png' : 'assets/illust_essential_deck.png'}" alt="">
        <div class="plan-top mt-3">
          ${progressRing(words.length ? Math.round((started * 100) / words.length) : 0, `${started}/${words.length}`, '학습 시작')}
          <div class="grow">
            <p class="small muted">${escapeHtml(deckItem.description || '이 단어장의 단어로 바로 학습을 시작할 수 있습니다.')}</p>
            ${statRow([
              { label: '학습 시작', value: `${started}` },
              { label: '암기 완료', value: `${mastered}` }
            ])}
          </div>
        </div>
        <button type="button" class="btn primary mt-3" data-deck-start ${words.length ? '' : 'disabled'}>${icon('play', 17)}이 단어장으로 학습</button>
        <button type="button" class="btn secondary mt-2" data-deck-flashcard ${words.length ? '' : 'disabled'}>${icon('flip', 17)}플래시카드로 보기</button>
        ${editable ? `<div class="btn-row mt-3">
          <button type="button" class="btn secondary" id="rename-deck">${icon('edit', 16)}정보 바꾸기</button>
          <button type="button" class="btn danger" id="delete-deck">${icon('trash', 16)}단어장 삭제</button>
        </div>` : ''}
      </section>

      <section>
        ${sectionHeader('단어 목록', words.length > 200 ? `전체 ${words.length}개 중 200개만 표시합니다.` : '', tag(`${words.length}개`))}
        ${words.length
          ? `<div class="word-list mt-2">${shown.map((word) => wordRow(word, {
              sideHtml: editable
                ? `<button type="button" class="icon-btn danger" data-remove-word="${escapeAttr(word.id)}" aria-label="${escapeAttr(word.term)} 빼기">${icon('trash', 18)}</button><button type="button" class="icon-btn" data-speak="${escapeAttr(word.term)}" aria-label="발음 듣기">${icon('volume', 18)}</button>`
                : undefined
            })).join('')}</div>`
          : `<div class="card mt-2">${emptyState({
              title: '단어가 없습니다',
              message: editable ? '아래에서 단어를 추가해 보세요.' : '이 단어장에 연결된 단어가 없습니다.',
              image: 'assets/illust_my_vocabulary.png'
            })}</div>`}
      </section>

      ${editable ? `<section class="card">
        ${cardHeader('단어 추가', '전체 단어에서 검색해 이 단어장에 넣을 수 있습니다.')}
        <div class="search-wrap">
          ${icon('search', 18, 'search-ico')}
          <input class="input" id="deck-add-search" type="search" maxlength="${MAX_QUERY_LENGTH}" placeholder="단어나 뜻 검색" value="${escapeAttr(deckQuery)}">
        </div>
        <div class="word-list mt-3" id="deck-candidates">
          ${candidates.map((word) => wordRow(word, {
            actions: false,
            showStatus: false,
            sideHtml: `<button type="button" class="icon-btn add" data-add-word="${escapeAttr(word.id)}" aria-label="${escapeAttr(word.term)} 추가하기">${icon('plus', 19)}</button>`
          })).join('') || `<div class="tiny muted center">${deckQuery ? '추가할 수 있는 단어가 없습니다.' : '추가할 수 있는 단어가 없습니다.'}</div>`}
        </div>
      </section>` : ''}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelector('[data-deck-start]')?.addEventListener('click', () => {
        beginSession(ctx, {
          mode: 'DECK', deckId: deckItem.id, types: [], gradeLevels: [],
          emptyMessage: '이 단어장에는 학습할 단어가 없습니다.'
        });
      });
      root.querySelector('[data-deck-flashcard]')?.addEventListener('click', () => {
        beginSession(ctx, {
          mode: 'FLASHCARD', flashcard: true, deckId: deckItem.id, types: [], gradeLevels: [],
          emptyMessage: '이 단어장에는 볼 카드가 없습니다.'
        });
      });
      root.querySelector('#rename-deck')?.addEventListener('click', () => {
        deckFormModal(deckItem, () => ctx.rerender());
      });
      root.querySelector('#delete-deck')?.addEventListener('click', async () => {
        const yes = await confirmDialog({
          title: '단어장 삭제',
          message: `‘${deckItem.name}’ 단어장을 삭제합니다. 안에 있는 단어와 학습 기록은 지워지지 않습니다. 계속할까요?`,
          confirmLabel: '삭제',
          danger: true,
          iconName: 'trash'
        });
        if (!yes) return;
        store.deleteDeck(deckItem.id);
        toast('단어장을 삭제했어요.', 'success', 'check');
        ctx.navigate('#/library');
      });
      root.querySelectorAll('[data-remove-word]').forEach((button) => {
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          const word = store.getWord(button.dataset.removeWord);
          store.removeWordFromDeck(deckItem.id, button.dataset.removeWord);
          toast(`${word?.term || '단어'}을(를) 뺐어요.`, '', 'check');
          ctx.rerender();
        });
      });
      root.querySelectorAll('[data-add-word]').forEach((button) => {
        button.addEventListener('click', (event) => {
          event.stopPropagation();
          const word = store.getWord(button.dataset.addWord);
          store.addWordToDeck(deckItem.id, button.dataset.addWord);
          toast(`${word?.term || '단어'}을(를) 추가했어요.`, 'success', 'check');
          ctx.rerender();
        });
      });
      root.querySelector('#deck-add-search')?.addEventListener('input', (event) => {
        deckQuery = event.target.value.slice(0, MAX_QUERY_LENGTH);
        ctx.rerender({ preserveScroll: true, preserveFocus: '#deck-add-search' });
      });
    }
  };
}

let deckQuery = '';

/* =============================================================== word detail */
function senseEditorModal(sense, onSaved) {
  const current = sense || null;
  const body = `
    <div class="form-grid">
      ${current ? `<div class="tiny muted">현재 뜻: ${escapeHtml(current.meaning)}</div>` : ''}
      <div class="field"><label for="sense-meaning">한글 뜻</label>
        <textarea class="textarea" id="sense-meaning" maxlength="120" placeholder="예: ~할 수 있는">${escapeHtml(current?.meaning || '')}</textarea>
      </div>
      <div class="field"><label for="sense-pos">품사</label>
        <select class="select" id="sense-pos">
          <option value="">선택해 주세요</option>
          ${POS_CHOICES.map((pos) => `<option value="${escapeAttr(pos)}" ${current?.pos === pos ? 'selected' : ''}>${escapeHtml(pos)}</option>`).join('')}
        </select>
      </div>
    </div>`;
  openModal({
    title: current ? '단어 뜻 수정' : '새로운 뜻 추가',
    iconName: current ? 'edit' : 'plus',
    body,
    actions: [
      { label: '취소', kind: 'secondary' },
      {
        label: '저장', kind: 'primary', onClick: ({ modal }) => {
          const meaning = modal.querySelector('#sense-meaning').value.trim();
          const pos = modal.querySelector('#sense-pos').value;
          if (!meaning) { toast('한글 뜻을 입력해 주세요.', 'warning', 'warn'); return false; }
          if (!pos) { toast('품사를 선택해 주세요.', 'warning', 'warn'); return false; }
          if (onSaved(meaning, pos) === false) return false;
          return true;
        }
      }
    ]
  });
}

export function word(ctx) {
  const item = store.getWord(ctx.params[0]);
  if (!item) {
    return missingScreen(ctx, '단어를 찾을 수 없습니다', '삭제되었거나 주소가 올바르지 않습니다.', '#/library');
  }
  const senses = store.getSenses(item.id);
  const visible = senses.filter((sense) => !sense.hidden);
  const hidden = senses.filter((sense) => sense.hidden);
  const progress = store.getProgress(item.id);
  const wrongCount = store.wrongCountFor(item.id);
  const favorite = store.isFavorite(item.id);
  const anyModified = senses.some((sense) => sense.isModified);

  const actions = `${favoriteButton(item.id, favorite)}
    <button type="button" class="icon-btn" id="word-more" aria-label="더보기">${icon('more', 20)}</button>
    ${item.isUser ? `<button type="button" class="btn small soft" data-go="#/word-edit/${encodeURIComponent(item.id)}">편집</button>` : ''}`;

  const html = `<div class="page focused">
    ${topBar('단어 상세', { back: 'back', actions })}
    <div class="stack-lg">
      <section class="card">
        <div class="row">
          <div class="grow">
            <h2 class="detail-term">${escapeHtml(item.term)}</h2>
            ${item.ipa ? `<span class="phonetic-pill">${escapeHtml(item.ipa)}</span>` : ''}
          </div>
          <button type="button" class="talk-btn" data-speak="${escapeAttr(item.term)}">${icon('volume', 17)}발음</button>
        </div>
        <div class="row wrap mt-3">
          ${tag(gradeLabel(item.grade), 'lavender')}
          ${tag(typeLabel(item.type))}
          ${tag(levelLabel(item.level), 'outline')}
          ${progress && progress.status !== 'NEW' ? tag(statusLabel(progress.status), progress.status === 'MASTERED' ? 'success' : progress.status === 'REVIEW' ? 'mint' : 'warning') : ''}
          ${wrongCount > 0 ? tag(`오답 ${wrongCount}회`, 'danger') : ''}
          ${item.isUser ? tag('내 단어', 'outline') : ''}
        </div>
        ${item.pos ? `<div class="detail-row mt-3">${icon('info', 17)}<span class="k">품사</span><span class="v">${escapeHtml(item.pos)}</span></div>` : ''}
        <button type="button" class="detail-row" id="word-synonym">${icon('info', 17)}<span class="k">유의어</span><span class="v">준비 중 ${icon('next', 15)}</span></button>
        <div class="mt-3">${sectionHeader('주요 뜻')}</div>
        <p class="meaning-main">${escapeHtml(visible[0]?.meaning || item.meaning || '표시할 뜻이 없습니다.')}</p>
      </section>

      <section class="card">
        ${cardHeader('학습 정보', '', iconTile('chart', 'lavender'))}
        ${kv('학습 상태', statusLabel(progress?.status || 'NEW'))}
        ${kv('복습 예정', progress ? dueText(progress.dueAt) : '아직 학습하지 않음')}
        ${kv('정답 / 오답 횟수', `${progress?.totalCorrect || 0} / ${progress?.wrongCount || 0}`)}
        ${kv('오답노트 기록', wrongCount ? `${wrongCount}회` : '없음')}
      </section>

      ${item.example ? `<section class="accordion open" id="example-accordion">
        <button type="button" data-accordion="example-accordion"><span>${icon('bookOpen', 18)} 예문</span><span class="chev">${icon('down', 18)}</span></button>
        <div class="acc-body">
          <div>${escapeHtml(item.example)}</div>
          ${item.exampleKo ? `<div class="tiny muted mt-2">${escapeHtml(item.exampleKo)}</div>` : ''}
        </div>
      </section>` : ''}

      <section class="card">
        ${sectionHeader('단어 뜻', '뜻별로 수정·추가·순서 변경할 수 있어요', tag(`${visible.length}개`))}
        <div class="mt-2">
          ${visible.map((sense, index) => `<div class="sense-item">
            <div class="row">
              <div class="grow">
                <div class="pos">${escapeHtml(sense.pos || '품사 없음')}</div>
                <div class="meaning">${escapeHtml(sense.meaning)}</div>
                ${sense.isModified ? `<div class="tiny accent">${sense.origin === 'USER' ? '직접 추가한 뜻' : '수정한 뜻'}</div>` : ''}
              </div>
              <button type="button" class="icon-btn" data-edit-sense="${escapeAttr(sense.key)}" aria-label="뜻 수정">${icon('edit', 18)}</button>
            </div>
            <div class="sense-actions">
              ${index > 0 ? `<button type="button" class="text-btn" data-move-sense="${escapeAttr(sense.key)}" data-direction="-1">위로</button>` : ''}
              ${index < visible.length - 1 ? `<button type="button" class="text-btn" data-move-sense="${escapeAttr(sense.key)}" data-direction="1">아래로</button>` : ''}
              <button type="button" class="text-btn danger" data-delete-sense="${escapeAttr(sense.key)}" data-origin="${escapeAttr(sense.origin || 'SEED')}">${sense.origin === 'USER' ? '삭제' : '숨기기'}</button>
              ${sense.origin === 'SEED' && sense.isModified ? `<button type="button" class="text-btn" data-restore-sense="${escapeAttr(sense.key)}">원본 복원</button>` : ''}
            </div>
          </div>`).join('') || '<div class="tiny muted center">표시할 뜻이 없습니다.</div>'}
        </div>
        ${hidden.length ? `<div class="hidden-senses mt-2">${hidden.map((sense) => `<div class="row"><span class="grow tiny muted">숨긴 뜻: ${escapeHtml(sense.originalMeaning || sense.meaning)}</span><button type="button" class="text-btn" data-restore-sense="${escapeAttr(sense.key)}">복원</button></div>`).join('')}</div>` : ''}
        <button type="button" class="btn primary mt-3" id="add-sense">${icon('plus', 17)}새로운 뜻 추가</button>
        ${anyModified ? `<button type="button" class="text-btn block mt-2" id="restore-all-senses">기본 뜻으로 복원</button>` : ''}
      </section>

      <section class="accordion" id="info-accordion">
        <button type="button" data-accordion="info-accordion"><span>${icon('info', 18)} 단어 정보</span><span class="chev">${icon('down', 18)}</span></button>
        <div class="acc-body hidden">
          ${kv('학년 근거', gradeLabel(item.grade))}
          ${kv('유형', typeLabel(item.type))}
          ${kv('수준', levelLabel(item.level))}
          ${kv('데이터 출처', item.isUser ? '내가 추가' : item.source === 'BUNDLED_RELEASE' ? '검수 단어 데이터' : '기존 번들 데이터')}
        </div>
      </section>
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelector('#word-more')?.addEventListener('click', () => toast('더보기와 유의어 기능은 준비 중입니다.', '', 'info'));
      root.querySelector('#word-synonym')?.addEventListener('click', () => toast('유의어 기능은 준비 중입니다.', '', 'info'));
      root.querySelectorAll('[data-accordion]').forEach((button) => {
        button.addEventListener('click', () => {
          const box = root.querySelector(`#${button.dataset.accordion}`);
          box?.classList.toggle('open');
          const body = box?.querySelector('.acc-body');
          body?.classList.toggle('hidden');
        });
      });

      root.querySelector('#add-sense')?.addEventListener('click', () => {
        senseEditorModal(null, (meaning, pos) => {
          if (!store.saveSense(item.id, null, meaning, pos)) return false;
          toast('뜻을 추가했어요.', 'success', 'check');
          ctx.rerender();
          return true;
        });
      });

      root.querySelectorAll('[data-edit-sense]').forEach((button) => {
        button.addEventListener('click', () => {
          const sense = store.getSenses(item.id).find((entry) => entry.key === button.dataset.editSense);
          if (!sense) return;
          senseEditorModal(sense, (meaning, pos) => {
            if (!store.saveSense(item.id, sense.key, meaning, pos)) return false;
            toast('뜻을 수정했어요.', 'success', 'check');
            ctx.rerender();
            return true;
          });
        });
      });

      root.querySelectorAll('[data-move-sense]').forEach((button) => {
        button.addEventListener('click', () => {
          store.moveSense(item.id, button.dataset.moveSense, Number(button.dataset.direction));
          ctx.rerender();
        });
      });

      root.querySelectorAll('[data-restore-sense]').forEach((button) => {
        button.addEventListener('click', () => {
          store.restoreSense(item.id, button.dataset.restoreSense);
          toast('뜻을 복원했어요.', 'success', 'check');
          ctx.rerender();
        });
      });

      root.querySelectorAll('[data-delete-sense]').forEach((button) => {
        button.addEventListener('click', async () => {
          const key = button.dataset.deleteSense;
          const sense = store.getSenses(item.id).find((entry) => entry.key === key);
          if (!sense) return;
          const isUser = sense.origin === 'USER';
          const yes = await confirmDialog({
            title: isUser ? '추가한 뜻 삭제' : '기본 뜻 숨기기',
            message: `${sense.meaning} — 이 단어의 뜻만 변경합니다. 계속할까요?`,
            confirmLabel: isUser ? '삭제' : '숨기기',
            danger: isUser,
            iconName: isUser ? 'trash' : 'eyeOff'
          });
          if (!yes) return;
          if (isUser) store.deleteSense(item.id, key);
          else store.hideSense(item.id, key);
          toast(isUser ? '뜻을 삭제했어요.' : '뜻을 숨겼어요.', 'success', 'check');
          ctx.rerender();
        });
      });

      root.querySelector('#restore-all-senses')?.addEventListener('click', async () => {
        const yes = await confirmDialog({
          title: '기본 뜻으로 복원',
          message: '이 단어에서 수정·추가·숨김·순서 변경한 뜻을 모두 지웁니다. 다른 단어에는 영향을 주지 않습니다. 복원할까요?',
          confirmLabel: '복원',
          iconName: 'refresh'
        });
        if (!yes) return;
        store.restoreAllSenses(item.id);
        toast('기본 뜻으로 복원했어요.', 'success', 'check');
        ctx.rerender();
      });
    }
  };
}

export function missingScreen(ctx, title, message, back = '#/home') {
  return {
    html: `<div class="page focused">
      ${topBar('안내', { back })}
      <div class="card">${emptyState({ title, message, iconName: 'info', actionLabel: '홈으로', actionHash: '#/home' })}</div>
    </div>`,
    mount() {}
  };
}

/* =============================================================== quiz */
function quizRedirect(ctx, session) {
  if (!session) return missingScreen(ctx, '학습을 찾을 수 없습니다', '세션이 삭제되었거나 주소가 올바르지 않습니다.', '#/test');
  if (session.mode === 'FLASHCARD') {
    queueMicrotask(() => ctx.navigate(flashcardHref(session.id), { replace: true }));
    return { html: `<div class="page focused"><div class="card">${emptyState({ title: '플래시카드로 이동하는 중…', iconName: 'flip' })}</div></div>`, mount() {} };
  }
  return null;
}

function submitQuizAnswer(ctx, session, question, total) {
  if (!quizView || quizView.revealed) return;
  if (question.type === 'TYPING_EN' && !quizView.typed.trim()) return;
  if (question.type !== 'TYPING_EN' && quizView.selectedIndex == null) return;
  const result = store.submitAnswer({
    sessionId: session.id,
    question,
    mode: session.mode,
    userAnswer: question.type === 'TYPING_EN' ? quizView.typed.slice(0, MAX_ANSWER_LENGTH) : null,
    selectedIndex: question.type === 'TYPING_EN' ? null : quizView.selectedIndex,
    totalQuestions: total
  });
  if (!result.accepted) {
    toast('이미 채점된 문제입니다.', 'warning', 'info');
    return;
  }
  quizView.revealed = true;
  quizView.isCorrect = Boolean(result.evaluation?.isCorrect);
  ctx.rerender({ preserveScroll: true });
}

export function quiz(ctx) {
  const session = store.getSession(ctx.params[0]);
  const redirected = quizRedirect(ctx, session);
  if (redirected) return redirected;
  const questions = store.buildQuestions(session);
  if (!questions.length) {
    return missingScreen(ctx, '문제를 불러오지 못했습니다', '문제 데이터가 없습니다. 다른 학습을 시작해 주세요.', '#/test');
  }

  const answered = store.answeredSequences(session.id);
  const firstIndex = questions.findIndex((question) => !answered.has(question.sequence));
  const showingFeedback = Boolean(
    quizView &&
    Number(quizView.sessionId) === Number(session.id) &&
    quizView.revealed &&
    questions.some((question) => question.sequence === quizView.sequence)
  );

  if (!showingFeedback && firstIndex < 0) {
    store.completeSession(session.id);
    queueMicrotask(() => ctx.navigate(resultHref(session.id), { replace: true }));
    return { html: `<div class="page focused"><div class="card">${emptyState({ title: '결과를 불러오는 중…', iconName: 'trophy' })}</div></div>`, mount() {} };
  }

  if (!quizView || Number(quizView.sessionId) !== Number(session.id)) {
    quizView = {
      sessionId: session.id,
      sequence: questions[Math.max(0, firstIndex)].sequence,
      selectedIndex: null,
      typed: '',
      revealed: false,
      isCorrect: null
    };
  }
  let question = questions.find((item) => item.sequence === quizView.sequence);
  if (!question || (!quizView.revealed && answered.has(question.sequence))) {
    const index = Math.max(0, questions.findIndex((item) => !answered.has(item.sequence)));
    question = questions[index];
    quizView = { sessionId: session.id, sequence: question.sequence, selectedIndex: null, typed: '', revealed: false, isCorrect: null };
  }

  const position = questions.findIndex((item) => item.sequence === question.sequence) + 1;
  const total = questions.length;
  const latest = store.getSession(session.id);
  const revealed = quizView.revealed;
  const isLast = position >= total;
  const promptIsKorean = question.type === 'CHOICE_KO_TO_EN' || question.type === 'TYPING_EN';
  const choices = question.choices || [];

  const choiceHtml = choices.map((text, index) => {
    const classes = ['choice'];
    if (!revealed && quizView.selectedIndex === index) classes.push('selected');
    if (revealed && index === question.correctChoiceIndex) classes.push('correct');
    if (revealed && quizView.selectedIndex === index && index !== question.correctChoiceIndex) classes.push('wrong');
    return `<button type="button" class="${classes.join(' ')}" data-quiz-choice="${index}" ${revealed ? 'disabled' : ''}>
      <span class="num">${index + 1}</span><span class="grow">${escapeHtml(text)}</span>
    </button>`;
  }).join('');

  const feedback = revealed ? `
    <div class="feedback ${quizView.isCorrect ? 'correct' : 'wrong'}">
      <div class="grow">
        <div class="fb-title">${quizView.isCorrect ? '정답입니다' : '오답입니다'}</div>
        <div class="fb-detail">뜻: ${escapeHtml(store.mainMeaning(question.vocabulary))}</div>
        ${!quizView.isCorrect ? `<div class="fb-answer">정답: ${escapeHtml(question.acceptedAnswers?.[0] || (choices[question.correctChoiceIndex] ?? question.vocabulary.term))}</div>` : ''}
      </div>
      ${quizView.isCorrect ? `<img src="assets/illust_correct_result.png" alt="">` : ''}
    </div>
    ${question.vocabulary.example ? `<div class="card">
      <div class="tiny muted">예문</div>
      <div class="mt-2">${escapeHtml(question.vocabulary.example)}</div>
      ${question.vocabulary.exampleKo ? `<div class="small muted mt-2">${escapeHtml(question.vocabulary.exampleKo)}</div>` : ''}
    </div>` : ''}
  ` : '';

  const html = `<div class="quiz-shell">
    ${topBar('확인 테스트', { back: '#/test', actions: `<span class="tag">${escapeHtml(sessionModeLabel(session.mode))}</span>` })}
    <div class="quiz-meta">${escapeHtml(sessionModeLabel(session.mode))} · ${position} / ${total} · 정답 ${latest?.correctCount || 0}</div>
    ${progressBar(Math.round((position / total) * 100), `${position} / ${total}`)}

    <div class="stack-lg mt-3">
      <section class="card question-card">
        <div class="question-tags">
          ${tag(gradeLabel(question.vocabulary.grade), 'lavender')}
          ${tag(questionTypeLabel(question.type))}
          <span class="grow"></span>
          ${question.type === 'CHOICE_EN_TO_KO' ? `<button type="button" class="talk-btn" data-speak="${escapeAttr(question.vocabulary.term)}">${icon('volume', 16)}발음</button>` : ''}
        </div>
        <div class="question-prompt ${promptIsKorean ? 'ko' : ''}">${escapeHtml(question.prompt)}</div>
        ${question.type === 'CHOICE_EN_TO_KO' && question.vocabulary.ipa ? `<div class="phonetic-pill center-pill">${escapeHtml(question.vocabulary.ipa)}</div>` : ''}
        ${question.type !== 'CHOICE_EN_TO_KO' && question.vocabulary.pos ? `<div class="question-sub">품사: ${escapeHtml(question.vocabulary.pos)}</div>` : ''}
      </section>

      ${question.type === 'TYPING_EN' ? `
        <div class="field">
          <label for="quiz-typed">영어로 입력하세요</label>
          <input class="input" id="quiz-typed" type="text" maxlength="${MAX_ANSWER_LENGTH}" autocomplete="off" autocapitalize="off"
            spellcheck="false" placeholder="영어 단어를 입력" value="${escapeAttr(quizView.typed)}" ${revealed ? 'disabled' : ''}>
          <div class="tiny muted">대소문자와 앞뒤 공백은 구분하지 않습니다. 철자가 정확해야 정답으로 인정됩니다.</div>
        </div>` : `<div class="choice-list">${choiceHtml}</div>`}

      ${feedback}
    </div>

    <div class="quiz-actions">
      ${revealed
        ? `<button type="button" class="btn primary" data-quiz-next>${icon('next', 18)}${isLast ? '결과 보기' : '다음 문제'}</button>`
        : `<button type="button" class="btn primary" data-quiz-submit ${question.type === 'TYPING_EN' ? (quizView.typed.trim() ? '' : 'disabled') : (quizView.selectedIndex != null ? '' : 'disabled')}>${icon('check', 18)}정답 확인</button>`}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelectorAll('[data-quiz-choice]').forEach((button) => {
        button.addEventListener('click', () => {
          if (quizView.revealed) return;
          quizView.selectedIndex = Number(button.dataset.quizChoice);
          root.querySelectorAll('[data-quiz-choice]').forEach((item) => item.classList.toggle('selected', item === button));
          const submit = root.querySelector('[data-quiz-submit]');
          if (submit) submit.disabled = false;
        });
      });

      const typed = root.querySelector('#quiz-typed');
      if (typed) {
        typed.addEventListener('input', () => {
          quizView.typed = typed.value.slice(0, MAX_ANSWER_LENGTH);
          const submit = root.querySelector('[data-quiz-submit]');
          if (submit) submit.disabled = !typed.value.trim();
        });
        typed.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            submitQuizAnswer(ctx, session, question, total);
          }
        });
        if (!revealed) setTimeout(() => { try { typed.focus({ preventScroll: true }); } catch { /* ignored */ } }, 60);
      }

      root.querySelector('[data-quiz-submit]')?.addEventListener('click', () => {
        submitQuizAnswer(ctx, session, question, total);
      });

      root.querySelector('[data-quiz-next]')?.addEventListener('click', () => {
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
          typed: '',
          revealed: false,
          isCorrect: null
        };
        ctx.rerender();
      });

      if (revealed) {
        setTimeout(() => {
          root.querySelector('.feedback')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }, 40);
      }
    }
  };
}

/* =============================================================== flashcard */
export function flashcard(ctx) {
  const session = store.getSession(ctx.params[0]);
  if (!session) return missingScreen(ctx, '학습을 찾을 수 없습니다', '세션이 삭제되었거나 주소가 올바르지 않습니다.', '#/test');
  if (session.mode !== 'FLASHCARD') {
    queueMicrotask(() => ctx.navigate(quizHref(session.id), { replace: true }));
    return { html: `<div class="page focused"><div class="card">${emptyState({ title: '퀴즈로 이동하는 중…', iconName: 'test' })}</div></div>`, mount() {} };
  }
  const cards = store.buildQuestions(session);
  if (!cards.length) return missingScreen(ctx, '카드를 불러오지 못했습니다', '이 세션에는 카드가 없습니다.', '#/test');

  if (!flashcardView || Number(flashcardView.sessionId) !== Number(session.id)) {
    const answers = store.sessionAnswers(session.id);
    const answered = new Set(answers.map((answer) => answer.sequenceInSession));
    let index = cards.findIndex((card) => !answered.has(card.sequence));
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
    const html = `<div class="quiz-shell">
      ${topBar('플래시카드', { back: '#/test' })}
      <div class="card mt-3">
        <div class="card-title">카드 학습을 마쳤습니다</div>
        <div class="small muted mt-2">알았어요 ${flashcardView.knownCount} · 다시 보기 ${flashcardView.againCount}</div>
        <div class="mt-2">${infoBanner('이 결과는 복습 일정에 반영되지 않습니다. 실제 복습 간격은 퀴즈 정답을 기준으로 정해집니다.')}</div>
        <button type="button" class="btn primary mt-3" data-fc-finish>${icon('trophy', 17)}결과 보기</button>
        <button type="button" class="btn secondary mt-2" data-fc-restart>${icon('refresh', 17)}카드 다시 보기</button>
        <button type="button" class="btn ghost mt-2" data-go="#/home">홈으로</button>
      </div>
    </div>`;
    return {
      html,
      mount(root) {
        root.querySelector('[data-fc-finish]')?.addEventListener('click', () => {
          store.completeSession(session.id);
          flashcardView = null;
          ctx.navigate(resultHref(session.id));
        });
        root.querySelector('[data-fc-restart]')?.addEventListener('click', () => {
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
  const word = card.vocabulary;
  const position = flashcardView.index + 1;
  const total = cards.length;
  const listening = new Set(store.sessionAnswers(session.id).filter((answer) => !answer.isCorrect).map((answer) => String(answer.vocabularyId)));

  const html = `<div class="quiz-shell">
    ${topBar('플래시카드', { back: 'back', actions: tag(`${position}/${total}`) })}
    <div class="quiz-meta">알았어요 ${flashcardView.knownCount} · 다시 보기 ${flashcardView.againCount}</div>
    ${progressBar(Math.round((position / total) * 100), `${position} / ${total}`)}

    <div class="flash-card mt-3" id="fc-card" role="button" tabindex="0" aria-label="카드를 눌러 뜻 보기">
      <div class="flash-top">
        <div class="row wrap grow">
          ${tag(gradeLabel(word.grade), 'lavender')}
          ${tag(typeLabel(word.type))}
          ${listening.has(String(word.id)) ? tag('다시 보는 중', 'warning') : ''}
        </div>
        ${favoriteButton(word.id, store.isFavorite(word.id))}
      </div>

      <div class="flash-term">${escapeHtml(word.term)}</div>
      ${word.ipa ? `<div class="center"><span class="phonetic-pill">${escapeHtml(word.ipa)}</span></div>` : ''}
      <div class="center mt-2">
        <button type="button" class="talk-btn" data-speak="${escapeAttr(word.term)}">${icon('volume', 17)}발음 듣기</button>
      </div>

      ${flashcardView.revealed ? `<div class="flash-body">
        <div class="revealed-meaning">${escapeHtml(store.mainMeaning(word))}</div>
        ${word.pos ? `<div class="revealed-line">품사: ${escapeHtml(word.pos)}</div>` : ''}
        ${word.example ? `<div class="revealed-line">${escapeHtml(word.example)}</div>` : ''}
        ${word.exampleKo ? `<div class="tiny muted mt-2">${escapeHtml(word.exampleKo)}</div>` : ''}
      </div>` : `<div class="flash-hint">카드를 누르면 뜻이 보입니다</div>`}
    </div>

    <div class="mt-3">
      ${flashcardView.revealed
        ? `<div class="btn-row">
            <button type="button" class="btn secondary" data-fc-again>${icon('back', 17)}다시 보기</button>
            <button type="button" class="btn primary" data-fc-known>${icon('check', 17)}알았어요</button>
          </div>`
        : `<button type="button" class="btn secondary" data-fc-reveal>${icon('eye', 17)}뜻 보기</button>`}
    </div>
    <p class="tiny muted center mt-2">카드에서 고른 판단은 참고용입니다. 실제 암기 여부는 퀴즈 정답으로 판단합니다.</p>
  </div>`;

  return {
    html,
    mount(root) {
      const reveal = () => {
        if (flashcardView.revealed) return;
        flashcardView.revealed = true;
        ctx.rerender({ preserveScroll: true });
      };
      root.querySelector('[data-fc-reveal]')?.addEventListener('click', reveal);
      const cardEl = root.querySelector('#fc-card');
      cardEl?.addEventListener('click', (event) => {
        if (event.target.closest('button')) return;
        reveal();
      });
      cardEl?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); reveal(); }
      });

      const assess = (known) => {
        if (!flashcardView.revealed) return;
        const result = store.submitAnswer({
          sessionId: session.id,
          question: card,
          mode: session.mode,
          userAnswer: known ? 'known' : 'again',
          flashcardKnown: known,
          totalQuestions: total
        });
        if (!result.accepted && !result.evaluation) {
          // A repeated card (after restart) is still counted locally so the flow can finish.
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

      root.querySelector('[data-fc-known]')?.addEventListener('click', () => assess(true));
      root.querySelector('[data-fc-again]')?.addEventListener('click', () => assess(false));
    }
  };
}

/* =============================================================== result */
export function result(ctx) {
  const session = store.getSession(ctx.params[0]);
  if (!session) return missingScreen(ctx, '학습 결과를 찾을 수 없습니다', '세션이 삭제되었거나 주소가 올바르지 않습니다.', '#/profile');
  if (!session.completed) store.completeSession(session.id);
  const details = store.sessionDetails(session.id);
  const accuracy = percent(details.correctCount, details.answeredCount);
  const hasWrong = details.wrongWords.length > 0;
  const flashcardSession = session.mode === 'FLASHCARD';

  const html = `<div class="page focused">
    ${topBar('학습 결과', { back: '#/home', subtitle: sessionModeLabel(session.mode) })}
    <div class="stack-lg">
      <section class="card">
        <div class="plan-top">
          ${progressRing(accuracy, `${accuracy}%`, '정답률')}
          <div class="grow">
            ${kv('푼 문제', `${details.answeredCount}`)}
            ${kv('정답', `${details.correctCount}`)}
            ${kv('오답', `${details.wrongCount}`)}
          </div>
        </div>
        <div class="mt-3">
          ${kv('새로 학습한 어휘', `${details.newLearnedCount}개`)}
          ${kv(flashcardSession ? '카드로 확인한 어휘' : '복습 일정이 갱신된 어휘', `${details.answeredCount}개`)}
        </div>
      </section>

      ${hasWrong ? `
        <div class="feedback wrong">
          <div class="grow"><div class="fb-title">틀린 단어 ${details.wrongCount}개</div><div class="fb-detail">오답노트에 기록되었습니다. 아래에서 바로 다시 풀 수 있습니다.</div></div>
        </div>
      ` : details.answeredCount > 0 ? `
        <div class="center result-celebrate">
          <img src="assets/illust_correct_result.png" alt="">
        </div>
        <div class="feedback correct">
          <div class="grow"><div class="fb-title">틀린 단어가 없습니다</div><div class="fb-detail">이번 세션의 모든 문제를 맞혔습니다.</div></div>
        </div>
      ` : infoBanner('아직 푼 문제가 없습니다.')}

      ${hasWrong ? `<section class="card">
        ${sectionHeader('틀린 단어', '다음 복습 때 다시 출제됩니다.', tag(`${details.wrongWords.length}개`))}
        <div class="word-list mt-2">${details.wrongWords.map((word) => wordRow(word, { slim: true, actions: false, showStatus: false })).join('')}</div>
      </section>` : ''}

      ${details.learnedWords.length ? `<section class="card">
        ${sectionHeader('새로 학습한 어휘', '', tag(`${details.learnedWords.length}개`))}
        <div class="mt-2">${details.learnedWords.slice(0, 12).map((word) => `<div class="bullet-line">• ${escapeHtml(word.term)} — ${escapeHtml(store.mainMeaning(word))}</div>`).join('')}</div>
        ${details.learnedWords.length > 12 ? `<div class="tiny muted mt-2">외 ${details.learnedWords.length - 12}개</div>` : ''}
      </section>` : ''}

      <section class="card">
        ${hasWrong ? `<button type="button" class="btn primary" id="retry-wrong">${icon('refresh', 17)}틀린 단어만 다시 풀기</button>` : ''}
        <button type="button" class="btn secondary ${hasWrong ? 'mt-2' : ''}" id="retry-all" ${details.answeredCount ? '' : 'disabled'}>이 세션 전체 다시 풀기</button>
        <button type="button" class="btn secondary mt-2" data-go="#/home">홈으로</button>
      </section>

      <div class="center">
        <div class="tiny muted">오답노트에서 지금까지 틀린 단어를 모두 볼 수 있습니다.</div>
        <button type="button" class="btn secondary mt-2" data-go="#/wrong-notes">오답노트 열기</button>
      </div>
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      const retry = (onlyWrong) => {
        const next = store.retrySession(session.id, onlyWrong);
        if (!next) { toast('다시 풀 문제가 없습니다.', 'warning', 'info'); return; }
        ctx.navigate(next.mode === 'FLASHCARD' ? flashcardHref(next.id) : quizHref(next.id));
      };
      root.querySelector('#retry-wrong')?.addEventListener('click', () => retry(true));
      root.querySelector('#retry-all')?.addEventListener('click', () => retry(false));
    }
  };
}

/* =============================================================== wrong notes */
const WRONG_TABS = ['전체', '오답노트', '학습 패턴'];
const WRONG_SORTS = ['자주 틀린 순', '최근 틀린 순', '단어 순'];

function wrongAddWordCard() {
  return `<section class="card">
    ${sectionHeader('헷갈리는 단어 추가하기', '뜻이 헷갈리는 단어는 직접 추가해 단어장에서 관리할 수 있습니다.')}
    <button type="button" class="btn primary mt-2" data-go="#/word-edit">${icon('plus', 17)}새 단어 추가</button>
  </section>`;
}

export function wrongNotes(ctx) {
  const tab = clamp(Number(store.state.ui.wrongTab ?? 1), 0, 2);
  const sort = clamp(Number(store.state.ui.wrongSort) || 0, 0, 2);
  const query = String(store.state.ui.wrongQuery || '');
  const all = store.wrongNoteEntries();
  const key = looseKey(query);
  let entries = key
    ? all.filter((entry) => looseKey(entry.vocabulary.term).includes(key) || looseKey(entry.vocabulary.meaning).includes(key))
    : [...all];
  if (sort === 1) entries.sort((a, b) => b.lastAnsweredAt - a.lastAnsweredAt);
  else if (sort === 2) entries.sort((a, b) => a.vocabulary.term.toLowerCase().localeCompare(b.vocabulary.term.toLowerCase()));
  else entries.sort((a, b) => b.wrongCount - a.wrongCount || b.lastAnsweredAt - a.lastAnsweredAt);
  const totalWrongs = all.reduce((sum, entry) => sum + entry.wrongCount, 0);
  const maxWrong = all.reduce((max, entry) => Math.max(max, entry.wrongCount), 0);

  const list = entries.map((entry) => {
    const word = entry.vocabulary;
    return `<div data-wrong-row data-key="${escapeAttr(looseKey(`${word.term} ${word.meaning}`))}">
      ${wordRow(word, {
        wrongCount: entry.wrongCount,
        showStatus: false,
        sideHtml: `<div class="wrong-side">
          ${favoriteButton(word.id, store.isFavorite(word.id))}
          <span class="tiny muted">${escapeHtml(lastSeenText(entry.lastAnsweredAt))}</span>
          ${tag(entry.lastWasCorrect ? '최근 정답' : '최근 오답', entry.lastWasCorrect ? 'success' : 'warning')}
        </div>`
      })}
    </div>`;
  }).join('');

  const html = `<div class="page focused">
    ${topBar('학습 통계', { back: 'back', subtitle: '오답노트와 학습 기록' })}
    <div class="pill-tabs">
      ${WRONG_TABS.map((label, index) => `<button type="button" class="${tab === index ? 'selected' : ''}" data-wrong-tab="${index}">${label}</button>`).join('')}
    </div>

    ${tab === 2 ? `
      <div class="card mt-3">
        ${emptyState({
          title: '학습 패턴 분석은 준비 중이에요',
          message: '요일·시간대별 학습 습관을 분석해 보여 드릴 예정입니다. 그동안은 오답노트로 복습해 보세요.',
          iconName: 'chart',
          actionLabel: '오답노트 보기',
          actionId: 'go-wrong-tab'
        })}
      </div>
      <div class="mt-3">${wrongAddWordCard()}</div>
    ` : `
      <section class="card tint-pink mt-3 clickable" ${all.length ? 'id="wrong-practice-card" role="button" tabindex="0"' : ''}>
        <div class="row">
          <div class="grow">
            <div class="wrong-big">틀린 단어 ${all.length}개</div>
            <div class="small">틀린 단어를 집중 복습해요!</div>
          </div>
          <img class="wrong-illust" src="assets/illust_wrong_answer.png" alt="">
          ${icon('next', 20)}
        </div>
      </section>

      <button type="button" class="btn primary mt-3" id="wrong-practice" ${all.length ? '' : 'disabled'}>${icon('play', 17)}오답만 다시 풀기</button>
      <p class="tiny muted mt-2">틀린 기록은 남고, 최근 정답 여부를 함께 보여 줍니다. 맞힌 뒤에도 복습이 필요하면 이 목록에서 다시 풀 수 있어요.</p>

      <section class="card mt-3">
        ${sectionHeader('요약', '이 화면이 가진 값만 셉니다.')}
        ${statRow([
          { label: '오답 단어', value: `${all.length}` },
          { label: '오답 횟수 합계', value: `${totalWrongs}` },
          { label: '가장 자주 틀림', value: `${maxWrong}회` }
        ])}
      </section>

      <div class="mt-3">${sectionHeader('틀린 단어 목록', '', `<span class="tag" id="wrong-visible-count">${entries.length}개</span>`)}</div>

      ${tab === 1 && all.length ? `
        <div class="search-wrap mt-2">
          ${icon('search', 18, 'search-ico')}
          <input class="input" id="wrong-search" type="search" maxlength="${MAX_QUERY_LENGTH}" placeholder="단어나 뜻 검색" value="${escapeAttr(query)}">
        </div>
        <div class="pill-tabs mt-2">
          ${WRONG_SORTS.map((label, index) => `<button type="button" class="${sort === index ? 'selected' : ''}" data-wrong-sort="${index}">${label}</button>`).join('')}
        </div>
      ` : ''}

      ${all.length === 0
        ? `<div class="card mt-2">${emptyState({
            title: '틀린 단어가 없습니다',
            message: '퀴즈에서 틀린 단어가 여기에 쌓입니다. 아직 학습을 하지 않았다면 오늘의 학습을 시작해 보세요.',
            image: 'assets/illust_wrong_answer.png',
            actionLabel: '오늘의 학습',
            actionHash: '#/home'
          })}</div>`
        : `<div class="word-list mt-2" id="wrong-list">${list || `<div class="card">${emptyState({ title: '검색 결과가 없습니다', message: '다른 검색어로 찾아보세요.', iconName: 'search' })}</div>`}</div>
           <div class="list-note tiny muted">전체 ${all.length}개 중 <span id="wrong-visible-inline">${entries.length}</span>개 표시</div>`}

      <div class="mt-3">${wrongAddWordCard()}</div>
    `}
  </div>`;

  return {
    html,
    mount(root) {
      const startPractice = () => {
        beginSession(ctx, {
          mode: 'WRONG_NOTE',
          emptyMessage: '지금 학습 범위에서 다시 풀 오답이 없습니다. 학습통계에서 범위를 넓혀 보세요.'
        });
      };
      root.querySelectorAll('[data-wrong-tab]').forEach((button) => {
        button.addEventListener('click', () => {
          store.state.ui.wrongTab = Number(button.dataset.wrongTab);
          store.save();
          ctx.rerender();
        });
      });
      root.querySelector('#go-wrong-tab')?.addEventListener('click', () => {
        store.state.ui.wrongTab = 1;
        store.save();
        ctx.rerender();
      });
      root.querySelectorAll('[data-wrong-sort]').forEach((button) => {
        button.addEventListener('click', () => {
          store.state.ui.wrongSort = Number(button.dataset.wrongSort);
          store.save();
          ctx.rerender();
        });
      });
      root.querySelector('#wrong-practice')?.addEventListener('click', startPractice);
      const practiceCard = root.querySelector('#wrong-practice-card');
      practiceCard?.addEventListener('click', startPractice);
      practiceCard?.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); startPractice(); }
      });

      const search = root.querySelector('#wrong-search');
      if (search) {
        search.addEventListener('input', () => {
          const value = looseKey(search.value);
          store.state.ui.wrongQuery = search.value.slice(0, MAX_QUERY_LENGTH);
          store.save();
          let visible = 0;
          root.querySelectorAll('[data-wrong-row]').forEach((row) => {
            const match = !value || String(row.dataset.key || '').includes(value);
            row.classList.toggle('hidden', !match);
            if (match) visible += 1;
          });
          const label = root.querySelector('#wrong-visible-count');
          const inline = root.querySelector('#wrong-visible-inline');
          if (label) label.textContent = `${visible}개`;
          if (inline) inline.textContent = `${visible}`;
        });
      }
    }
  };
}

/* =============================================================== word edit */
export function wordEdit(ctx) {
  const editingId = ctx.params[0] || null;
  const existing = editingId ? store.getWord(editingId) : null;
  if (editingId && !existing) {
    return missingScreen(ctx, '단어를 찾을 수 없습니다', '삭제되었거나 주소가 올바르지 않습니다.', '#/library');
  }
  if (existing && !existing.isUser) {
    return missingScreen(ctx, '기본 단어는 여기서 편집할 수 없습니다', '기본 단어의 뜻은 단어 상세 화면에서 수정·추가할 수 있습니다.', wordHref(existing.id));
  }
  const word = existing || {
    term: '', meaning: '', type: 'WORD', grade: store.prefs.gradeLevel, level: 'STANDARD',
    pos: '', ipa: '', example: '', exampleKo: ''
  };

  const html = `<div class="page focused">
    ${topBar(existing ? '단어 편집' : '새 단어 추가', { back: '#/library', subtitle: existing ? '내가 추가한 단어' : '내 단어장에 저장됩니다' })}
    <div class="stack-lg">
      <section class="card">
        <div class="form-grid">
          <div class="field"><label for="we-term">영어 단어 / 표현 *</label>
            <input class="input" id="we-term" maxlength="80" autocomplete="off" autocapitalize="off" placeholder="예: serendipity" value="${escapeAttr(word.term)}">
          </div>
          <div class="field"><label for="we-meaning">한글 뜻 *</label>
            <input class="input" id="we-meaning" maxlength="120" placeholder="예: 뜻밖의 행운" value="${escapeAttr(word.meaning)}">
          </div>
          <div class="form-2">
            <div class="field"><label for="we-type">유형</label>
              <select class="select" id="we-type">
                ${WORD_TYPES.map((item) => `<option value="${item.code}" ${word.type === item.code ? 'selected' : ''}>${item.label}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label for="we-grade">학년</label>
              <select class="select" id="we-grade">
                ${GRADES.map((item) => `<option value="${item.code}" ${word.grade === item.code ? 'selected' : ''}>${item.label}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-2">
            <div class="field"><label for="we-level">수준</label>
              <select class="select" id="we-level">
                ${[['BASIC', '기초'], ['STANDARD', '표준'], ['ADVANCED', '심화']].map(([code, label]) => `<option value="${code}" ${word.level === code ? 'selected' : ''}>${label}</option>`).join('')}
              </select>
            </div>
            <div class="field"><label for="we-pos">품사 (선택)</label>
              <input class="input" id="we-pos" maxlength="30" placeholder="예: 명사" value="${escapeAttr(word.pos || '')}">
            </div>
          </div>
          <div class="field"><label for="we-ipa">발음기호 (선택)</label>
            <input class="input" id="we-ipa" maxlength="60" placeholder="예: /ˌserənˈdɪpəti/" value="${escapeAttr(word.ipa || '')}">
          </div>
          <div class="field"><label for="we-example">예문 (선택)</label>
            <textarea class="textarea" id="we-example" maxlength="240" placeholder="예: Finding this café was pure serendipity.">${escapeHtml(word.example || '')}</textarea>
          </div>
          <div class="field"><label for="we-example-ko">예문 해석 (선택)</label>
            <input class="input" id="we-example-ko" maxlength="240" placeholder="예: 이 카페를 찾은 것은 순전히 행운이었다." value="${escapeAttr(word.exampleKo || '')}">
          </div>
        </div>
        <div class="mt-2">${infoBanner('내가 추가한 단어는 이 기기에만 저장됩니다. 기본 단어의 뜻은 단어 상세 화면에서 뜻별로 수정할 수 있어요.')}</div>
      </section>
      <button type="button" class="btn primary" id="save-word">${icon('check', 18)}${existing ? '저장' : '단어 추가'}</button>
      ${existing ? `<button type="button" class="btn danger" id="delete-word">${icon('trash', 17)}단어 삭제</button>` : ''}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      const collect = () => ({
        term: root.querySelector('#we-term').value.trim(),
        meaning: root.querySelector('#we-meaning').value.trim(),
        type: root.querySelector('#we-type').value,
        grade: root.querySelector('#we-grade').value,
        level: root.querySelector('#we-level').value,
        pos: root.querySelector('#we-pos').value.trim(),
        ipa: root.querySelector('#we-ipa').value.trim(),
        example: root.querySelector('#we-example').value.trim(),
        exampleKo: root.querySelector('#we-example-ko').value.trim()
      });

      root.querySelector('#save-word')?.addEventListener('click', () => {
        const fields = collect();
        if (!fields.term) { toast('영어 단어나 표현을 입력해 주세요.', 'warning', 'warn'); root.querySelector('#we-term').focus(); return; }
        if (!fields.meaning) { toast('한글 뜻을 입력해 주세요.', 'warning', 'warn'); root.querySelector('#we-meaning').focus(); return; }
        const saved = existing ? (store.updateUserWord(existing.id, fields), store.getWord(existing.id)) : store.createUserWord(fields);
        toast(existing ? '단어를 수정했어요.' : '단어를 추가했어요.', 'success', 'check');
        ctx.navigate(wordHref(saved.id));
      });

      root.querySelector('#delete-word')?.addEventListener('click', async () => {
        const yes = await confirmDialog({
          title: '단어 삭제',
          message: `‘${existing.term}’ 단어를 삭제합니다. 단어장과 즐겨찾기에서도 빠지며, 학습 기록은 남습니다. 계속할까요?`,
          confirmLabel: '삭제',
          danger: true,
          iconName: 'trash'
        });
        if (!yes) return;
        store.deleteUserWord(existing.id);
        toast('단어를 삭제했어요.', 'success', 'check');
        ctx.navigate('#/library');
      });
    }
  };
}

/* =============================================================== deck edit */
export function deckEdit(ctx) {
  const editingId = ctx.params[0] || null;
  const existing = editingId ? store.getDeck(editingId) : null;
  if (editingId && (!existing || existing.type !== 'USER')) {
    return missingScreen(ctx, '단어장을 편집할 수 없습니다', '내 단어장만 이름과 설명을 바꿀 수 있습니다.', '#/library');
  }

  const html = `<div class="page focused">
    ${topBar(existing ? '단어장 편집' : '새 단어장', { back: existing ? deckHref(existing.id) : '#/library' })}
    <div class="stack-lg">
      <section class="card">
        <div class="form-grid">
          <div class="field"><label for="de-name">단어장 이름 *</label>
            <input class="input" id="de-name" maxlength="30" placeholder="예: 시험 대비 단어" value="${escapeAttr(existing?.name || '')}">
          </div>
          <div class="field"><label for="de-desc">설명 (선택)</label>
            <textarea class="textarea" id="de-desc" maxlength="120" placeholder="이 단어장에 대한 짧은 설명">${escapeHtml(existing?.description || '')}</textarea>
          </div>
        </div>
        ${infoBanner('단어장을 만든 뒤 상세 화면에서 전체 단어를 검색해 하나씩 담을 수 있습니다.')}
      </section>
      <button type="button" class="btn primary" id="save-deck">${icon('check', 18)}${existing ? '저장' : '단어장 만들기'}</button>
      ${existing ? `<button type="button" class="btn danger" id="delete-deck-page">${icon('trash', 17)}단어장 삭제</button>` : ''}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelector('#save-deck')?.addEventListener('click', () => {
        const name = root.querySelector('#de-name').value.trim();
        const description = root.querySelector('#de-desc').value.trim();
        if (!name) { toast('단어장 이름을 입력해 주세요.', 'warning', 'warn'); root.querySelector('#de-name').focus(); return; }
        if (existing) {
          store.updateDeck(existing.id, name, description);
          toast('단어장 정보를 저장했어요.', 'success', 'check');
          ctx.navigate(deckHref(existing.id));
        } else {
          const created = store.createDeck(name, description);
          toast('새 단어장을 만들었어요.', 'success', 'check');
          ctx.navigate(deckHref(created.id));
        }
      });
      root.querySelector('#delete-deck-page')?.addEventListener('click', async () => {
        const yes = await confirmDialog({
          title: '단어장 삭제',
          message: `‘${existing.name}’ 단어장을 삭제합니다. 안에 있는 단어와 학습 기록은 지워지지 않습니다.`,
          confirmLabel: '삭제',
          danger: true,
          iconName: 'trash'
        });
        if (!yes) return;
        store.deleteDeck(existing.id);
        toast('단어장을 삭제했어요.', 'success', 'check');
        ctx.navigate('#/library');
      });
    }
  };
}

/* =============================================================== onboarding */
let onboardingDraft = null;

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

export function nameEntry(ctx) {
  const prefs = store.prefs;
  const html = `<div class="onboarding-shell">
    <div class="center">
      <div class="brand">VocaBloom</div>
      <p class="brand-sub">반가워요! 이름을 알려 주세요</p>
      <p class="small muted">함께 공부할 캐릭터를 골라 주세요</p>
    </div>
    <div class="name-cards mt-3">
      <button type="button" class="gender-card ${prefs.studentGender !== 'MALE' ? 'selected' : ''}" data-name-gender="FEMALE" aria-pressed="${prefs.studentGender !== 'MALE'}">
        <img src="assets/illust_student.png" alt="여학생 캐릭터">
        <span class="gender-label">여학생 ${prefs.studentGender !== 'MALE' ? icon('check', 15) : ''}</span>
      </button>
      <button type="button" class="gender-card ${prefs.studentGender === 'MALE' ? 'selected' : ''}" data-name-gender="MALE" aria-pressed="${prefs.studentGender === 'MALE'}">
        <img src="assets/illust_student_male.png" alt="남학생 캐릭터">
        <span class="gender-label">남학생 ${prefs.studentGender === 'MALE' ? icon('check', 15) : ''}</span>
      </button>
    </div>
    <div class="card mt-3">
      <div class="field">
        <label for="name-input">이름표 · 이름</label>
        <input class="input" id="name-input" maxlength="20" placeholder="예: 지우" value="${escapeAttr(prefs.userName || '')}" autocomplete="nickname">
      </div>
      <div class="tiny muted mt-2">이름과 캐릭터는 학습통계 화면에서 언제든 바꿀 수 있어요.</div>
    </div>
    <button type="button" class="btn primary mt-3" id="name-start" ${prefs.userName ? '' : 'disabled'}>${icon('sparkle', 18)}시작하기</button>
    <p class="tiny muted center mt-2">이름은 이 기기의 브라우저에만 저장됩니다.</p>
  </div>`;

  return {
    html,
    mount(root) {
      let gender = prefs.studentGender === 'MALE' ? 'MALE' : 'FEMALE';
      const input = root.querySelector('#name-input');
      const start = root.querySelector('#name-start');
      const sync = () => {
        start.disabled = !input.value.trim();
        if (input.value.length > 20) input.value = input.value.slice(0, 20);
      };
      input.addEventListener('input', sync);
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !start.disabled) start.click();
      });
      root.querySelectorAll('[data-name-gender]').forEach((button) => {
        button.addEventListener('click', () => {
          gender = button.dataset.nameGender;
          // Re-render keeps the check marks and selected styling consistent.
          store.updatePrefs({ studentGender: gender });
          ctx.rerender();
        });
      });
      start.addEventListener('click', () => {
        const value = input.value.trim();
        if (!value) { toast('이름을 입력해 주세요.', 'warning', 'warn'); return; }
        store.setUserName(value);
        store.updatePrefs({ studentGender: gender });
        ctx.navigate('#/onboarding', { replace: true });
      });
      setTimeout(() => { try { input.focus({ preventScroll: true }); } catch { /* ignored */ } }, 80);
    }
  };
}

export function onboarding(ctx) {
  const draft = ensureOnboardingDraft();
  const canStart = draft.includeWords || draft.includePhrases || draft.includePhrasalVerbs;
  const html = `<div class="onboarding-shell">
    <div class="center">
      <div class="brand">VocaBloom</div>
      <p class="brand-sub">오늘도, 더 넓은 세상을 만나는 단어</p>
      <p class="small muted">중·고등학생을 위한 가장 산뜻한 영어 단어 학습 앱</p>
    </div>
    <img class="onboarding-hero" src="assets/illust_student.png" alt="">

    <section class="card">
      ${sectionHeader('학년', '학습할 단어의 기준 학년을 골라 주세요.')}
      <div class="chip-row mt-2">
        ${GRADES.map((item) => chip(item.label, draft.gradeLevel === item.code, `data-on-grade="${item.code}"`)).join('')}
      </div>
    </section>

    <section class="card mt-3">
      ${sectionHeader('하루 목표', '하루에 풀 문제 수입니다. 나중에 바꿀 수 있어요.')}
      <div class="chip-row mt-2">
        ${GOAL_OPTIONS.map((value) => chip(`${value}개`, draft.dailyGoal === value, `data-on-goal="${value}"`)).join('')}
      </div>
    </section>

    <section class="card mt-3">
      ${sectionHeader('무엇을 공부할까요?', '여러 개를 고를 수 있습니다.')}
      <label class="check-row"><input type="checkbox" data-on-type="includeWords" ${draft.includeWords ? 'checked' : ''}><span>단어</span></label>
      <label class="check-row"><input type="checkbox" data-on-type="includePhrases" ${draft.includePhrases ? 'checked' : ''}><span>숙어</span></label>
      <label class="check-row"><input type="checkbox" data-on-type="includePhrasalVerbs" ${draft.includePhrasalVerbs ? 'checked' : ''}><span>구동사</span></label>
    </section>

    ${!canStart ? `<div class="mt-3">${infoBanner('한 가지 이상 선택해 주세요.', 'warning')}</div>` : ''}
    <button type="button" class="btn primary mt-3" id="onboarding-start" ${canStart ? '' : 'disabled'}>${icon('sparkle', 18)}시작하기</button>
    <p class="tiny muted center mt-2">기본 단어 데이터는 앱에 포함되어 있어 인터넷 없이도 학습할 수 있습니다.</p>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelectorAll('[data-on-grade]').forEach((button) => {
        button.addEventListener('click', () => { draft.gradeLevel = button.dataset.onGrade; ctx.rerender(); });
      });
      root.querySelectorAll('[data-on-goal]').forEach((button) => {
        button.addEventListener('click', () => { draft.dailyGoal = Number(button.dataset.onGoal); ctx.rerender(); });
      });
      root.querySelectorAll('[data-on-type]').forEach((input) => {
        input.addEventListener('change', () => {
          const key = input.dataset.onType;
          const next = {
            includeWords: draft.includeWords,
            includePhrases: draft.includePhrases,
            includePhrasalVerbs: draft.includePhrasalVerbs,
            [key]: input.checked
          };
          if (!next.includeWords && !next.includePhrases && !next.includePhrasalVerbs) {
            input.checked = true;
            toast('한 가지 이상 선택해 주세요.', 'warning', 'warn');
            return;
          }
          draft[key] = input.checked;
          ctx.rerender();
        });
      });
      root.querySelector('#onboarding-start')?.addEventListener('click', () => {
        if (!(draft.includeWords || draft.includePhrases || draft.includePhrasalVerbs)) {
          toast('한 가지 이상 선택해 주세요.', 'warning', 'warn');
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
        toast('VocaBloom에 오신 것을 환영해요!', 'success', 'sparkle');
        ctx.navigate('#/home', { replace: true });
      });
    }
  };
}

/* =============================================================== not found */
export function notFound(ctx) {
  return missingScreen(ctx, '페이지를 찾을 수 없습니다', '주소가 바뀌었거나 존재하지 않는 화면입니다.', '#/home');
}

/* =============================================================== export map */
export const screens = {
  home,
  library,
  test,
  profile,
  deck,
  word,
  quiz,
  flashcard,
  result,
  'wrong-notes': wrongNotes,
  'word-edit': wordEdit,
  'deck-edit': deckEdit,
  nameEntry,
  onboarding,
  notFound
};
