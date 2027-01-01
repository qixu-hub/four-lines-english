import { render, useState, useEffect } from './vendor/preact-htm.js';
import { html, Icon, WordPopover, Notices, useAsync, Loading } from './ui.js';
import { useStore, update } from './store.js';
import { stop } from './audio.js';

const pages = {
  '': () => import('./pages/home.js'), course: () => import('./pages/course.js'), lesson: () => import('./pages/lesson.js'), sounds: () => import('./pages/sounds.js'), words: () => import('./pages/words.js'),
  speak: () => import('./pages/speak.js'), read: () => import('./pages/read.js'), ielts: () => import('./pages/ielts.js'), me: () => import('./pages/me.js'), more: () => Promise.resolve({ default: More }), test: () => Promise.resolve({ default: Retest }),
};
const NAV = [['', '今天', 'today'], ['course', '课程', 'course'], ['words', '单词', 'word'], ['speak', '口语', 'speak'], ['read', '听和读', 'read'], ['ielts', '雅思', 'ielts'], ['me', '我的', 'me']];
const OWNER = { lesson: 'course', sounds: 'course', test: 'me' };

const parse = () => { const [path, q] = location.hash.replace(/^#\/?/, '').split('?'); const [page, ...parts] = path.split('/'); return { page, parts: parts.filter(Boolean), id: parts[0], query: new URLSearchParams(q) }; };

function More() {
  return html`<div class="wrap"><h1 class="sr">更多</h1><div class="list sheet" style="padding-block:0.2rem">${[['read', '听和读', '分级短文、听写、读自己的文章'], ['ielts', '雅思', '模拟题、写作、备考时间估算'], ['words/all', '查词', '输入英文或中文'], ['sounds', '字母和音标', '听和练每一个音'], ['me', '我的', '学习记录、字号、发音、备份']].map(([h, t, d]) => html`<a class="item" href=${`#/${h}`}><div class="item-b"><div class="item-t">${t}</div><div class="item-s">${d}</div></div><${Icon} n="next" size="18" /></a>`)}</div></div>`;
}
function Retest() {
  const a = useAsync(() => import('./pages/welcome.js'), []);
  const [r, set] = useState(null);
  const b = useAsync(() => import('./course.js'), []);
  if (!a.v || !b.v) return html`<${Loading} a=${a.v ? b : a} />`;
  return r ? html`<div class="wrap"><section class="sheet stack"><h1>建议你学「${b.v.STAGES[+r[1]].t}」</h1><p>${b.v.STAGES[+r[1]].can}。</p><div class="row"><button class="btn btn-main" onClick=${() => { update((s) => { s.startStage = r; }); location.hash = '#/'; }}>换到这个阶段</button><a class="btn" href="#/me">保持现在的</a></div></section></div>` : html`<${a.v.Test} onDone=${set} onQuit=${() => { location.hash = '#/me'; }} />`;
}

function Page({ r }) {
  const a = useAsync(pages[r.page] ?? pages[''], [r.page]);
  return a.v ? html`<${a.v.default} ...${r} />` : html`<${Loading} a=${a} />`;
}

function App() {
  const s = useStore();
  const [r, set] = useState(parse);
  useEffect(() => { const f = () => { stop(); set(parse()); scrollTo(0, 0); document.getElementById('main')?.focus({ preventScroll: true }); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  const { theme, size } = s.settings;
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)'), f = () => { const d = theme === 'dark' || (theme === 'auto' && m.matches); document.documentElement.dataset.theme = d ? 'dark' : 'light'; document.querySelector('meta[name=theme-color]').content = d ? '#121924' : '#e4efe6'; };
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f);
  }, [theme]);
  useEffect(() => { document.documentElement.dataset.size = size; }, [size]);
  const w = useAsync(() => (s.onboarded ? Promise.resolve(null) : import('./pages/welcome.js')), [s.onboarded]);
  if (!s.onboarded) return html`${w.v ? html`<${w.v.default} />` : html`<${Loading} a=${w} />`}<${WordPopover} /><${Notices} />`;
  const here = OWNER[r.page] ?? (r.page in pages ? r.page : '');
  const focus = r.page === 'lesson' || (r.page === 'words' && ['review', 'new'].includes(r.parts[0]));
  const Link = ([h, t, i]) => html`<a class="nav-item" href=${`#/${h}`} aria-current=${here === h ? 'page' : undefined}><${Icon} n=${i} />${t}</a>`;
  return html`<div class=${`app ${focus ? 'no-tabs' : ''}`}><nav class="nav" aria-label="主菜单"><a class="brand" href="#/">四线格<br />英语</a>${NAV.slice(0, 6).map(Link)}<span class="grow"></span><a class="nav-item" href="#/words/all"><${Icon} n="search" />查词</a>${Link(NAV[6])}</nav>
    <main class="main" id="main" tabindex="-1" style="outline:0"><${Page} key=${r.page} r=${r} /></main>
    ${!focus && html`<nav class="tabs" aria-label="主菜单">${[...NAV.slice(0, 4), ['more', '更多', 'more']].map(([h, t, i]) => html`<a href=${`#/${h}`} aria-current=${here === h || (h === 'more' && ['read', 'ielts', 'me', 'more'].includes(here)) ? 'page' : undefined}><${Icon} n=${i} />${t}</a>`)}</nav>`}</div><${WordPopover} /><${Notices} />`;
}

document.getElementById('app').textContent = '';
render(html`<${App} />`, document.getElementById('app'));
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
