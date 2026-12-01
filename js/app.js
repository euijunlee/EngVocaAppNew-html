/* App shell, hash router, global actions and service-worker registration. */
import { escapeHtml, icon } from './core.js';
import { store } from './store.js';
import { screens } from './screens.js';
import { speak, startReminderLoop, stopSpeaking, toast } from './ui.js';

const app = document.getElementById('app');
const VERSION = '1.0.0';

const NAV_ITEMS = [
  { key: 'home', label: '홈', icon: 'home', href: '#/home' },
  { key: 'library', label: '단어장', icon: 'book', href: '#/library' },
  { key: 'test', label: '테스트', icon: 'test', href: '#/test' },
  { key: 'profile', label: '학습통계', icon: 'chart', href: '#/profile' }
];

const TITLES = {
  home: '홈', library: '단어장', test: '테스트', profile: '학습통계',
  deck: '단어장', word: '단어 상세', quiz: '확인 테스트', flashcard: '플래시카드',
  result: '학습 결과', 'wrong-notes': '오답노트', 'word-edit': '단어 편집',
  'deck-edit': '단어장 편집', nameEntry: '이름 등록', onboarding: '초기 설정', notFound: '안내'
};

let ready = false;
let rendering = false;
let lastHash = '';

function parseRoute() {
  let raw = location.hash || '#/home';
  if (raw === '#' || raw === '#/') raw = '#/home';
  const body = raw.replace(/^#\/?/, '');
  const [pathPart = '', queryPart = ''] = body.split('?');
  const parts = pathPart.split('/').filter(Boolean).map((part) => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  const name = parts.shift() || 'home';
  let query;
  try { query = new URLSearchParams(queryPart); } catch { query = new URLSearchParams(); }
  return { name, params: parts, query, hash: `#/${[name, ...parts.map((part) => encodeURIComponent(part))].join('/')}` };
}

function navigate(path, options = {}) {
  const target = String(path || '#/home').startsWith('#') ? String(path || '#/home') : `#/${path}`;
  if (options.replace) {
    if (location.hash !== target) history.replaceState(null, '', target);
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
  else navigate('#/home', { replace: true });
}

function navKeyFor(name) {
  if (name === 'deck' || name === 'word' || name === 'word-edit' || name === 'deck-edit') return 'library';
  if (name === 'quiz' || name === 'flashcard') return 'test';
  if (name === 'wrong-notes' || name === 'result') return name === 'result' ? '' : 'profile';
  return name;
}

function navMarkup(active, rail = false) {
  return NAV_ITEMS.map((item) => {
    const selected = active === item.key;
    if (rail) {
      return `<button type="button" class="rail-item ${selected ? 'selected' : ''}" data-go="${item.href}" aria-current="${selected ? 'page' : 'false'}">
        <span class="ico">${icon(item.icon, 21)}</span><span>${item.label}</span>
      </button>`;
    }
    return `<button type="button" class="nav-item ${selected ? 'selected' : ''}" data-go="${item.href}" aria-current="${selected ? 'page' : 'false'}">
      <span class="ico">${icon(item.icon, 21)}</span><span>${item.label}</span>
    </button>`;
  }).join('');
}

function shellMarkup(content, active) {
  return `<div class="shell">
    <aside class="rail" aria-label="주 메뉴">
      <img class="rail-logo" src="assets/icon-192.png" alt="VocaBloom">
      ${navMarkup(active, true)}
      <div class="rail-spacer"></div>
      <div class="rail-version">v${VERSION}</div>
    </aside>
    <div class="main-shell">
      <main class="main-content" id="main-content">${content}</main>
      <nav class="bottom-nav" aria-label="주 메뉴">${navMarkup(active, false)}</nav>
    </div>
  </div>`;
}

function gateRoute(route) {
  if (!store.prefs.userName) return { name: 'nameEntry', params: [], query: route.query, hash: '#/name-entry', gated: true };
  if (!store.prefs.onboardingCompleted) return { name: 'onboarding', params: [], query: route.query, hash: '#/onboarding', gated: true };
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
  const message = error?.message || '알 수 없는 오류가 발생했습니다.';
  return {
    html: `<div class="page focused">
      <div class="card error-card">
        <div class="error-ico">${icon('warn', 34)}</div>
        <h1 class="page-title">앱을 불러오지 못했습니다</h1>
        <p class="page-sub">${escapeHtml(message)}</p>
        <button type="button" class="btn primary mt-3" id="error-retry">다시 시도</button>
        <button type="button" class="btn secondary mt-2" id="error-reset">저장된 설정 초기화</button>
        <p class="tiny muted mt-2">단어 데이터 파일은 data/vocabulary.json 입니다. GitHub Pages에서 index.html과 같은 위치에 있는지 확인해 주세요.</p>
      </div>
    </div>`,
    mount(root) {
      root.querySelector('#error-retry')?.addEventListener('click', () => boot());
      root.querySelector('#error-reset')?.addEventListener('click', () => {
        try { localStorage.removeItem('vocabloom.web.state.v1'); } catch { /* ignored */ }
        boot();
      });
    }
  };
}

function loadingPage(message = '학습 데이터를 준비하는 중…') {
  return {
    html: `<div class="page focused"><div class="card center loading-card">
      <img class="boot-logo" src="assets/icon-192.png" alt="">
      <div class="boot-text mt-2">${escapeHtml(message)}</div>
      <div class="boot-bar mt-2"><span></span></div>
    </div></div>`,
    mount() {}
  };
}

function render(options = {}) {
  if (!ready || rendering) return;
  rendering = true;
  const scroll = options.preserveScroll ? window.scrollY : 0;
  const parsed = parseRoute();
  const route = gateRoute(parsed);
  if (route.gated) {
    const target = route.hash;
    if (location.hash !== target) history.replaceState(null, '', target);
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

  const shellless = ['nameEntry', 'onboarding'].includes(screenName);
  const active = navKeyFor(screenName);
  const content = output?.html || '';
  app.innerHTML = shellless ? content : shellMarkup(content, active);
  document.body.classList.toggle('screen-onboarding', shellless);
  document.title = `${TITLES[screenName] || 'VocaBloom'} · VocaBloom`;

  if (route.hash !== lastHash) {
    stopSpeaking();
    lastHash = route.hash;
  }

  try {
    output?.mount?.(app);
  } catch (error) {
    console.error(error);
    toast('화면을 표시하는 중 문제가 생겼습니다.', 'warning', 'warn');
  }

  requestAnimationFrame(() => {
    window.scrollTo({ top: scroll, behavior: 'auto' });
    if (options.focus) {
      const target = app.querySelector(options.focus);
      if (target) {
        try { target.focus({ preventScroll: true }); } catch { /* ignored */ }
        if (typeof target.setSelectionRange === 'function' && target.value != null) {
          const end = target.value.length;
          try { target.setSelectionRange(end, end); } catch { /* ignored */ }
        }
      }
    }
  });
  rendering = false;
}

function bindGlobalActions() {
  document.addEventListener('click', (event) => {
    const action = event.target.closest('[data-speak],[data-fav],[data-back]');
    if (action) {
      if (action.hasAttribute('data-speak')) {
        event.preventDefault();
        event.stopPropagation();
        speak(action.getAttribute('data-speak'));
        return;
      }
      if (action.hasAttribute('data-fav')) {
        event.preventDefault();
        event.stopPropagation();
        const id = action.getAttribute('data-fav');
        const added = store.toggleFavorite(id);
        if (action.isConnected) {
          action.classList.toggle('off', !added);
          action.setAttribute('aria-pressed', String(added));
          action.setAttribute('aria-label', added ? '즐겨찾기 해제' : '즐겨찾기 추가');
        }
        if (added) toast('즐겨찾기에 추가했어요.', 'success', 'heart');
        // Re-render so lists that hide removed favorites stay consistent. Preserve the
        // current scroll position to avoid jumping while browsing.
        render({ preserveScroll: true });
        return;
      }
      if (action.hasAttribute('data-back')) {
        event.preventDefault();
        event.stopPropagation();
        back();
        return;
      }
    }

    const go = event.target.closest('[data-go]');
    if (!go) return;
    const inner = event.target.closest('button,a,input,select,textarea,label');
    if (inner && inner !== go) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(go.getAttribute('data-go'));
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target.closest('[data-go][role="button"]');
    if (!target || target.tagName === 'BUTTON' || target.tagName === 'A') return;
    event.preventDefault();
    navigate(target.getAttribute('data-go'));
  });

  window.addEventListener('hashchange', () => render());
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
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(location.protocol)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error) => {
      console.warn('Service worker registration failed', error);
    });
  });
}

bindGlobalActions();
boot();
