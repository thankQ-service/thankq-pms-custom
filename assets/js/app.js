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

  /* ---------------- nav ---------------- */
  const NAV = [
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
  function navOf(cat) { return NAV.find((n) => n.id === cat) || NAV[0]; }
  function currentKey() {
    const h = location.hash.replace(/^#\/?/, '');
    const parts = h.split('/');
    let cat = parts[0] || 'home';
    if (!NAV.some((n) => n.id === cat)) cat = 'home';
    const n = navOf(cat);
    let tab = parts[1] || (n.tabs[0] ? n.tabs[0].id : '');
    if (n.tabs.length && !n.tabs.some((t) => t.id === tab)) tab = n.tabs[0].id;
    return { cat: cat, tab: tab, id: n.tabs.length ? cat + '/' + tab : cat };
  }
  function go(hash) { location.hash = hash; }

  function renderSidebar(cur) {
    const host = $('#sideNav');
    host.innerHTML = NAV.map((n) => {
      const active = n.id === cur.cat;
      let html = '<button class="side-item ' + (active ? 'active' : '') + '" data-go="#/' + n.id + '">' + icon(n.icon) + '<span>' + n.name + '</span></button>';
      if (active && n.tabs.length) {
        html += '<div class="side-sub">' + n.tabs.map((t) =>
          '<a href="#/' + n.id + '/' + t.id + '" class="' + (t.id === cur.tab ? 'active' : '') + '">' + t.name + '</a>').join('') + '</div>';
      }
      return html;
    }).join('');
    const qm = $('#qmoneyMini');
    if (qm) qm.innerHTML = '<span class="ql">Q머니 잔액</span><span class="qv ' + (DB.qmoney.balance < 0 ? 'neg' : '') + '">' + wonS(DB.qmoney.balance) + '</span>';
  }

  function renderBottom(cur) {
    const items = [
      { id: 'home', name: '홈', icon: 'home', hash: '#/home' },
      { id: 'res', name: '예약', icon: 'calendar', hash: '#/res/calendar' },
      { id: 'sales', name: '정산', icon: 'chart', hash: '#/sales/settle' },
      { id: 'camp', name: '운영', icon: 'tent', hash: '#/camp/info' },
      { id: 'more', name: '전체', icon: 'more', hash: '' }
    ];
    $('#bottomnav').innerHTML = items.map((it) => {
      const active = it.id === cur.cat;
      return '<button class="bn-item ' + (active ? 'active' : '') + '" data-go="' + (it.hash || '#more') + '" style="position:relative">' +
        '<span class="bn-dot"></span>' + icon(it.icon, 'bn-ico') + '<span>' + it.name + '</span></button>';
    }).join('');
  }

  function renderHead(def, cur) {
    const n = navOf(cur.cat);
    const crumb = $('#crumb');
    crumb.innerHTML = '<span>홈</span><span>/</span><b>' + n.name + '</b>' +
      (n.tabs.length ? '<span>/</span><span>' + (n.tabs.find((t) => t.id === cur.tab) || {}).name + '</span>' : '');
    $('#pageHead').innerHTML = '<div><h1>' + (def.title || n.name) + '</h1>' +
      (def.sub ? '<p class="sub">' + def.sub + '</p>' : '') + '</div>' +
      '<div class="head-actions">' + (def.actions || '') + '</div>';

    const tabsHost = $('#tabsHost');
    if (tabsHost) tabsHost.remove();
    if (n.tabs.length) {
      const wrap = document.createElement('div');
      wrap.id = 'tabsHost';
      wrap.innerHTML = '<div class="tabs" role="tablist">' + n.tabs.map((t) =>
        '<button class="tab ' + (t.id === cur.tab ? 'active' : '') + '" role="tab" data-go="#/' + n.id + '/' + t.id + '">' + t.name + '</button>').join('') + '</div>';
      const view = $('#view');
      view.parentNode.insertBefore(wrap, view);
    }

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
    NAV.forEach((n) => {
      if (!n.tabs.length) menus.push({ icon: n.icon, title: n.name, sub: '메뉴', hash: '#/' + n.id });
      n.tabs.forEach((t) => menus.push({ icon: n.icon, title: n.name + ' · ' + t.name, sub: '메뉴', hash: '#/' + n.id + '/' + t.id }));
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
        else if (drawerOpen) closeDrawer();
        else if (!$('#moreSheet').hidden) closeMore();
      }
    });

    window.addEventListener('hashchange', render);
  }

  function openMore() {
    const host = $('#moreGrid');
    const items = [];
    NAV.forEach((n) => {
      if (!n.tabs.length) items.push({ name: n.name, hash: '#/' + n.id, icon: n.icon });
      n.tabs.forEach((t) => items.push({ name: n.name + '·' + t.name, hash: '#/' + n.id + '/' + t.id, icon: n.icon }));
    });
    items.push({ name: '사용 가이드', hash: '#/guide', icon: 'book' });
    host.innerHTML = items.map((i) =>
      '<button class="sheet-item" data-go="' + i.hash + '">' + icon(i.icon, 'si') + '<span>' + esc(i.name) + '</span></button>').join('');
    $('#moreSheet').hidden = false;
  }
  function closeMore() { $('#moreSheet').hidden = true; }

  /* ---------------- boot ---------------- */
  function boot() {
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
    DB, state: store, NAV, $, $$, esc, num, wonS, dShort, dFull, badge, statusBadge, kpi, emptyBox, listRow, summaryHead,
    chartMarkup, mountChart, countUp, openDrawer, closeDrawer, toast, go, render, openPalette,
    actions: {}, views: {},
    register(id, def) { this.views[id] = def; },
    icon
  };
  window.TQ = TQ;
  document.addEventListener('DOMContentLoaded', boot);
  return TQ;
})();
