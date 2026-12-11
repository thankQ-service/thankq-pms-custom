/* ============================================================
   땡큐캠핑 파트너센터 2026 — core
   ============================================================ */
window.TQ = (function () {
  'use strict';
  const DB = window.DB;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.prototype.slice.call(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n) => Number(n || 0).toLocaleString('ko-KR');
  const wonS = (n) => num(n) + '원';
  const dShort = (d) => (d || '').slice(5).replace('-', '.');
  const dFull = (d) => (d || '').replace(/-/g, '.');

  /* ---------------- nav (기본값) ---------------- */
  const DEFAULT_NAV = [
    {
      id: 'home', name: '오늘', icon: 'home', tabs: []
    },
    {
      id: 'res', name: '예약', icon: 'calendar', tabs: [
        { id: 'calendar', name: '예약 달력' },
        { id: 'pay', name: '입금·환불·취소' },
        { id: 'block', name: '방막 관리' },
        { id: 'extra', name: '추가신청·장박' },
        { id: 'checkin', name: '입실 관리' }
      ]
    },
    {
      id: 'sales', name: '정산', icon: 'chart', tabs: [
        { id: 'settle', name: '정산 달력' },
        { id: 'report', name: '정산 자료' },
        { id: 'analytics', name: '매출 분석' },
        { id: 'facility', name: '시설 상품' },
        { id: 'qmoney', name: 'Q머니' }
      ]
    },
    {
      id: 'camp', name: '운영', icon: 'tent', tabs: [
        { id: 'info', name: '기본·판매자' },
        { id: 'site', name: '사이트·시설' },
        { id: 'media', name: '사진·영상' },
        { id: 'price', name: '요금' },
        { id: 'config', name: '예약·휴장·권한' },
        { id: 'channel', name: '외부 채널' }
      ]
    },
    {
      id: 'crm', name: '고객', icon: 'users', tabs: [
        { id: 'camper', name: '캠퍼' },
        { id: 'story', name: '소식·후기' },
        { id: 'promo', name: '쿠폰·광고·기획전' },
        { id: 'sms', name: '문자' }
      ]
    },
    { id: 'guide', name: '가이드', icon: 'book', tabs: [] }
  ];

  const ICONS = {
    home: '<path d="M4 11.5L12 4l8 7.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 10.5V20h11v-9.5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>',
    calendar: '<rect x="3.5" y="5.5" width="17" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    chart: '<path d="M4 19.5h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="5.5" y="11" width="3.4" height="6" rx="1" fill="currentColor"/><rect x="10.8" y="7" width="3.4" height="10" rx="1" fill="currentColor" opacity=".65"/><rect x="16.1" y="4" width="3.4" height="13" rx="1" fill="currentColor" opacity=".35"/>',
    tent: '<path d="M12 4L3 20h18L12 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 11l3.2 9H8.8L12 11z" fill="currentColor" opacity=".28"/>',
    users: '<circle cx="9" cy="8.5" r="3.3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16.6" cy="9.6" r="2.5" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".6"/><path d="M15.6 14.8c2.5.2 4.4 1.8 4.9 4.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>',
    book: '<path d="M5 5.5A2 2 0 017 3.5h10a2 2 0 012 2v14a1 1 0 01-1.5.9L12 17l-5.5 3.4A1 1 0 015 19.5v-14z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M15.5 15.5L20 20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    more: '<circle cx="5" cy="12" r="1.7" fill="currentColor"/><circle cx="12" cy="12" r="1.7" fill="currentColor"/><circle cx="19" cy="12" r="1.7" fill="currentColor"/>'
  };
  const icon = (n, cls) => '<svg viewBox="0 0 24 24" class="' + (cls || 'si') + '" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  /* ---------------- 사이드바 메뉴 커스텀 --------------
     기본 메뉴(DEFAULT_NAV)는 그대로 두고, 사용자가 바꾼 값만 이 브라우저(localStorage)에 저장한다.
     저장 항목: 대분류·탭의 순서, 이름, 노출 여부, 삭제(목록에서 빠짐) */
  const MENU_KEY = 'tq_menu_v1';
  const str = (v, dflt) => (typeof v === 'string' && v.trim() ? v.trim() : dflt);
  const cloneCat = (n) => ({ id: n.id, name: n.name, icon: n.icon, hidden: false, tabs: (n.tabs || []).map((t) => ({ id: t.id, name: t.name, hidden: false })) });
  let menu = null;
  let menuSavedAt = 0;

  function defaultMenu() { return DEFAULT_NAV.map(cloneCat); }

  /* 저장값을 현재 기본 메뉴와 맞춘다. 기본 메뉴에 새로 생긴 항목은 뒤에 붙이고,
     사용자가 지운 항목은 known 목록에 남아 있어 되살아나지 않는다. */
  function normalizeMenu(raw) {
    const src = raw && Array.isArray(raw.cats) ? raw : null;
    const known = src && Array.isArray(src.known) ? src.known : null;
    const knownTabs = (src && src.knownTabs) || null;
    const out = [];
    if (src) {
      src.cats.forEach((c) => {
        const def = DEFAULT_NAV.find((d) => d.id === (c && c.id));
        if (!def || out.some((x) => x.id === def.id)) return;
        const tabs = [];
        (Array.isArray(c.tabs) ? c.tabs : []).forEach((t) => {
          const dt = def.tabs.find((d) => d.id === (t && t.id));
          if (!dt || tabs.some((x) => x.id === dt.id)) return;
          tabs.push({ id: dt.id, name: str(t.name, dt.name), hidden: !!t.hidden });
        });
        def.tabs.forEach((dt) => {
          if (tabs.some((x) => x.id === dt.id)) return;
          const kt = knownTabs && knownTabs[def.id];
          const wasDeleted = kt && kt.indexOf(dt.id) > -1;
          if (!wasDeleted) tabs.push({ id: dt.id, name: dt.name, hidden: false });
        });
        out.push({ id: def.id, name: str(c.name, def.name), icon: def.icon, hidden: !!c.hidden, tabs });
      });
    }
    DEFAULT_NAV.forEach((d) => {
      if (out.some((x) => x.id === d.id)) return;
      if (src && known && known.indexOf(d.id) > -1) return; /* 사용자가 지운 메뉴 */
      out.push(cloneCat(d));
    });
    return out.length ? out : defaultMenu();
  }

  function loadMenu() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem(MENU_KEY) || 'null'); } catch (e) { raw = null; }
    menu = normalizeMenu(raw);
  }
  function saveMenu() {
    const known = DEFAULT_NAV.map((d) => d.id);
    const knownTabs = {};
    DEFAULT_NAV.forEach((d) => { knownTabs[d.id] = d.tabs.map((t) => t.id); });
    try {
      localStorage.setItem(MENU_KEY, JSON.stringify({ v: 1, known, knownTabs, cats: menu, savedAt: Date.now() }));
      menuSavedAt = Date.now();
    } catch (e) { }
  }
  const catOf = (id) => menu.find((c) => c.id === id) || null;
  const visCats = () => menu.filter((c) => !c.hidden);
  const visTabs = (c) => (c ? c.tabs.filter((t) => !t.hidden) : []);
  const firstTab = (c) => { const t = visTabs(c)[0] || c.tabs[0]; return t ? t.id : ''; };
  function catHash(c) { const t = firstTab(c); return '#/' + c.id + (t ? '/' + t : ''); }

  /* ---------------- state ---------------- */
  const store = {
    route: 'home',
    filters: {},
    selected: {},
    homePeriod: '7일',
    paySeg: '입금',
    reportSeg: '정산자료',
    priceSeg: '이용요금',
    storySeg: '후기',
    smsSeg: '발송내역',
    campSeg: '전체',
    qSeg: '전체',
    facilitySeg: '상품',
    campName: '자라섬캠핑장',
    menuEpoch: 0,
    font: false,
    guide: false,
    calendar: '2026-12',
    settleMonth: '2026-12',
    blockMonth: '2026-12',
    analytics: '일별'
  };
  try {
    store.font = localStorage.getItem('tq_font') === '1';
  } catch (e) { }
  try {
    store.guide = localStorage.getItem('tq_guide') === '1';
  } catch (e) { }

  /* ---------------- components ---------------- */
  function badge(text, type) {
    return '<span class="badge ' + (type || '') + '">' + esc(text) + '</span>';
  }
  function statusBadge(s) {
    const map = {
      '예약완료': 'ok', '입실': 'info', '퇴실': 'off', '입금대기': 'wait', '환불대기': 'wait',
      '환불완료': 'off', '취소': 'danger', '완료': 'ok', '예정': 'wait', '진행중': 'ok', '중지': 'off',
      '모집중': 'ok', '접수': 'wait', '적용': 'ok', '대기': 'wait', '연동중': 'ok', '미연동': 'off'
    };
    return badge(s, map[s] || 'off');
  }
  function kpi(o) {
    const spark = o.spark ? '<svg class="spark" viewBox="0 0 76 34" preserveAspectRatio="none">' +
      '<polyline points="' + o.spark + '" fill="none" stroke="' + (o.hero ? '#FF9A55' : '#FFB98C') + '" stroke-width="2.2" stroke-linecap="round"/>' +
      '</svg>' : '';
    return '<div class="kpi ' + (o.hero ? 'hero' : '') + '">' +
      '<div class="k-label">' + esc(o.label) + '</div>' +
      '<div class="k-value" data-count="' + (o.count != null ? o.count : o.value) + '" data-suffix="' + (o.suffix || '') + '" data-decimals="' + (o.decimals || 0) + '">' +
      (o.prefix || '') + '0' + (o.suffix || '') + '</div>' +
      (o.delta ? '<div class="k-delta ' + (o.deltaType || '') + '">' + esc(o.delta) + '</div>' : '') +
      spark + '</div>';
  }
  /* 카드뉴스형 요약 헤더 — 탭마다 한 줄 목적 + 핵심 숫자 2~3개 */
  function summaryHead(c) {
    if (!c) return '';
    const stats = (c.stats || []).map((s) => '<div class="sum-stat ' + (s.hot ? 'hot' : '') + '">' +
      '<div class="l">' + esc(s.label) + '</div><div class="v">' + s.value + '</div></div>').join('');
    return '<section class="sumhead">' +
      '<div><div class="sum-kicker">' + esc(c.kicker || '') + '</div>' +
      '<h2 class="sum-title">' + (c.title || '') + '</h2>' +
      (c.desc ? '<p class="sum-desc">' + c.desc + '</p>' : '') + '</div>' +
      (stats ? '<div class="sum-stats">' + stats + '</div>' : '') +
      (c.actions ? '<div class="sum-actions">' + c.actions + '</div>' : '') +
      '</section>';
  }
  function emptyBox(text) {
    return '<div class="empty"><div class="e-ico">⌁</div><div>' + esc(text) + '</div></div>';
  }
  function listRow(o) {
    return '<div class="list-row">' +
      (o.lead ? '<div>' + o.lead + '</div>' : '') +
      '<div class="lr-main"><div class="lr-title">' + o.title + '</div>' +
      (o.sub ? '<div class="lr-sub">' + o.sub + '</div>' : '') + '</div>' +
      (o.meta ? '<div class="lr-meta">' + o.meta + '</div>' : '') +
      (o.actions ? '<div class="lr-actions">' + o.actions + '</div>' : '') +
      '</div>';
  }

  /* ---------------- chart ---------------- */
  function chartMarkup(items, opts) {
    opts = opts || {};
    const W = 660, H = 210, PL = 10, PR = 10, PT = 22, PB = 26;
    const vals = items.map((i) => i.v);
    const max = Math.max.apply(null, vals.concat([1])) * 1.18;
    const n = items.length;
    const sx = (W - PL - PR) / Math.max(n - 1, 1);
    const y = (v) => H - PB - (v / max) * (H - PT - PB);
    const pts = items.map((it, i) => [PL + i * sx, y(it.v)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
    const area = line + ' L' + pts[n - 1][0].toFixed(1) + ',' + (H - PB) + ' L' + pts[0][0].toFixed(1) + ',' + (H - PB) + ' Z';
    const gid = 'ag' + Math.random().toString(36).slice(2, 7);
    let grid = '';
    for (let i = 0; i <= 3; i++) {
      const gy = PT + ((H - PT - PB) / 3) * i;
      grid += '<line x1="' + PL + '" y1="' + gy + '" x2="' + (W - PR) + '" y2="' + gy + '"/>';
    }
    const labels = items.map((it, i) => (opts.every ? i % opts.every === 0 || i === n - 1 : true)
      ? '<text x="' + (PL + i * sx) + '" y="' + (H - 7) + '" text-anchor="middle">' + esc(it.l) + '</text>' : '').join('');
    const dots = pts.map((p, i) => '<circle class="dot" cx="' + p[0] + '" cy="' + p[1] + '" r="3.4" style="animation-delay:' + (0.5 + i * 0.05) + 's"/>').join('');
    const len = pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0);
    const svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="추이 차트">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FF6B00" stop-opacity=".28"/><stop offset="100%" stop-color="#FF6B00" stop-opacity="0"/></linearGradient></defs>' +
      '<g class="grid">' + grid + '</g>' +
      '<path class="area" d="' + area + '" fill="url(#' + gid + ')"/>' +
      '<path class="line" d="' + line + '" style="--len:' + Math.round(len) + '"/>' +
      '<g class="axis">' + labels + '</g>' + dots +
      '<line class="hover-line" x1="0" y1="' + PT + '" x2="0" y2="' + (H - PB) + '" stroke="#FFD3B6" stroke-width="1.4" stroke-dasharray="4 4" opacity="0"/></svg>';
    return { svg: svg, pts: pts, W: W, H: H };
  }

  function mountChart(host, items, formatter) {
    if (!host) return;
    const c = chartMarkup(items);
    host.innerHTML = c.svg + '<div class="chart-tip"></div>';
    const svg = host.querySelector('svg');
    const tip = host.querySelector('.chart-tip');
    const hl = host.querySelector('.hover-line');
    const r = svg.getBoundingClientRect();
    svg.addEventListener('mousemove', (e) => {
      const box = svg.getBoundingClientRect();
      const rel = ((e.clientX - box.left) / box.width) * c.W;
      let idx = 0, best = 1e9;
      c.pts.forEach((p, i) => { const d = Math.abs(p[0] - rel); if (d < best) { best = d; idx = i; } });
      const p = c.pts[idx];
      tip.style.left = (p[0] / c.W * 100) + '%';
      tip.style.top = (p[1] / c.H * 100) + '%';
      tip.textContent = items[idx].l + ' · ' + formatter(items[idx].v);
      tip.classList.add('show');
      hl.setAttribute('x1', p[0]); hl.setAttribute('x2', p[0]); hl.setAttribute('opacity', '1');
    });
    svg.addEventListener('mouseleave', () => { tip.classList.remove('show'); hl.setAttribute('opacity', '0'); });
  }

  /* ---------------- count up ---------------- */
  function countUp(root) {
    $$('[data-count]', root || document).forEach((el) => {
      const to = parseFloat(el.getAttribute('data-count')) || 0;
      const dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
      const suffix = el.getAttribute('data-suffix') || '';
      const dur = 250;
      const t0 = performance.now();
      function tick(t) {
        const k = Math.min(1, (t - t0) / dur);
        const e = 1 - Math.pow(1 - k, 3);
        const v = to * e;
        el.firstChild && (el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('ko-KR')) + suffix);
        if (k < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  /* ---------------- drawer / toast ---------------- */
  let drawerOpen = false;
  function openDrawer(o) {
    const d = $('#drawer');
    $('#drawerKicker').textContent = o.kicker || '';
    $('#drawerTitle').textContent = o.title || '';
    $('#drawerBody').innerHTML = o.body || '';
    const foot = $('#drawerFoot');
    foot.innerHTML = o.foot || '';
    foot.style.display = o.foot ? 'flex' : 'none';
    d.removeAttribute('inert');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    $('#scrim').hidden = false;
    requestAnimationFrame(() => $('#scrim').classList.add('show'));
    document.body.style.overflow = 'hidden';
    drawerOpen = true;
    if (o.mount) o.mount($('#drawerBody'));
    if (o.after) o.after();
  }
  function closeDrawer() {
    const d = $('#drawer');
    if (document.activeElement && d.contains(document.activeElement)) document.activeElement.blur();
    d.setAttribute('inert', '');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    const sc = $('#scrim');
    sc.classList.remove('show');
    setTimeout(() => { if (!d.classList.contains('open')) sc.hidden = true; }, 150);
    document.body.style.overflow = '';
    drawerOpen = false;
  }
  function toast(msg, type) {
    const box = $('#toasts');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = '<span class="t-ico">' + (type === 'bad' ? '!' : type === 'warn' ? '!' : '✓') + '</span><span>' + esc(msg) + '</span>';
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 150); }, 2600);
  }

  /* ---------------- router ---------------- */
  function navOf(cat) { return catOf(cat) || visCats()[0] || menu[0] || DEFAULT_NAV[0]; }
  function currentKey() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    let cat = parts[0] || 'home';
    if (!catOf(cat)) cat = (visCats()[0] || menu[0] || { id: 'home' }).id;
    const n = navOf(cat);
    let tab = parts[1] || (n.tabs[0] ? n.tabs[0].id : '');
    if (n.tabs.length && !n.tabs.some((t) => t.id === tab)) tab = (visTabs(n)[0] || n.tabs[0]).id;
    return { cat: cat, tab: tab, id: n.tabs.length ? cat + '/' + tab : cat };
  }
  function go(hash) { location.hash = hash; }

  function renderSidebar(cur) {
    const host = $('#sideNav');
    if (!host) return;
    const cats = visCats();
    if (!cats.length) {
      host.innerHTML = '<button class="side-item" data-act="menu-edit">' + icon('more') + '<span>메뉴를 골라 주세요</span></button>';
      return;
    }
    host.innerHTML = cats.map((n) => {
      const active = n.id === cur.cat;
      const tabs = visTabs(n);
      let html = '<button class="side-item side-item-tip ' + (active ? 'active' : '') + '" data-go="#/' + n.id + '" title="' + esc(n.name) + '">' + icon(n.icon) + '<span>' + esc(n.name) + '</span></button>';
      if (active && tabs.length) {
        html += '<div class="side-sub">' + tabs.map((t) =>
          '<a href="#/' + n.id + '/' + t.id + '" class="' + (t.id === cur.tab ? 'active' : '') + '">' + esc(t.name) + '</a>').join('') + '</div>';
      }
      return html;
    }).join('');
    const qm = $('#qmoneyMini');
    if (qm) qm.innerHTML = '<span class="ql">Q머니 잔액</span><span class="qv ' + (DB.qmoney.balance < 0 ? 'neg' : '') + '">' + wonS(DB.qmoney.balance) + '</span>';
  }

  function renderBottom(cur) {
    const cats = visCats().slice(0, 4);
    const items = cats.map((c) => ({ id: c.id, name: (c.id === 'home' && c.name === '오늘') ? '홈' : c.name, icon: c.icon, hash: catHash(c) }));
    if (!items.length) items.push({ id: 'home', name: '홈', icon: 'home', hash: '#/home' });
    items.push({ id: 'more', name: '전체', icon: 'more', hash: '' });
    const bn = $('#bottomnav');
    if (!bn) return;
    bn.innerHTML = items.map((it) => {
      const active = it.id === cur.cat;
      return '<button class="bn-item ' + (active ? 'active' : '') + '" data-go="' + (it.hash || '#more') + '" style="position:relative">' +
        '<span class="bn-dot"></span>' + icon(it.icon, 'bn-ico') + '<span class="bn-name">' + esc(it.name) + '</span></button>';
    }).join('');
  }

  function renderCrumb(cur) {
    const n = navOf(cur.cat);
    const t = n.tabs.find((x) => x.id === cur.tab);
    const crumb = $('#crumb');
    if (!crumb) return;
    crumb.innerHTML = '<span>홈</span><span>/</span><b>' + esc(n.name) + '</b>' +
      (t ? '<span>/</span><span>' + esc(t.name) + '</span>' : '');
  }

  function renderTabs(cur) {
    const n = navOf(cur.cat);
    const tabsHost = $('#tabsHost');
    if (tabsHost) tabsHost.remove();
    const tabs = visTabs(n);
    if (!tabs.length) return;
    const wrap = document.createElement('div');
    wrap.id = 'tabsHost';
    wrap.innerHTML = '<div class="tabs" role="tablist">' + tabs.map((t) =>
      '<button class="tab ' + (t.id === cur.tab ? 'active' : '') + '" role="tab" data-go="#/' + n.id + '/' + t.id + '">' + esc(t.name) + '</button>').join('') + '</div>';
    const view = $('#view');
    if (view && view.parentNode) view.parentNode.insertBefore(wrap, view);
  }

  /* 메뉴 편집 중에는 화면(본문)을 다시 그리지 않고 메뉴가 보이는 부분만 갱신한다. */
  function refreshChrome() {
    const cur = currentKey();
    renderSidebar(cur);
    renderBottom(cur);
    renderCrumb(cur);
    renderTabs(cur);
  }

  function renderHead(def, cur) {
    const n = navOf(cur.cat);
    renderCrumb(cur);
    $('#pageHead').innerHTML = '<div><h1>' + (def.title || n.name) + '</h1>' +
      (def.sub ? '<p class="sub">' + def.sub + '</p>' : '') + '</div>' +
      '<div class="head-actions">' + (def.actions || '') + '</div>';
    renderTabs(cur);

    const tip = $('#guideTip');
    if (store.guide && def.tip) {
      tip.hidden = false;
      tip.innerHTML = '<svg class="gt-ico" viewBox="0 0 24 24"><path d="M12 3a6.5 6.5 0 00-3.8 11.8c.4.3.6.8.6 1.2v.6h6.4v-.6c0-.4.2-.9.6-1.2A6.5 6.5 0 0012 3z" fill="none" stroke="#C24A00" stroke-width="1.7"/><path d="M9.6 20h4.8" stroke="#C24A00" stroke-width="1.7" stroke-linecap="round"/></svg><div><b>쉬운 가이드</b> · ' + def.tip + '</div>';
    } else {
      tip.hidden = true;
    }
  }

  function render() {
    const cur = currentKey();
    store.route = cur.cat;
    const def = (window.TQ.views && window.TQ.views[cur.id]) || { title: '준비 중', body: '<div class="empty">화면을 준비하고 있습니다.</div>' };
    renderSidebar(cur);
    renderBottom(cur);
    renderHead(def, cur);
    const view = $('#view');
    view.className = 'view';
    const before = typeof def.before === 'function' ? def.before() : (def.before || '');
    const bodyHtml = typeof def.body === 'function' ? def.body() : (def.body || '');
    const sum = typeof def.summary === 'function' ? def.summary() : def.summary;
    view.innerHTML = summaryHead(sum) + before + bodyHtml;
    void view.offsetWidth;
    view.classList.add('enter');
    if (def.mount) def.mount(view, cur);
    countUp(view);
    $$('.tabs .tab.active, .side-sub a.active', document).forEach((a) => {
      if (a.scrollIntoView && a.parentElement && a.parentElement.scrollWidth > a.parentElement.clientWidth) {
        a.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
      }
    });
    document.title = (def.title || '파트너센터') + ' · 땡큐캠핑';
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (def.afterRender) def.afterRender(view);
  }

  /* ---------------- palette ---------------- */
  let paletteItems = [], paletteIdx = 0;
  function buildPalette(q) {
    q = (q || '').trim().toLowerCase();
    const menus = [];
    visCats().forEach((n) => {
      const tabs = visTabs(n);
      if (!tabs.length) menus.push({ icon: n.icon, title: n.name, sub: '메뉴', hash: '#/' + n.id });
      tabs.forEach((t) => menus.push({ icon: n.icon, title: n.name + ' · ' + t.name, sub: '메뉴', hash: '#/' + n.id + '/' + t.id }));
    });
    const res = DB.reservations.filter((r) => r.name.indexOf(q) > -1 || r.no.toLowerCase().indexOf(q) > -1 || r.phone.indexOf(q) > -1)
      .slice(0, 6).map((r) => ({ icon: 'calendar', title: r.name + ' · ' + r.siteName, sub: '예약 ' + r.no + ' · ' + dShort(r.checkin), act: 'open-res', arg: r.id }));
    const cmp = DB.CAMPERS.filter((c) => c.name.indexOf(q) > -1 || c.phone.indexOf(q) > -1 || c.nick.indexOf(q) > -1)
      .slice(0, 5).map((c) => ({ icon: 'users', title: c.name + ' (' + c.nick + ')', sub: '캠퍼 · ' + c.grp + ' · ' + c.phone, act: 'open-camper', arg: c.name }));
    const all = (!q ? menus : menus.filter((m) => m.title.toLowerCase().indexOf(q) > -1)).slice(0, q ? 6 : 12);
    paletteItems = all.concat(res, cmp);
  }
  function renderPalette() {
    const host = $('#paletteList');
    if (!paletteItems.length) { host.innerHTML = '<div class="empty">검색 결과가 없습니다</div>'; return; }
    host.innerHTML = paletteItems.map((it, i) =>
      '<div class="p-item ' + (i === paletteIdx ? 'active' : '') + '" data-pi="' + i + '">' +
      '<span class="p-ico">' + icon(it.icon, 'p-ic') + '</span>' +
      '<span style="flex:1;min-width:0"><span style="display:block">' + esc(it.title) + '</span><span class="p-sub">' + esc(it.sub) + '</span></span>' +
      '<span class="p-sub">↵</span></div>').join('');
  }
  function openPalette() {
    $('#palette').hidden = false;
    paletteIdx = 0;
    buildPalette('');
    renderPalette();
    setTimeout(() => $('#paletteInput').focus(), 30);
  }
  function closePalette() { $('#palette').hidden = true; $('#paletteInput').value = ''; }
  function pickPalette(i) {
    const it = paletteItems[i];
    if (!it) return;
    closePalette();
    if (it.hash) go(it.hash);
    else if (it.act === 'open-res') TQ.openReservation(it.arg);
    else if (it.act === 'open-camper') TQ.openCamper(it.arg);
  }

  /* ---------------- global events ---------------- */
  function bindGlobal() {
    document.addEventListener('click', (e) => {
      const goEl = e.target.closest('[data-go]');
      if (goEl) {
        const h = goEl.getAttribute('data-go');
        if (h === '#more') { openMore(); return; }
        if (h) { go(h); return; }
      }
      const act = e.target.closest('[data-act]');
      if (act) {
        const fn = TQ.actions[act.getAttribute('data-act')];
        if (fn) { e.preventDefault(); fn(act.dataset, act, e); }
      }
    });

    $('#drawerClose').addEventListener('click', closeDrawer);
    $('#scrim').addEventListener('click', closeDrawer);
    $('#menuBtn').addEventListener('click', () => {
      if (window.innerWidth <= 1024) { $('#app').classList.toggle('nav-open'); return; }
      $('#app').classList.toggle('nav-collapsed');
      try { localStorage.setItem('tq_nav', $('#app').classList.contains('nav-collapsed') ? '1' : '0'); } catch (er) { }
    });
    $('#searchBtn').addEventListener('click', openPalette);
    $('#guideBtn').addEventListener('click', () => {
      store.guide = !store.guide;
      document.documentElement.setAttribute('data-guide', store.guide ? 'on' : 'off');
      $('#guideBtn').setAttribute('aria-pressed', String(store.guide));
      try { localStorage.setItem('tq_guide', store.guide ? '1' : '0'); } catch (e) { }
      toast(store.guide ? '쉬운 가이드를 켰습니다. 각 화면 위에 한 줄 안내가 보입니다.' : '쉬운 가이드를 껐습니다.');
      render();
    });
    $('#fontBtn').addEventListener('click', () => {
      store.font = !store.font;
      document.documentElement.setAttribute('data-font', store.font ? 'large' : 'normal');
      $('#fontBtn').setAttribute('aria-pressed', String(store.font));
      try { localStorage.setItem('tq_font', store.font ? '1' : '0'); } catch (e) { }
      toast(store.font ? '글자를 크게 표시합니다.' : '기본 크기로 돌아왔습니다.');
    });
    $('#campSwitch').addEventListener('click', TQ.openCampSwitch);
    $('#userBtn').addEventListener('click', TQ.openUserMenu);
    const meBtn = $('#menuEditBtn');
    if (meBtn) meBtn.addEventListener('click', openMenuEditor);
    $('#logoutBtn').addEventListener('click', () => toast('데모 화면에서는 로그아웃되지 않습니다.', 'warn'));

    $('#palette').addEventListener('click', (e) => { if (e.target.id === 'palette') closePalette(); });
    $('#paletteInput').addEventListener('input', (e) => { paletteIdx = 0; buildPalette(e.target.value); renderPalette(); });
    $('#paletteInput').addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); paletteIdx = Math.min(paletteIdx + 1, paletteItems.length - 1); renderPalette(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); paletteIdx = Math.max(paletteIdx - 1, 0); renderPalette(); }
      if (e.key === 'Enter') { e.preventDefault(); pickPalette(paletteIdx); }
      if (e.key === 'Escape') closePalette();
    });
    $('#paletteList').addEventListener('click', (e) => {
      const it = e.target.closest('[data-pi]');
      if (it) pickPalette(parseInt(it.getAttribute('data-pi'), 10));
    });

    $('#moreSheet').addEventListener('click', (e) => { if (e.target.id === 'moreSheet') closeMore(); });
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const typing = /INPUT|TEXTAREA|SELECT/.test(tag);
      if (e.key === '/' && !typing) { e.preventDefault(); openPalette(); }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openPalette(); }
      if (e.key === 'Escape') {
        if (!$('#palette').hidden) closePalette();
        else if (meEl) closeMenuEditor();
        else if (drawerOpen) closeDrawer();
        else if (!$('#moreSheet').hidden) closeMore();
      }
    });

    window.addEventListener('hashchange', render);
  }

  function openMore() {
    const host = $('#moreGrid');
    const items = [];
    visCats().forEach((n) => {
      const tabs = visTabs(n);
      if (!tabs.length) items.push({ name: n.name, hash: '#/' + n.id, icon: n.icon });
      tabs.forEach((t) => items.push({ name: n.name + '·' + t.name, hash: '#/' + n.id + '/' + t.id, icon: n.icon }));
    });
    items.push({ name: '사용 가이드', hash: '#/guide', icon: 'book' });
    host.innerHTML = items.map((i) =>
      '<button class="sheet-item" data-go="' + i.hash + '">' + icon(i.icon, 'si') + '<span>' + esc(i.name) + '</span></button>').join('') +
      '<button class="sheet-item sheet-item-edit" data-act="menu-edit">' + icon('more', 'si') + '<span>메뉴 편집</span></button>';
    $('#moreSheet').hidden = false;
  }
  function closeMore() { $('#moreSheet').hidden = true; }

  /* ---------------- 메뉴 편집 화면 ---------------- */
  let meEl = null;
  let meArmReset = false;
  let mePendingDel = '';
  let meDrag = '';

  function openMenuEditor() {
    if (meEl) return;
    if (!$('#moreSheet').hidden) closeMore();
    meEl = document.createElement('div');
    meEl.className = 'me';
    meEl.id = 'menuEditor';
    meEl.innerHTML =
      '<div class="me-panel" role="dialog" aria-modal="true" aria-label="사이드바 메뉴 편집">' +
        '<header class="me-head">' +
          '<div class="me-head-txt">' +
            '<p class="me-kicker">사이드바 메뉴</p>' +
            '<h2>메뉴 편집</h2>' +
            '<p class="me-desc">순서 바꾸기 · 이름 고치기 · 숨기기 · 삭제 — 바꾸는 즉시 왼쪽 메뉴와 휴대폰 메뉴에 반영되고 이 브라우저에 자동 저장됩니다.</p>' +
          '</div>' +
          '<button class="icon-btn me-close" data-me-close aria-label="닫기">✕</button>' +
        '</header>' +
        '<div class="me-bar">' +
          '<div class="me-sum" id="meSum"></div>' +
          '<div class="me-reset-wrap" id="meResetWrap"></div>' +
        '</div>' +
        '<div class="me-body" id="meBody"></div>' +
        '<footer class="me-foot">' +
          '<span class="me-saved" id="meSaved">✓ 바꾸는 즉시 저장됩니다</span>' +
          '<button class="btn btn-primary" data-me-close>저장하고 닫기</button>' +
        '</footer>' +
      '</div>';
    document.body.appendChild(meEl);
    document.body.style.overflow = 'hidden';
    meEl.addEventListener('click', onMeClick);
    meEl.addEventListener('input', onMeInput);
    meEl.addEventListener('change', onMeChange);
    meEl.addEventListener('dragstart', onMeDragStart);
    meEl.addEventListener('dragover', onMeDragOver);
    meEl.addEventListener('drop', onMeDrop);
    meEl.addEventListener('dragend', onMeDragEnd);
    paintMenuEditor();
  }

  function closeMenuEditor() {
    if (!meEl) return;
    meEl.remove();
    meEl = null;
    meArmReset = false;
    mePendingDel = '';
    document.body.style.overflow = '';
    refreshChrome();
  }

  function paintMenuEditor() {
    if (!meEl) return;
    const body = $('#meBody', meEl);
    if (body) body.innerHTML = menu.map((c, i) => meCatHtml(c, i)).join('');
    const hiddenCount = menu.reduce((a, c) => a + (c.hidden ? 1 : 0) + c.tabs.filter((t) => t.hidden).length, 0);
    const deletedCount = (DEFAULT_NAV.length - menu.length) +
      DEFAULT_NAV.reduce((a, d) => {
        const c = catOf(d.id);
        const kept = c ? c.tabs.length : 0;
        return a + (c ? Math.max(0, d.tabs.length - kept) : 0);
      }, 0);
    const sum = $('#meSum', meEl);
    if (sum) sum.innerHTML = '<b>' + visCats().length + '</b>개 메뉴 노출 중' +
      (hiddenCount ? '<span class="me-sum-dot">·</span>비노출 ' + hiddenCount + '개' : '') +
      (deletedCount ? '<span class="me-sum-dot">·</span>삭제 ' + deletedCount + '개' : '');
    const rw = $('#meResetWrap', meEl);
    if (rw) {
      rw.innerHTML = meArmReset
        ? '<span class="me-reset-q">정말 기본 메뉴로 되돌릴까요?</span><button class="btn btn-danger btn-sm" data-me-reset-ok>되돌리기</button><button class="btn btn-ghost btn-sm" data-me-reset-cancel>취소</button>'
        : '<button class="btn btn-ghost btn-sm" data-me-reset>↺ 기본 메뉴로 초기화</button>';
    }
    const saved = $('#meSaved', meEl);
    if (saved) saved.textContent = menuSavedAt ? '✓ 저장됨 · ' + new Date(menuSavedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }) : '✓ 바꾸는 즉시 저장됩니다';
  }

  function meCatHtml(c, i) {
    const key = 'cat:' + c.id;
    const defCat = DEFAULT_NAV.find((d) => d.id === c.id);
    const hadTabs = !!(defCat && defCat.tabs.length);
    return '<section class="me-cat ' + (c.hidden ? 'is-off' : '') + '" data-cat="' + c.id + '">' +
      '<div class="me-row">' +
        '<span class="me-grip" draggable="true" data-me-grip="' + c.id + '" title="끌어서 순서 바꾸기" aria-hidden="true">⠿</span>' +
        '<span class="me-ico">' + icon(c.icon) + '</span>' +
        '<input class="me-name" type="text" maxlength="20" value="' + esc(c.name) + '" data-me-name="' + c.id + '" aria-label="' + esc(c.name) + ' 메뉴 이름">' +
        '<label class="switch sm me-switch" title="사이드바에 보이기"><input type="checkbox" data-me-show="' + c.id + '" ' + (c.hidden ? '' : 'checked') + '><span class="track"></span><span class="me-state">' + (c.hidden ? '비노출' : '노출') + '</span></label>' +
        '<div class="me-tools">' +
          '<button class="me-btn" data-me-up="' + c.id + '" aria-label="' + esc(c.name) + ' 위로 이동" title="위로" ' + (i === 0 ? 'disabled' : '') + '>↑</button>' +
          '<button class="me-btn" data-me-down="' + c.id + '" aria-label="' + esc(c.name) + ' 아래로 이동" title="아래로" ' + (i === menu.length - 1 ? 'disabled' : '') + '>↓</button>' +
          '<button class="me-btn me-del" data-me-del="' + key + '" aria-label="' + esc(c.name) + ' 삭제" title="삭제">삭제</button>' +
        '</div>' +
      '</div>' +
      (mePendingDel === key ? meConfirmHtml(key, c.name) : '') +
      (c.tabs.length ? '<div class="me-subs">' + c.tabs.map((t, j) => meTabHtml(c, t, j)).join('') + '</div>' : '') +
      (c.tabs.length || !hadTabs ? '' : '<div class="me-empty-sub">하위 탭이 모두 삭제되었습니다. 초기화하면 되돌아옵니다.</div>') +
    '</section>';
  }

  function meTabHtml(c, t, j) {
    const key = 'tab:' + c.id + '/' + t.id;
    return '<div class="me-tab ' + (t.hidden ? 'is-off' : '') + '" data-tab="' + c.id + '/' + t.id + '">' +
      '<span class="me-dash" aria-hidden="true">└</span>' +
      '<input class="me-name me-name-sub" type="text" maxlength="20" value="' + esc(t.name) + '" data-me-tab-name="' + c.id + '/' + t.id + '" aria-label="' + esc(t.name) + ' 탭 이름">' +
      '<label class="switch sm me-switch" title="탭 보이기"><input type="checkbox" data-me-tab-show="' + c.id + '/' + t.id + '" ' + (t.hidden ? '' : 'checked') + '><span class="track"></span><span class="me-state">' + (t.hidden ? '비노출' : '노출') + '</span></label>' +
      '<div class="me-tools">' +
        '<button class="me-btn" data-me-tab-up="' + c.id + '/' + t.id + '" aria-label="' + esc(t.name) + ' 위로 이동" title="위로" ' + (j === 0 ? 'disabled' : '') + '>↑</button>' +
        '<button class="me-btn" data-me-tab-down="' + c.id + '/' + t.id + '" aria-label="' + esc(t.name) + ' 아래로 이동" title="아래로" ' + (j === c.tabs.length - 1 ? 'disabled' : '') + '>↓</button>' +
        '<button class="me-btn me-del" data-me-del="' + key + '" aria-label="' + esc(t.name) + ' 삭제" title="삭제">삭제</button>' +
      '</div>' +
      (mePendingDel === key ? meConfirmHtml(key, t.name) : '') +
    '</div>';
  }

  function meConfirmHtml(key, name) {
    return '<div class="me-confirm"><span class="me-confirm-t">“' + esc(name) + '”을(를) 목록에서 지울까요?</span>' +
      '<button class="btn btn-danger btn-sm" data-me-del-ok="' + key + '">지우기</button>' +
      '<button class="btn btn-ghost btn-sm" data-me-del-cancel="1">취소</button></div>';
  }

  /* --- 조작 --- */
  function moveCat(id, dir) {
    const i = menu.findIndex((c) => c.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= menu.length) return;
    const moved = menu.splice(i, 1)[0];
    menu.splice(j, 0, moved);
    afterMenuChange();
  }
  function moveTab(catId, tabId, dir) {
    const c = catOf(catId);
    if (!c) return;
    const i = c.tabs.findIndex((t) => t.id === tabId);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= c.tabs.length) return;
    const moved = c.tabs.splice(i, 1)[0];
    c.tabs.splice(j, 0, moved);
    afterMenuChange();
  }
  function toggleCat(id) {
    const c = catOf(id);
    if (!c) return;
    if (!c.hidden && visCats().length <= 1) {
      toast('메뉴가 하나도 안 보이면 화면을 쓸 수 없어요. 다른 메뉴를 먼저 켜 주세요.', 'warn');
      paintMenuEditor();
      return;
    }
    c.hidden = !c.hidden;
    afterMenuChange();
    toast('“' + c.name + '” 메뉴를 ' + (c.hidden ? '사이드바에서 숨겼습니다.' : '사이드바에 다시 보입니다.'));
  }
  function toggleTab(catId, tabId) {
    const c = catOf(catId);
    if (!c) return;
    const t = c.tabs.find((x) => x.id === tabId);
    if (!t) return;
    if (!t.hidden && visTabs(c).length <= 1) {
      toast('탭이 하나도 안 보이면 그 메뉴에 들어갈 수 없어요.', 'warn');
      paintMenuEditor();
      return;
    }
    t.hidden = !t.hidden;
    afterMenuChange();
    toast('“' + c.name + ' · ' + t.name + '” 탭을 ' + (t.hidden ? '숨겼습니다.' : '다시 보입니다.'));
  }
  function deleteItem(key) {
    if (key.indexOf('cat:') === 0) {
      const id = key.slice(4);
      const c = catOf(id);
      if (!c) return;
      if (menu.length <= 1) {
        toast('메뉴는 최소 하나는 남겨야 해요.', 'warn');
        return;
      }
      menu = menu.filter((x) => x.id !== id);
      mePendingDel = '';
      afterMenuChange();
      toast('“' + c.name + '” 메뉴를 지웠습니다. 기본 메뉴로 초기화하면 되돌아옵니다.');
      return;
    }
    const parts = key.slice(4).split('/');
    const c = catOf(parts[0]);
    if (!c) return;
    if (c.tabs.length <= 1) {
      toast('탭이 하나도 없으면 그 메뉴에 들어갈 수 없어요.', 'warn');
      return;
    }
    const t = c.tabs.find((x) => x.id === parts[1]);
    c.tabs = c.tabs.filter((x) => x.id !== parts[1]);
    mePendingDel = '';
    afterMenuChange();
    if (t) toast('“' + t.name + '” 탭을 지웠습니다.');
  }
  function resetMenu() {
    menu = defaultMenu();
    meArmReset = false;
    mePendingDel = '';
    saveMenu();
    const cur = currentKey();
    const c = catOf(cur.cat);
    if (!c) { const first = visCats()[0]; if (first) location.hash = catHash(first); }
    refreshChrome();
    paintMenuEditor();
    toast('기본 메뉴로 되돌렸습니다.');
  }
  function afterMenuChange() {
    saveMenu();
    meArmReset = false;
    const cur = currentKey();
    const c = catOf(cur.cat);
    if (!c || c.hidden) {
      const first = visCats()[0];
      if (first) { const h = catHash(first); if (h !== location.hash) location.hash = h; }
      refreshChrome();
    } else {
      const t = c.tabs.find((x) => x.id === cur.tab);
      if (!t || t.hidden) {
        const ft = visTabs(c)[0];
        if (ft) { const h = '#/' + c.id + '/' + ft.id; if (h !== location.hash) location.hash = h; }
      }
      refreshChrome();
    }
    paintMenuEditor();
  }

  /* --- 이벤트 --- */
  function onMeClick(e) {
    const t = e.target;
    if (t.closest('[data-me-close]')) return closeMenuEditor();
    if (t.closest('[data-me-reset]')) { meArmReset = true; paintMenuEditor(); return; }
    if (t.closest('[data-me-reset-cancel]')) { meArmReset = false; paintMenuEditor(); return; }
    if (t.closest('[data-me-reset-ok]')) return resetMenu();
    if (t.closest('[data-me-del-cancel]')) { mePendingDel = ''; paintMenuEditor(); return; }
    const delOk = t.closest('[data-me-del-ok]');
    if (delOk) return deleteItem(delOk.getAttribute('data-me-del-ok'));
    const del = t.closest('[data-me-del]');
    if (del) { mePendingDel = del.getAttribute('data-me-del'); meArmReset = false; paintMenuEditor(); return; }
    const up = t.closest('[data-me-up]'); if (up) return moveCat(up.getAttribute('data-me-up'), -1);
    const dn = t.closest('[data-me-down]'); if (dn) return moveCat(dn.getAttribute('data-me-down'), 1);
    const tu = t.closest('[data-me-tab-up]'); if (tu) { const p = tu.getAttribute('data-me-tab-up').split('/'); return moveTab(p[0], p[1], -1); }
    const td = t.closest('[data-me-tab-down]'); if (td) { const p = td.getAttribute('data-me-tab-down').split('/'); return moveTab(p[0], p[1], 1); }
  }
  function onMeInput(e) {
    const el = e.target;
    if (el.getAttribute('data-me-name')) {
      const c = catOf(el.getAttribute('data-me-name'));
      if (!c) return;
      c.name = el.value.slice(0, 20);
      saveMenu();
      refreshChrome();
      return;
    }
    const tk = el.getAttribute('data-me-tab-name');
    if (tk) {
      const p = tk.split('/');
      const c = catOf(p[0]);
      const tb = c && c.tabs.find((x) => x.id === p[1]);
      if (!tb) return;
      tb.name = el.value.slice(0, 20);
      saveMenu();
      refreshChrome();
    }
  }
  function onMeChange(e) {
    const el = e.target;
    const show = el.getAttribute('data-me-show');
    if (show) return toggleCat(show);
    const showTab = el.getAttribute('data-me-tab-show');
    if (showTab) { const p = showTab.split('/'); return toggleTab(p[0], p[1]); }
    /* 이름을 비우고 나가면 기본 이름으로 되돌린다 */
    if (el.getAttribute && el.getAttribute('data-me-name')) {
      if (!el.value.trim()) {
        const c = catOf(el.getAttribute('data-me-name'));
        const d = DEFAULT_NAV.find((x) => c && x.id === c.id);
        if (c && d) { c.name = d.name; saveMenu(); paintMenuEditor(); refreshChrome(); toast('이름이 비어 있어 기본 이름으로 되돌렸습니다.', 'warn'); }
      }
      return;
    }
    const tk = el.getAttribute && el.getAttribute('data-me-tab-name');
    if (tk && !el.value.trim()) {
      const p = tk.split('/');
      const c = catOf(p[0]);
      const d = DEFAULT_NAV.find((x) => c && x.id === c.id);
      const dt = d && d.tabs.find((x) => x.id === p[1]);
      const tb = c && c.tabs.find((x) => x.id === p[1]);
      if (tb && dt) { tb.name = dt.name; saveMenu(); paintMenuEditor(); refreshChrome(); toast('이름이 비어 있어 기본 이름으로 되돌렸습니다.', 'warn'); }
    }
  }
  function onMeDragStart(e) {
    const g = e.target.closest('[data-me-grip]');
    if (!g) { e.preventDefault(); return; }
    meDrag = g.getAttribute('data-me-grip');
    try { e.dataTransfer.setData('text/plain', meDrag); e.dataTransfer.effectAllowed = 'move'; } catch (er) { }
    const cat = g.closest('.me-cat');
    if (cat) cat.classList.add('dragging');
  }
  function onMeDragOver(e) {
    if (!meDrag) return;
    const cat = e.target.closest('.me-cat');
    if (!cat || cat.getAttribute('data-cat') === meDrag) return;
    e.preventDefault();
    $$('.me-cat.drag-over', meEl).forEach((x) => x.classList.remove('drag-over'));
    cat.classList.add('drag-over');
  }
  function onMeDrop(e) {
    const cat = e.target.closest('.me-cat');
    if (!meDrag || !cat) return;
    e.preventDefault();
    const from = menu.findIndex((c) => c.id === meDrag);
    const to = menu.findIndex((c) => c.id === cat.getAttribute('data-cat'));
    if (from > -1 && to > -1 && from !== to) {
      const moved = menu.splice(from, 1)[0];
      menu.splice(to, 0, moved);
    }
    meDrag = '';
    afterMenuChange();
  }
  function onMeDragEnd() {
    meDrag = '';
    if (meEl) $$('.me-cat.dragging, .me-cat.drag-over', meEl).forEach((x) => x.classList.remove('dragging', 'drag-over'));
  }

  /* ---------------- boot ---------------- */
  function boot() {
    loadMenu();
    document.documentElement.setAttribute('data-font', store.font ? 'large' : 'normal');
    document.documentElement.setAttribute('data-guide', store.guide ? 'on' : 'off');
    $('#fontBtn').setAttribute('aria-pressed', String(store.font));
    $('#guideBtn').setAttribute('aria-pressed', String(store.guide));
    try { if (localStorage.getItem('tq_nav') === '1') $('#app').classList.add('nav-collapsed'); } catch (e) { }
    bindGlobal();
    if (!location.hash) location.hash = '#/home';
    render();
    // close mobile nav after navigating
    document.addEventListener('click', (e) => {
      if (e.target.closest('.side-item, .side-sub a, .sheet-item')) $('#app').classList.remove('nav-open');
    });
  }

  const TQ = {
    DB, state: store, $, $$, esc, num, wonS, dShort, dFull, badge, statusBadge, kpi, emptyBox, listRow, summaryHead,
    chartMarkup, mountChart, countUp, openDrawer, closeDrawer, toast, go, render, openPalette,
    openMenuEditor, closeMenuEditor, defaultMenu,
    get NAV() { return menu; },
    get menu() { return menu; },
    actions: {}, views: {},
    register(id, def) { this.views[id] = def; },
    icon
  };
  window.TQ = TQ;
  document.addEventListener('DOMContentLoaded', boot);
  return TQ;
})();
