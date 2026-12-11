/* ============================================================
   Views — 오늘 · 홈 / 예약 · 입실 / 매출 · 정산
   ============================================================ */
(function () {
  const T = window.TQ, DB = T.DB;
  const { esc, num, wonS, dShort, dFull, badge, statusBadge, kpi, emptyBox } = T;
  const $ = T.$, $$ = T.$$;
  const SITES = DB.SITES;
  const openSites = SITES.filter((s) => !s.hidden);

  /* ---------- helpers ---------- */
  function seg(key, items, cur) {
    return '<div class="chips" style="margin-bottom:2px">' + items.map((it) => {
      const v = typeof it === 'string' ? it : it.v;
      const label = typeof it === 'string' ? it : it.label;
      const cnt = typeof it === 'string' ? '' : (it.cnt != null ? '<span class="cnt">' + it.cnt + '</span>' : '');
      return '<button class="chip ' + (cur === v ? 'active' : '') + '" data-act="set-seg" data-key="' + key + '" data-val="' + esc(v) + '">' + esc(label) + cnt + '</button>';
    }).join('') + '</div>';
  }
  function gauge(score, max) {
    const r = 62, c = 2 * Math.PI * r, off = c * (1 - score / max);
    return '<div class="gauge"><svg viewBox="0 0 150 150"><defs><linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#FFB27A"/><stop offset="1" stop-color="#FF5B00"/></linearGradient></defs>' +
      '<circle class="track" cx="75" cy="75" r="' + r + '"/>' +
      '<circle class="val" cx="75" cy="75" r="' + r + '" style="--c:' + c.toFixed(1) + ';--off:' + off.toFixed(1) + '"/></svg>' +
      '<div class="g-center"><span class="g-num" data-count="' + score + '">0</span><span class="g-sub">' + esc(DB.kpi.rank) + '</span></div></div>';
  }
  function miniTable(rows, cols) {
    return '<div class="table-wrap"><table class="tbl tbl-compact"><thead><tr>' + cols.map((c) => '<th>' + c + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r) => '<tr>' + r.map((c, i) => '<td class="' + (i === r.length - 1 ? 'right' : '') + '">' + c + '</td>').join('') + '</tr>').join('') +
      '</tbody></table></div>';
  }
  function downloadCSV(name, header, rows) {
    const csv = [header].concat(rows).map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    T.toast(name + ' 파일을 내려받았습니다.');
  }
  T.downloadCSV = downloadCSV;

  function wireSearch(scope) {
    const input = scope.querySelector('[data-search]');
    if (!input) return;
    input.addEventListener('input', () => {
      const q = input.value.trim();
      scope.querySelectorAll('[data-row]').forEach((tr) => {
        tr.style.display = !q || tr.getAttribute('data-row').indexOf(q) > -1 ? '' : 'none';
      });
      const cnt = scope.querySelector('[data-count-rows]');
      if (cnt) {
        const vis = scope.querySelectorAll('[data-row]:not([style*="none"])').length;
        cnt.textContent = vis;
      }
    });
  }
  T.wireSearch = wireSearch;

  /* ============================================================
     ① 오늘 · 홈
     ============================================================ */
  /* ============================================================
     ① 오늘 · 홈 — 카드뉴스 구도 + 제로클릭 인라인
     ============================================================ */
  const REPLY_OPTS = [
    { k: '정중한 감사', t: '방문해 주셔서 감사합니다. 다음에도 편안히 쉬실 수 있도록 준비하겠습니다.' },
    { k: '다음 방문 약속', t: '소중한 후기 감사합니다. 다음 방문 때 더 좋은 모습으로 맞이하겠습니다.' },
    { k: '불편 사과', t: '불편을 드려 죄송합니다. 말씀해 주신 부분은 바로 점검하겠습니다.' }
  ];
  T.REPLY_OPTS = REPLY_OPTS;
  T.replyBlock = function (v) {
    const picked = (T.state.replyPick || {})[v.id] || REPLY_OPTS[0].t;
    return `<div class="rev">
      <div class="rev-top">
        <span class="stars">${'★'.repeat(v.rating)}</span>
        <b class="rev-name">${esc(v.name)}</b>
        <span class="tiny muted">${esc(v.site)} · ${dShort(v.date)}</span>
        ${v.answered ? '<span style="margin-left:auto">' + badge('답변완료', 'ok') + '</span>' : ''}
      </div>
      <p class="rev-text">${esc(v.text)}</p>
      ${v.answered
        ? '<div class="reply-box">' + esc(v.reply) + '</div>'
        : `<div class="reply-chips">${REPLY_OPTS.map((o) => '<button class="reply-chip ' + (picked === o.t ? 'on' : '') + '" data-act="reply-pick" data-id="' + v.id + '" data-text="' + esc(o.t) + '">' + o.k + '</button>').join('')}</div>
      <div class="reply-box" data-reply-preview="${v.id}">답변 미리보기 · <b>${esc(picked)}</b></div>
      <div class="reply-foot">
        <button class="btn btn-primary btn-sm" data-act="reply-quick" data-id="${v.id}">바로 등록</button>
        <span class="hint">페이지 이동 없이 바로 등록</span>
      </div>`}
    </div>`;
  };

  function zName(name) { return esc(name).slice(0, 3); }
  function siteChip(name) { return esc(name.replace('사이트', 'S').replace('카라반', 'C')); }

  T.register('home', {
    title: '오늘',
    sub: '2026년 12월 10일 목요일 · 자라섬캠핑장',
    actions: '<button class="btn btn-ghost" data-go="#/guide">사용 가이드</button><button class="btn btn-primary" data-act="open-block-add">+ 방막 등록</button>',
    tip: '오늘 카드에서 입금확인·입실처리·후기 답변을 페이지 이동 없이 바로 끝낼 수 있어요.',
    body() {
      const t = DB.today;
      const arrive = t.arrive, pending = t.pending, refund = t.refund, leave = t.leave;
      const arrived = arrive.filter((r) => r.status === '입실').length;
      const left = arrive.length - arrived;
      const pendingAmt = pending.reduce((a, r) => a + r.amount, 0);
      const unanswered = DB.reviews.filter((v) => !v.answered).sort((a, b) => b.date.localeCompare(a.date));
      const uaTotal = DB.counts.unanswered;
      const live = DB.notices.filter((n) => n.on);
      const hero = live.find((n) => n.urgent) || live[0];
      const side = live.filter((n) => n.id !== hero.id).slice(0, 3);

      const steps = [
        {
          n: 1, title: '입실 확인', count: left, unit: '팀', total: arrive.length,
          desc: left ? '도착한 손님을 명단에서 바로 입실 처리하세요.' : '오늘 입실 ' + arrive.length + '팀 모두 확인됐어요.',
          btn: left ? '<button class="btn btn-primary btn-sm fs-btn" data-act="scroll-to" data-target="#z-arrive">명단 보기</button>' : '<span class="badge ok" style="margin-top:2px">확인 완료</span>',
          done: !left
        },
        {
          n: 2, title: '입금 확인', count: pending.length, unit: '건', total: pendingAmt,
          desc: pending.length ? '입금 대기 ' + wonS(pendingAmt) + '을 한 번에 정리하세요.' : '입금 대기 없이 깔끔합니다.',
          btn: pending.length ? '<button class="btn btn-primary btn-sm fs-btn" data-act="bulk-pay-all">한 번에 확인</button>' : '<span class="badge ok" style="margin-top:2px">모두 완료</span>',
          done: !pending.length
        },
        {
          n: 3, title: '환불 · 방막', count: refund.length, unit: '건', total: DB.blocks.filter((b) => b.date <= DB.TODAY && DB.fmt.addDays(b.date, b.nights) > DB.TODAY).length,
          desc: refund.length ? '환불 대기 ' + refund.length + '건 · 오늘 방막 ' + DB.blocks.filter((b) => b.date === DB.TODAY).length + '건' : '오늘 환불 대기는 없어요.',
          btn: '<button class="btn btn-ghost btn-sm fs-btn" data-act="scroll-to" data-target="#z-money">' + (refund.length ? '환불 처리' : '상태 보기') + '</button>',
          done: !refund.length
        },
        {
          n: 4, title: '후기 답변', count: uaTotal, unit: '건', total: 0,
          desc: '한 줄만 골라도 답변이 올라가요. 지금 2건부터.',
          btn: '<button class="btn btn-ghost btn-sm fs-btn" data-act="scroll-to" data-target="#z-review">바로 쓰기</button>',
          done: !unanswered.length
        }
      ];

      return `<div class="cn">
        <section class="notice-hero">
          <div class="nh-top">
            <span class="nh-label">${hero.urgent ? '긴급' : '공지'}</span>
            <span class="nh-kicker">캠지기 공지사항</span>
            <span class="nh-meta">노출 중 ${live.length}건 · 중요 ${live.filter((n) => n.urgent).length}건</span>
          </div>
          <h2 class="nh-title">${esc(hero.title)}</h2>
          <p class="nh-sum">${esc(hero.summary)}</p>
          <div class="nh-actions">
            <button class="btn btn-primary btn-sm" data-act="notice-open" data-id="${hero.id}">공지 자세히 보기</button>
            <button class="btn btn-sm" style="background:rgba(255,255,255,.12);color:#fff" data-go="#/crm/story">공지 전체</button>
          </div>
          <div class="nh-grid">
            ${side.map((n) => `<button class="nh-item" data-act="notice-open" data-id="${n.id}">
              <span class="t">${esc(n.title)}</span>
              <span class="s">${esc(n.summary)}</span>
              <span class="d">${n.tag} · ${dFull(n.date).slice(5)}</span>
            </button>`).join('')}
          </div>
        </section>

        <section class="cn-block">
          <div class="cn-head">
            <span class="cn-idx">01</span>
            <div class="cn-tt">
              <h2 class="cn-title">오늘은 이 순서로 끝내세요</h2>
              <p class="cn-desc">입실 확인 → 입금 확인 → 환불·방막 → 후기 답변. 버튼을 누르면 아래에서 바로 처리됩니다.</p>
            </div>
            <span class="spacer"></span>
            <span class="badge orange">5분</span>
          </div>
          <div class="flow">
            ${steps.map((s) => `<div class="flow-step ${s.done ? 'done' : 'todo'}">
              <div class="fs-top"><span class="fs-num">STEP ${s.n}</span><span class="fs-count">${s.count}<small>${s.unit}</small></span></div>
              <div class="fs-title">${s.title}</div>
              <div class="fs-desc">${s.desc}</div>
              ${s.btn}
            </div>`).join('')}
          </div>

          <div class="zgrid">
            <div class="zcard" id="z-arrive">
              <div class="z-head">
                <h3>오늘 입실 명단</h3>
                <span class="z-tag">${arrived}/${arrive.length} 완료</span>
                <button class="link-btn z-link" data-go="#/res/checkin">입실 관리</button>
              </div>
              <div class="z-rows">
                ${arrive.length ? arrive.slice(0, 4).map((r) => `<div class="zrow">
                  <div class="z-avatar">${siteChip(r.siteName)}</div>
                  <div class="z-main">
                    <div class="z-name">${esc(r.name)}${r.memo ? ' <span class="tiny muted">· ' + esc(r.memo) + '</span>' : ''}</div>
                    <div class="z-sub">${r.people}인 · ${r.car ? '차량 ' + r.car + '대' : '차량 없음'} · ${esc(r.room)}</div>
                  </div>
                  <div class="z-amt">${wonS(r.amount)}</div>
                  ${r.status === '입실'
                    ? '<span class="badge ok">입실완료</span>'
                    : '<button class="btn btn-soft btn-sm" data-act="checkin-quick" data-id="' + r.id + '">입실완료</button>'}
                </div>`).join('') : '<div class="z-empty">오늘 입실 예정이 없습니다.</div>'}
              </div>
              <div class="z-sub" style="margin-top:2px">오늘 퇴실 ${leave.length}팀 · 12:00 이전 퇴실 확인</div>
              ${arrive.length > 4 ? '<button class="z-more" data-go="#/res/checkin">남은 ' + (arrive.length - 4) + '팀 보기 →</button>' : ''}
            </div>

            <div class="zcard warn" id="z-money">
              <div class="z-head">
                <h3>돈 확인</h3>
                <span class="z-tag">입금 ${pending.length} · 환불 ${refund.length}</span>
                ${pending.length ? '<button class="btn btn-primary btn-sm" style="margin-left:auto" data-act="bulk-pay-all">전체 한 번에 확인</button>' : ''}
              </div>
              <div class="z-rows">
                ${pending.length ? pending.slice(0, 3).map((r) => `<div class="zrow">
                  <div class="z-avatar blue">${siteChip(r.siteName)}</div>
                  <div class="z-main">
                    <div class="z-name">${esc(r.name)}</div>
                    <div class="z-sub">${dShort(r.checkin)} 입실 · ${r.people}인 · ${esc(r.channel)}</div>
                  </div>
                  <div class="z-amt">${wonS(r.amount)}</div>
                  <button class="btn btn-soft btn-sm" data-act="pay-confirm" data-id="${r.id}">입금확인</button>
                </div>`).join('') : '<div class="z-empty">입금 대기 건이 없습니다.</div>'}
                ${refund.length ? refund.slice(0, 2).map((r) => `<div class="zrow">
                  <div class="z-avatar">↩</div>
                  <div class="z-main">
                    <div class="z-name">${esc(r.name)}</div>
                    <div class="z-sub">환불 대기 · ${esc(r.siteName)}</div>
                  </div>
                  <div class="z-amt">${wonS(r.paid || r.amount)}</div>
                  <button class="btn btn-ghost btn-sm" data-act="refund-confirm" data-id="${r.id}">환불완료</button>
                </div>`).join('') : ''}
              </div>
              <button class="z-more" data-go="#/res/pay">입금·환불 전체 보기 →</button>
            </div>
          </div>

          <div id="z-review">
            <div class="z-head" style="margin-bottom:8px">
              <h3>미답변 후기</h3>
              <span class="z-tag">${num(uaTotal)}건</span>
              <button class="link-btn z-link" data-go="#/crm/story">전체 보기</button>
            </div>
            <div class="zgrid" style="grid-template-columns:1fr 1fr">
              ${unanswered.slice(0, 2).map((v) => T.replyBlock(v)).join('') || '<div class="z-empty">답변할 후기가 없습니다.</div>'}
            </div>
          </div>
        </section>

        <section class="cn-block">
          <div class="cn-head">
            <span class="cn-idx">02</span>
            <div class="cn-tt">
              <h2 class="cn-title">이번 주 예약 · 매출</h2>
              <p class="cn-desc">지난주와 비교해 어디가 오르고 내렸는지 한눈에 보세요.</p>
            </div>
            <span class="spacer"></span>
            ${seg('homePeriod', ['7일', '30일', '12개월'], T.state.homePeriod)}
          </div>
          <div class="kpi-grid">
            ${kpi({ label: '오늘 방문', value: DB.kpi.visitors, suffix: '팀', delta: '지난주 +12%', spark: '0,26 12,20 24,23 36,14 48,16 60,8 72,10' })}
            ${kpi({ label: '이번 주 예약', value: DB.kpi.weekRes, suffix: '건', delta: '전주 +6건', spark: '0,24 12,22 24,18 36,20 48,12 60,14 72,6' })}
            ${kpi({ label: '이번 달 매출', value: DB.kpi.monthSales, suffix: '원', delta: '전월 +4.8%', spark: '0,28 12,24 24,26 36,18 48,16 60,10 72,12' })}
            ${kpi({ label: '조회 → 예약 전환', value: DB.kpi.conv, decimals: 1, suffix: '%', delta: '상위 22%', spark: '0,22 12,26 24,20 36,22 48,14 60,16 72,9' })}
          </div>
          <div id="homeChart" class="chart"></div>
          <div class="legend"><span><i style="background:#FF6B00"></i>매출</span><span><i style="background:#E9ECF2"></i>예약 건수</span>
            <span style="margin-left:auto" class="tiny">이번 달 매출 ${wonS(DB.kpi.monthSales)} · 예약 ${DB.kpi.weekRes}건</span>
          </div>
        </section>

        <section class="cn-block">
          <div class="cn-head">
            <span class="cn-idx">03</span>
            <div class="cn-tt">
              <h2 class="cn-title">내 캠핑장 상태</h2>
              <p class="cn-desc">상위 노출 점수 · Q머니 · 채널 연결을 한 번에 확인하세요.</p>
            </div>
          </div>
          <div class="zgrid" style="grid-template-columns:1fr 1fr 1.25fr">
            <div class="zcard soft">
              <div class="z-head"><h3>상위 노출 점수</h3><span class="z-tag">12.09 23:00</span></div>
              ${gauge(DB.kpi.score, 1000)}
              <button class="btn btn-ghost btn-sm btn-block" style="margin-top:auto" data-act="score-help">점수 올리기</button>
            </div>
            <div class="zcard soft">
              <div class="z-head"><h3>Q머니</h3><span class="z-tag" style="${DB.qmoney.balance < 0 ? 'color:#B42318;background:var(--danger-soft)' : ''}">${DB.qmoney.balance < 0 ? '충전 필요' : '정상'}</span></div>
              <div style="font-size:1.7rem;font-weight:800;letter-spacing:-.03em;color:${DB.qmoney.balance < 0 ? '#B42318' : '#101828'}">${wonS(DB.qmoney.balance)}</div>
              <div class="z-sub">이번 달 문자 234건 · 사용 5,850원</div>
              <div class="progress" style="margin:2px 0 4px"><i style="width:18%"></i></div>
              <div style="display:flex;gap:8px;margin-top:auto">
                <button class="btn btn-primary btn-sm btn-block" data-act="charge-qmoney">충전</button>
                <button class="btn btn-ghost btn-sm btn-block" data-go="#/sales/qmoney">내역</button>
              </div>
            </div>
            <div class="zcard soft">
              <div class="z-head"><h3>판매 채널</h3><button class="link-btn z-link" data-go="#/camp/channel">관리</button></div>
              <div class="dot-list">
                ${DB.channels.map((c) => '<div class="dot-row"><span class="d" style="background:' + (c.status === '연동중' ? '#12B76A' : '#D0D5DD') + '"></span>' + esc(c.name) + '<span class="n">' + (c.status === '연동중' ? '연동중' : '미연동') + '</span></div>').join('')}
              </div>
              <div class="divider" style="margin:10px 0"></div>
              <div class="dot-list">
                <div class="dot-row"><span class="d" style="background:#FF6B00"></span>예약 페이지 조회<span class="n">126</span></div>
                <div class="dot-row"><span class="d" style="background:#2E90FA"></span>객실 상세 조회<span class="n">58</span></div>
                <div class="dot-row"><span class="d" style="background:#12B76A"></span>예약 완료<span class="n">3</span></div>
              </div>
            </div>
          </div>
        </section>

        <section class="cn-block">
          <div class="cn-head">
            <span class="cn-idx">04</span>
            <div class="cn-tt">
              <h2 class="cn-title">빈 방 채우기 · 소식</h2>
              <p class="cn-desc">모집 중인 기획전과 추천 테마는 지금 신청하면 바로 노출됩니다.</p>
            </div>
            <span class="spacer"></span>
            <button class="link-btn" data-go="#/crm/promo">전체 보기</button>
          </div>
          <div class="zgrid" style="grid-template-columns:1.1fr 1fr">
            <div class="zcard">
              <div class="z-head"><h3>모집 중인 기획전</h3><span class="z-tag">${DB.colls.length}건</span></div>
              <div class="z-rows">
                ${DB.colls.map((c) => `<div class="zrow"><div class="z-main"><div class="z-name">${esc(c.name)}</div><div class="z-sub">신청 ${c.joined}곳 · ${c.period}</div></div><button class="btn btn-ghost btn-sm" data-act="join-coll" data-id="${c.id}">참여</button></div>`).join('')}
              </div>
            </div>
            <div class="zcard">
              <div class="z-head"><h3>추천 테마</h3><button class="link-btn z-link" data-go="#/crm/promo">설정</button></div>
              <div class="z-rows">
                ${DB.themes.slice(0, 4).map((t) => `<div class="zrow"><div class="z-main"><div class="z-name">${esc(t.name)}</div><div class="z-sub">${esc(t.desc)}</div></div>${t.on ? badge('노출', 'ok') : badge('미노출', 'off')}</div>`).join('')}
              </div>
            </div>
          </div>
        </section>
      </div>`;
    },
    mount(view) {
      const items = T.state.homePeriod === '7일' ? DB.weekDays.map((d) => ({ l: dShort(d.date), v: d.amt }))
        : T.state.homePeriod === '30일' ? DB.days30.map((d) => ({ l: dShort(d.date), v: d.amt }))
          : DB.months.map((m) => ({ l: m.m, v: m.amt }));
      T.mountChart(view.querySelector('#homeChart'), items, (v) => wonS(v));
      view.querySelectorAll('.stagger > *').forEach((el, i) => el.style.setProperty('--i', i));
    },
    afterRender() { }
  });

  /* 제로클릭 공통 액션 */
  T.actions['scroll-to'] = (d) => {
    const el = document.querySelector(d.target);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  T.actions['reply-pick'] = (d, el) => {
    T.state.replyPick = T.state.replyPick || {};
    T.state.replyPick[d.id] = d.text;
    const scope = el.parentElement;
    $$('.reply-chip', scope).forEach((c) => c.classList.remove('on'));
    el.classList.add('on');
    const prev = document.querySelector('[data-reply-preview="' + d.id + '"]');
    if (prev) prev.innerHTML = '답변 미리보기 · <b>' + esc(d.text) + '</b>';
  };
  T.actions['reply-quick'] = (d) => {
    const v = DB.reviews.find((x) => x.id === d.id);
    if (!v) return;
    const text = (T.state.replyPick || {})[d.id] || REPLY_OPTS[0].t;
    v.answered = true;
    v.reply = text;
    DB.counts.unanswered = Math.max(0, DB.counts.unanswered - 1);
    T.toast(v.name + '님 후기 답변을 등록했습니다.');
    T.render();
  };
  T.actions['checkin-quick'] = (d) => {
    const r = DB.reservations.find((x) => x.id === d.id);
    if (!r) return;
    if (r.status !== '입실') { r.status = '입실'; T.toast(r.name + '님 입실 처리 완료. 안내 문자를 보냈습니다.'); }
    T.render();
  };

  /* ============================================================
     ② 예약 달력
     ============================================================ */
  function monthGrid(ym, renderCell, onCell) {
    const [y, m] = ym.split('-').map(Number);
    const first = new Date(y, m - 1, 1);
    const startDow = (first.getDay() + 6) % 7; // Mon=0
    const days = new Date(y, m, 0).getDate();
    const prevDays = new Date(y, m - 1, 0).getDate();
    let cells = [];
    for (let i = 0; i < startDow; i++) {
      const d = prevDays - startDow + 1 + i;
      cells.push({ date: '', day: d, dim: true });
    }
    for (let d = 1; d <= days; d++) {
      cells.push({ date: ym + '-' + String(d).padStart(2, '0'), day: d, dim: false });
    }
    while (cells.length % 7 !== 0) cells.push({ date: '', day: '', dim: true });
    const head = ['월', '화', '수', '목', '금', '토', '일'].map((d, i) =>
      '<span class="' + (i === 5 ? 'sat' : i === 6 ? 'sun' : '') + '">' + d + '</span>').join('');
    return '<div class="cal-head">' + head + '</div><div class="cal">' +
      cells.map((c) => renderCell(c)).join('') + '</div>';
  }

  function reservationsOn(date, siteId) {
    return DB.reservations.filter((r) => r.status !== '취소' && r.checkin <= date && r.checkout > date && (!siteId || r.siteId === siteId));
  }
  function blocksOn(date, siteId) {
    return DB.blocks.filter((b) => b.date <= date && DB.fmt.addDays(b.date, b.nights) > date && (!siteId || b.siteId === siteId));
  }

  T.register('res/calendar', {
    summary: () => ({
      kicker: '예약 · 예약 달력',
      title: `오늘 입실 <em>${DB.today.arrive.length}팀</em> · 입금 대기 <em>${DB.today.pending.length}건</em> — 날짜를 누르면 그 자리에서 방막까지 끝납니다`,
      desc: '날짜를 누르면 그날 사이트별 예약·방막이 열리고, 방막을 바로 켜고 끌 수 있어요.',
      stats: [
        { label: '오늘 입실', value: DB.today.arrive.length + '<small>팀</small>', hot: true },
        { label: '입금 대기', value: DB.today.pending.length + '<small>건</small>' },
        { label: '이번 달 예약', value: num(DB.months[11].res) + '<small>건</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="calendar-today">오늘 날짜로</button><button class="btn btn-ghost btn-sm" data-act="open-longstay">장박 등록</button><span class="sum-note">날짜 클릭 = 예약·방막 바로 처리</span>'
    }),
    title: '예약 달력',
    sub: '사이트별 예약과 방막을 한 화면에서. 날짜를 누르면 바로 처리할 수 있어요.',
    actions: '<button class="btn btn-ghost" data-act="calendar-today">오늘</button><button class="btn btn-primary" data-act="open-longstay">+ 장박 등록</button>',
    tip: '날짜를 누르면 그날 사이트별 예약과 방막을 한 번에 보고, 방막을 켜고 끌 수 있어요.',
    body() {
      const ym = T.state.calendar;
      const [y, m] = ym.split('-').map(Number);
      return `<div class="card">
        <div class="card-head">
          <button class="icon-btn" data-act="cal-prev">‹</button>
          <h2 style="font-size:1.1rem">${y}년 ${m}월</h2>
          <button class="icon-btn" data-act="cal-next">›</button>
          <span class="spacer"></span>
          <span class="legend"><span><i style="background:#FF6B00"></i>예약</span><span><i style="background:#F04438"></i>만실</span><span><i style="background:#E4E7EC"></i>여유</span></span>
        </div>
        <div class="qbar">
          <span class="qbar-l">오늘(${dShort(DB.TODAY)}) 방막 바로 걸기</span>
          ${openSites.map((s) => {
            const on = DB.blocks.some((b) => b.siteId === s.id && b.date === DB.TODAY);
            return '<button class="chip ' + (on ? 'active' : '') + '" data-act="quick-block" data-site="' + s.id + '" data-date="' + DB.TODAY + '">' + s.name.replace('사이트', 'S').replace('카라반', 'C') + ' ' + (on ? '방막' : '예약중') + '</button>';
          }).join('')}
        </div>
        ${monthGrid(ym, (c) => {
          if (!c.date) return '<div class="cal-cell dim" style="cursor:default"><div class="d-top"><span class="d-num">' + c.day + '</span></div></div>';
          const isToday = c.date === DB.TODAY;
          const bars = openSites.map((s) => {
            const used = reservationsOn(c.date, s.id).length + blocksOn(c.date, s.id).length;
            const pct = Math.min(100, Math.round(used / s.rooms * 100));
            const hi = pct >= 95 ? ' hi' : '';
            return '<div class="sb"><span class="nm">' + s.name.replace('사이트', 'S').replace('카라반', 'C') + '</span><span class="bar"><i class="' + (hi ? 'hi' : '') + '" style="width:' + (used === 0 ? 0 : Math.max(8, pct)) + '%"></i></span><span class="p">' + used + '</span></div>';
          }).join('');
          const total = openSites.reduce((a, s) => a + reservationsOn(c.date, s.id).length, 0);
          const blk = DB.blocks.filter((b) => b.date === c.date).length;
          return '<div class="cal-cell ' + (isToday ? 'today' : '') + '" data-act="day-open" data-date="' + c.date + '">' +
            '<div class="d-top"><span class="d-num">' + c.day + '</span><span class="d-badge">' + (isToday ? '오늘' : '') + '</span></div>' +
            '<div class="sbars">' + bars + '</div>' +
            '<div class="d-foot">예약 ' + total + (blk ? ' · 방막 ' + blk : '') + '</div></div>';
        })}
      </div>

      <section class="card">
        <div class="card-head"><h2>월별 예약 현황</h2><span class="hint">2026년</span><span class="spacer"></span><span class="badge info">총 ${num(DB.months.reduce((a, m) => a + m.res, 0))}건</span><button class="btn btn-ghost btn-sm" data-act="csv-month">엑셀</button></div>
        <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>월</th><th class="right">예약</th><th class="right">완료</th><th class="right">취소</th><th>취소율</th><th class="right">매출</th></tr></thead><tbody>
          ${DB.months.map((mm, i) => {
            const done = Math.round(mm.res * (i === 11 ? 0.72 : 0.78));
            const cancel = mm.res - done;
            const rate = Math.round(cancel / mm.res * 100);
            return '<tr' + (i === 11 ? ' style="background:var(--orange-soft)"' : '') + '><td class="strong">' + mm.m + '</td><td class="right">' + num(mm.res) + '</td><td class="right">' + num(done) + '</td><td class="right">' + num(cancel) + '</td><td><div style="display:flex;align-items:center;gap:6px"><span class="tiny">' + rate + '%</span><span class="progress" style="width:70px"><i style="width:' + rate + '%;background:' + (rate > 40 ? '#F04438' : '#FF6B00') + '"></i></span></div></td><td class="right strong">' + num(mm.amt) + '</td></tr>';
          }).join('')}
        </tbody></table></div>
      </section>`;
    },
    mount(view) { }
  });

  T.actions['quick-block'] = (d) => {
    const found = DB.blocks.find((b) => b.siteId === d.site && b.date === d.date);
    if (found) {
      DB.blocks.splice(DB.blocks.indexOf(found), 1);
      T.toast(dShort(d.date) + ' ' + DB.siteOf(d.site).name + ' 방막을 풀었습니다.');
    } else {
      DB.blocks.push({ id: 'B' + Date.now(), siteId: d.site, siteName: DB.siteOf(d.site).name, date: d.date, nights: 1, memo: '달력에서 바로 설정', by: '김은혜' });
      T.toast(dShort(d.date) + ' ' + DB.siteOf(d.site).name + ' 방막을 걸었습니다.');
    }
    const y = window.scrollY;
    T.render();
    window.scrollTo(0, y);
  };
  T.actions['cal-prev'] = () => {
    const [y, m] = T.state.calendar.split('-').map(Number);
    const d = new Date(y, m - 2, 1);
    T.state.calendar = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    T.render();
  };
  T.actions['cal-next'] = () => {
    const [y, m] = T.state.calendar.split('-').map(Number);
    const d = new Date(y, m, 1);
    T.state.calendar = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    T.render();
  };
  T.actions['calendar-today'] = () => { T.state.calendar = DB.TODAY.slice(0, 7); T.render(); };
  T.actions['csv-month'] = () => downloadCSV('월별예약현황.csv', ['월', '예약', '매출'], DB.months.map((m) => [m.m, m.res, m.amt]));
  T.actions['day-open'] = (d) => {
    const date = d.date;
    const rows = openSites.map((s) => {
      const rs = reservationsOn(date, s.id);
      const bs = blocksOn(date, s.id);
      return `<div style="border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;align-items:center;gap:10px">
        <div style="width:36px;height:36px;border-radius:10px;background:${s.color}18;color:${s.color};display:grid;place-items:center;font-weight:800;font-size:.7rem">${s.id === 'CB' ? 'CB' : s.id === 'CC' ? 'CC' : s.id}</div>
        <div style="flex:1"><div style="font-weight:800;font-size:.86rem">${s.name}</div><div class="tiny muted">예약 ${rs.length} · 방막 ${bs.length} / ${s.rooms}방</div></div>
        <button class="btn btn-sm ${bs.length ? 'btn-danger' : 'btn-ghost'}" data-act="block-toggle" data-site="${s.id}" data-date="${date}">${bs.length ? '방막 해제' : '방막'}</button>
        <button class="btn btn-sm btn-soft" data-act="open-res-add" data-site="${s.id}" data-date="${date}">예약</button>
      </div>`;
    }).join('');
    const list = DB.reservations.filter((r) => r.checkin === date && r.status !== '취소');
    T.openDrawer({
      kicker: '예약 달력', title: dFull(date) + ' (' + ['일', '월', '화', '수', '목', '금', '토'][new Date(date + 'T00:00:00').getDay()] + ')',
      body: '<div class="stat-row"><div class="stat"><div class="sl">예약</div><div class="sv">' + list.length + '팀</div></div><div class="stat"><div class="sl">방막</div><div class="sv">' + DB.blocks.filter((b) => b.date === date).length + '건</div></div><div class="stat soft-o"><div class="sl">매출</div><div class="sv">' + wonS(list.reduce((a, r) => a + r.amount, 0)) + '</div></div></div>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' + rows + '</div>' +
        '<div class="divider"></div><h3 style="font-size:.9rem;font-weight:800">이 날 입실</h3>' +
        (list.length ? '<div class="list">' + list.map((r) => T.listRow({
          title: esc(r.name) + ' · ' + esc(r.siteName), sub: r.rooms + ' · ' + r.people + '인 · ' + wonS(r.amount),
          meta: statusBadge(r.status), actions: '<button class="btn btn-ghost btn-sm" data-act="open-res" data-id="' + r.id + '">상세</button>'
        })).join('') + '</div>' : emptyBox('이 날 입실 예약이 없습니다.')),
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="open-block-add" data-date="' + date + '">방막 등록</button>'
    });
  };

  /* ============================================================
     ③ 입금 · 환불 · 취소
     ============================================================ */
  function payRows(segName) {
    if (segName === '입금') return DB.reservations.filter((r) => r.status === '입금대기');
    if (segName === '예약') return DB.reservations.filter((r) => ['예약완료', '입실', '퇴실'].includes(r.status)).slice(0, 24);
    if (segName === '환불') return DB.reservations.filter((r) => ['환불대기', '환불완료'].includes(r.status));
    return DB.reservations.filter((r) => r.status === '취소');
  }
  T.register('res/pay', {
    summary: () => {
      const pd = DB.today.pending, sum = pd.reduce((a, r) => a + r.amount, 0);
      return {
        kicker: '예약 · 돈 확인',
        title: `입금 대기 <em>${pd.length}건 ${wonS(sum)}</em> — 여기서 한 번에 확인하고 입실 명단을 확정하세요`,
        desc: '아래 목록의 [입금확인] 한 번이면 예약완료로 바뀌고 고객에게 문자가 나갑니다.',
        stats: [
          { label: '입금 대기', value: pd.length + '<small>건</small>', hot: true },
          { label: '환불 대기', value: DB.today.refund.length + '<small>건</small>' },
          { label: '오늘 마감', value: '18<small>시</small>' }
        ],
        actions: '<button class="btn btn-primary btn-sm" data-act="bulk-pay-all">전체 입금확인</button><button class="btn btn-ghost btn-sm" data-act="csv-pay">엑셀</button><span class="sum-note">행마다 1탭 처리</span>'
      };
    },
    title: '입금 · 환불 · 취소',
    sub: '오늘 확인해야 할 돈의 흐름만 모았습니다.',
    actions: '<button class="btn btn-ghost" data-act="csv-pay">엑셀</button><button class="btn btn-primary" data-act="bulk-pay">선택 입금확인</button>',
    tip: '입금대기에서 [입금확인]을 누르면 바로 예약완료로 바뀌고 고객에게 문자가 나갑니다.',
    body() {
      const segName = T.state.paySeg || '입금';
      const rows = payRows(segName);
      const labels = [
        { v: '입금', label: '입금대기', cnt: DB.today.pending.length },
        { v: '예약', label: '예약완료', cnt: DB.reservations.filter((r) => ['예약완료', '입실', '퇴실'].includes(r.status)).length },
        { v: '환불', label: '환불', cnt: DB.reservations.filter((r) => ['환불대기', '환불완료'].includes(r.status)).length },
        { v: '취소', label: '취소', cnt: DB.reservations.filter((r) => r.status === '취소').length }
      ];
      const sum = rows.reduce((a, r) => a + (segName === '입금' ? r.amount : r.paid || 0), 0);
      const isRefund = segName === '환불';
      return `<section class="card">
        <div class="toolbar" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px">
          ${seg('paySeg', labels, segName)}
          <span style="flex:1"></span>
          <input class="input" style="max-width:220px;height:38px" placeholder="예약자·예약번호 검색" data-search />
          <select class="select" style="max-width:150px;height:38px">
            <option>전체 사이트</option>${openSites.map((s) => '<option>' + s.name + '</option>').join('')}
          </select>
        </div>
        <div class="mobile-only">
          ${rows.map((r) => `<div class="m-card">
            <div class="m-row"><span class="m-name">${esc(r.name)}</span><span class="m-sub">${esc(r.siteName)} ${esc(r.room)}</span><span class="m-amount">${wonS(isRefund ? r.paid : r.amount)}</span></div>
            <div class="m-row"><span class="m-sub">${dShort(r.checkin)}~${dShort(r.checkout)} · ${r.nights}박 · ${r.people}인</span><span style="margin-left:auto">${statusBadge(r.status)}</span></div>
            <div class="m-actions">
              ${r.status === '입금대기' ? `<button class="btn btn-soft btn-sm" data-act="pay-confirm" data-id="${r.id}">입금확인</button>` : ''}
              ${r.status === '환불대기' ? `<button class="btn btn-soft btn-sm" data-act="refund-confirm" data-id="${r.id}">환불완료</button>` : ''}
              <button class="btn btn-ghost btn-sm" data-act="open-res" data-id="${r.id}">상세</button>
            </div>
          </div>`).join('')}
        </div>
        <div class="table-wrap desktop-only"><table class="tbl"><thead><tr>
          <th style="width:34px"><input type="checkbox" data-act="check-all" style="accent-color:var(--orange)"></th>
          <th>예약자</th><th>사이트</th><th>숙박</th><th class="right">금액</th><th>상태</th><th>채널</th><th></th>
        </tr></thead><tbody>
          ${rows.map((r) => `<tr data-row="${esc(r.name + r.no + r.siteName + r.phone)}">
            <td><input type="checkbox" data-act="row-check" data-id="${r.id}" style="accent-color:var(--orange)"></td>
            <td><div class="strong">${esc(r.name)}</div><div class="tiny muted">${r.phone}</div></td>
            <td>${esc(r.siteName)}<div class="tiny muted">${esc(r.room)}</div></td>
            <td>${dShort(r.checkin)}~${dShort(r.checkout)}<div class="tiny muted">${r.nights}박 · ${r.people}인</div></td>
            <td class="right strong">${wonS(isRefund ? r.paid : r.amount)}</td>
            <td>${statusBadge(r.status)}</td>
            <td class="muted">${esc(r.channel)}</td>
            <td><div class="row-actions">
              ${r.status === '입금대기' ? `<button class="btn btn-soft btn-sm" data-act="pay-confirm" data-id="${r.id}">입금확인</button>` : ''}
              ${r.status === '환불대기' ? `<button class="btn btn-soft btn-sm" data-act="refund-confirm" data-id="${r.id}">환불완료</button>` : ''}
              ${r.status === '환불완료' ? `<button class="btn btn-ghost btn-sm" data-act="restore" data-id="${r.id}">복원</button>` : ''}
              <button class="btn btn-ghost btn-sm" data-act="open-res" data-id="${r.id}">상세</button>
            </div></td>
          </tr>`).join('') || '<tr><td colspan="8">' + emptyBox('해당 내역이 없습니다.') + '</td></tr>'}
        </tbody></table></div>
        <div class="tiny muted" style="margin-top:10px">표시 <b data-count-rows>${rows.length}</b>건 · 원본 입금현황은 18개 항목이었지만, 지금은 꼭 봐야 할 5개만 보여주고 나머지는 [상세]에서 확인합니다.</div>
      </section>`;
    },
    mount(view) { wireSearch(view); }
  });

  /* ============================================================
     ④ 방막 관리
     ============================================================ */
  T.register('res/block', {
    summary: () => ({
      kicker: '예약 · 방막',
      title: `방막 <em>${DB.blocks.length}건</em> — 달력의 날짜만 누르면 바로 막고 풀 수 있어요`,
      desc: '방막은 그 사이트 예약을 받지 않는 표시입니다. 목록의 [해제] 한 번이면 바로 풀립니다.',
      stats: [
        { label: '전체 방막', value: DB.blocks.length + '<small>건</small>', hot: true },
        { label: '오늘 방막', value: DB.blocks.filter((b) => b.date === DB.TODAY).length + '<small>건</small>' },
        { label: '휴장 예정', value: 2 + '<small>건</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="open-block-add">방막 등록</button><span class="sum-note">날짜 클릭 → 방막 켜기/끄기</span>'
    }),
    title: '방막 관리',
    sub: '예약을 받지 않을 날짜를 달력에서 바로 막고 풀 수 있어요.',
    actions: '<button class="btn btn-primary" data-act="open-block-add">+ 방막 등록</button>',
    tip: '방막은 "이 방은 예약을 안 받아요"라는 표시예요. 달력의 날짜를 누르면 바로 켜지고 꺼집니다.',
    body() {
      const ym = T.state.blockMonth;
      const [y, m] = ym.split('-').map(Number);
      const list = DB.blocks.slice().sort((a, b) => a.date.localeCompare(b.date));
      return `<div class="card">
        <div class="card-head">
          <button class="icon-btn" data-act="blk-prev">‹</button><h2 style="font-size:1.1rem">${y}년 ${m}월</h2><button class="icon-btn" data-act="blk-next">›</button>
          <span class="spacer"></span><span class="badge orange">방막 ${DB.blocks.length}건</span>
        </div>
        ${monthGrid(ym, (c) => {
          if (!c.date) return '<div class="cal-cell dim" style="cursor:default"><div class="d-top"><span class="d-num">' + c.day + '</span></div></div>';
          const bs = DB.blocks.filter((b) => b.date === c.date);
          return `<div class="cal-cell ${c.date === DB.TODAY ? 'today' : ''}" data-act="day-open" data-date="${c.date}">
            <div class="d-top"><span class="d-num">${c.day}</span><span class="d-badge">${bs.length ? '방막 ' + bs.length : ''}</span></div>
            <div class="sbars">${bs.slice(0, 3).map((b) => '<div class="sb"><span class="nm">' + b.siteName.replace('사이트', 'S').replace('카라반', 'C') + '</span><span class="bar"><i class="hi" style="width:100%"></i></span></div>').join('') || '<div class="tiny muted" style="margin-top:2px">여유</div>'}</div>
          </div>`;
        })}
      </div>
      <section class="card">
        <div class="card-head"><h2>방막 목록</h2><span class="spacer"></span><span class="tiny muted">등록자 · 김은혜</span></div>
        <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>날짜</th><th>사이트</th><th class="right">기간</th><th>사유</th><th class="right">관리</th></tr></thead><tbody>
          ${list.map((b) => `<tr><td class="strong">${dFull(b.date)}</td><td>${esc(b.siteName)}</td><td class="right">${b.nights}박</td><td class="muted">${esc(b.memo)}</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="block-remove" data-id="${b.id}">해제</button></td></tr>`).join('') || '<tr><td colspan="5">' + emptyBox('등록된 방막이 없습니다.') + '</td></tr>'}
        </tbody></table></div>
      </section>`;
    },
    mount() { }
  });
  T.actions['blk-prev'] = () => {
    const [y, m] = T.state.blockMonth.split('-').map(Number);
    const d = new Date(y, m - 2, 1); T.state.blockMonth = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); T.render();
  };
  T.actions['blk-next'] = () => {
    const [y, m] = T.state.blockMonth.split('-').map(Number);
    const d = new Date(y, m, 1); T.state.blockMonth = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); T.render();
  };
  T.actions['block-toggle'] = (d) => {
    const found = DB.blocks.find((b) => b.siteId === d.site && b.date === d.date);
    if (found) { DB.blocks.splice(DB.blocks.indexOf(found), 1); T.toast('방막을 해제했습니다.'); }
    else { DB.blocks.push({ id: 'B' + Date.now(), siteId: d.site, siteName: DB.siteOf(d.site).name, date: d.date, nights: 1, memo: '달력에서 설정', by: '김은혜' }); T.toast('방막을 설정했습니다.'); }
    T.render();
    if ($('#drawer').classList.contains('open')) T.actions['day-open']({ date: d.date });
  };
  T.actions['block-remove'] = (d) => {
    const i = DB.blocks.findIndex((b) => b.id === d.id);
    if (i > -1) DB.blocks.splice(i, 1);
    T.toast('방막을 해제했습니다.'); T.render();
  };
  T.actions['open-block-add'] = (d) => {
    const date = (d && d.date) || DB.TODAY;
    T.openDrawer({
      kicker: '방막 등록', title: '예약 막을 날짜를 정하세요',
      body: `<div class="form-grid">
        <div class="field"><label>시작일</label><input class="input" type="date" id="blkFrom" value="${date}"></div>
        <div class="field"><label>종료일</label><input class="input" type="date" id="blkTo" value="${DB.fmt.addDays(date, 1)}"></div>
        <div class="field full"><label>사이트</label><div class="chips" id="blkSites">${openSites.map((s, i) => '<button class="chip ' + (i === 0 ? 'active' : '') + '" data-sel="' + s.id + '">' + s.name + '</button>').join('')}</div></div>
        <div class="field full"><label>사유</label><input class="input" id="blkMemo" placeholder="예: 정기 점검, 단체 홀딩"></div>
      </div>
      <div class="hint-line warn" style="margin-top:14px">방막 중에는 고객 예약이 들어오지 않습니다. 이미 잡힌 예약은 취소되지 않아요.</div>
      <button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="block-save">방막 등록</button>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
    $$('#blkSites .chip').forEach((c) => c.addEventListener('click', () => c.classList.toggle('active')));
  };
  T.actions['block-save'] = () => {
    const from = $('#blkFrom').value, to = $('#blkTo').value || from;
    const memo = $('#blkMemo').value || '달력에서 설정';
    const sites = $$('#blkSites .chip.active').map((c) => c.getAttribute('data-sel'));
    let n = 0;
    const d0 = new Date(from + 'T00:00:00'), d1 = new Date(to + 'T00:00:00');
    for (let d = new Date(d0); d < d1; d.setDate(d.getDate() + 1)) {
      const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      sites.forEach((sid) => {
        if (!DB.blocks.some((b) => b.siteId === sid && b.date === iso)) {
          DB.blocks.push({ id: 'B' + Date.now() + n, siteId: sid, siteName: DB.siteOf(sid).name, date: iso, nights: 1, memo, by: '김은혜' }); n++;
        }
      });
    }
    T.closeDrawer(); T.toast(n + '건 방막을 등록했습니다.'); T.render();
  };

  /* ============================================================
     ⑤ 추가신청 · 장박
     ============================================================ */
  T.register('res/extra', {
    summary: () => {
      const wait = DB.extras.filter((e) => e.status === '접수').length;
      const long = DB.reservations.filter((r) => r.long).length;
      return {
        kicker: '예약 · 현장',
        title: `추가신청 대기 <em>${wait}건</em> · 장박 <em>${long}건</em> — 표에서 바로 처리하세요`,
        desc: '현장 옵션 신청은 [처리] 한 번으로 완료되고, 장박은 달력에 막대로 표시됩니다.',
        stats: [
          { label: '추가신청 대기', value: wait + '<small>건</small>', hot: true },
          { label: '진행 장박', value: long + '<small>건</small>' },
          { label: '옵션 매출', value: '128<small>만원</small>' }
        ],
        actions: '<button class="btn btn-primary btn-sm" data-act="open-extra">추가신청 등록</button><button class="btn btn-ghost btn-sm" data-act="open-longstay">장박 등록</button>'
      };
    },
    title: '추가신청 · 장박',
    sub: '현장 옵션 신청과 장박 예약을 한 곳에서.',
    actions: '<button class="btn btn-ghost" data-act="open-longstay">+ 장박 등록</button><button class="btn btn-primary" data-act="open-extra">+ 추가신청</button>',
    tip: '장박은 30일 이상 long-stay 예약이에요. 등록하면 달력에 막대로 표시됩니다.',
    body() {
      const segName = T.state.extraSeg || '추가신청';
      const long = DB.reservations.filter((r) => r.long);
      if (segName === '장박 설정') {
        const L = DB.resRules.longStay;
        return `<div class="card"><div class="card-head"><h2>장박 예약 설정</h2><span class="spacer"></span><span class="badge ${L.on ? 'ok' : 'off'}">${L.on ? '사용중' : '사용안함'}</span></div>
          <div class="form-grid">
            <div class="field"><label>접수 시작</label><input class="input" value="${L.applyFrom}" type="date"></div>
            <div class="field"><label>접수 마감</label><input class="input" value="${L.applyTo}" type="date"></div>
            <div class="field"><label>장박 이용 시작</label><input class="input" value="${L.from}" type="date"></div>
            <div class="field"><label>장박 이용 종료</label><input class="input" value="${L.to}" type="date"></div>
            <div class="field"><label>결제 방법</label><select class="select"><option>업체계좌</option><option>신용카드(3%)</option><option>무통장(500원)</option></select></div>
            <div class="field"><label>장박 전용</label><div class="inline"><label class="switch"><input type="checkbox" ${L.only ? 'checked' : ''}><span class="track"></span><span>일반예약 불가</span></label></div></div>
            <div class="field full"><label>추가 안내 (100자)</label><input class="input" value="${esc(L.note)}"></div>
          </div>
          <div class="divider"></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <label class="switch"><input type="checkbox" ${L.resident ? 'checked' : ''}><span class="track"></span><span>캠지기 상주</span></label>
            <label class="switch"><input type="checkbox" ${L.weekday ? 'checked' : ''}><span class="track"></span><span>평일 캠핑 가능</span></label>
            <label class="switch"><input type="checkbox" ${L.on ? 'checked' : ''}><span class="track"></span><span>장박 예약 사용</span></label>
          </div>
          <button class="btn btn-primary" style="margin-top:16px" data-act="save">설정 저장</button>
        </div>`;
      }
      if (segName === '장박') {
        return `<section class="card"><div class="card-head"><h2>진행 중인 장박</h2><span class="spacer"></span><span class="badge info">${long.length}건</span></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>예약자</th><th>사이트</th><th>기간</th><th class="right">박수</th><th class="right">금액</th><th>상태</th><th></th></tr></thead><tbody>
          ${long.map((r) => `<tr><td class="strong">${esc(r.name)}<div class="tiny muted">${r.no}</div></td><td>${esc(r.siteName)}</td><td>${dFull(r.checkin)} ~ ${dFull(r.checkout)}</td><td class="right">${r.nights}박</td><td class="right strong">${wonS(r.amount)}</td><td>${statusBadge(r.status)}</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="open-res" data-id="${r.id}">상세</button></td></tr>`).join('')}
          </tbody></table></div></section>`;
      }
      return `<section class="card"><div class="card-head"><h2>추가신청 현황</h2><span class="spacer"></span><span class="badge wait">${DB.extras.filter((e) => e.status === '접수').length}건 대기</span></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>날짜</th><th>예약자</th><th>사이트</th><th>신청 항목</th><th class="right">수량</th><th class="right">금액</th><th>상태</th><th></th></tr></thead><tbody>
        ${DB.extras.map((e) => `<tr><td class="strong">${dShort(e.date)}</td><td>${esc(e.name)}</td><td>${esc(e.siteName)}</td><td>${esc(e.item)}</td><td class="right">${e.qty}</td><td class="right strong">${wonS(e.amount)}</td><td>${statusBadge(e.status)}</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="extra-done" data-id="${e.id}">${e.status === '접수' ? '처리' : '보기'}</button></td></tr>`).join('')}
        </tbody></table></div></section>
        <div class="split-even">
          <section class="card"><div class="card-head"><h2>옵션 상품 매출</h2></div>
            ${DB.options.map((o) => '<div class="list-row"><div class="lr-main"><div class="lr-title">' + esc(o.name) + '</div><div class="lr-sub">' + wonS(o.fee) + ' · ' + esc(o.unit) + '</div></div><span class="lr-meta">' + (o.on ? badge('판매중', 'ok') : badge('중지', 'off')) + '</span></div>').join('')}
          </section>
          <section class="card"><div class="card-head"><h2>장박 요약</h2></div>
            <div class="stat-row"><div class="stat"><div class="sl">진행 중</div><div class="sv">${long.length}건</div></div><div class="stat"><div class="sl">총 박수</div><div class="sv">${long.reduce((a, r) => a + r.nights, 0)}박</div></div></div>
            <div class="hint-line" style="margin-top:12px">장박 예약은 관리자 등록 건으로, 일반 매출 집계와 분리해 보여줍니다.</div>
          </section>
        </div>`;
    },
    mount() { }
  });
  T.actions['set-seg'] = (d) => {
    T.state[d.key] = d.val;
    T.render();
  };
  T.actions['extra-done'] = (d) => {
    const e = DB.extras.find((x) => x.id === d.id);
    if (e && e.status === '접수') { e.status = '완료'; T.toast('추가신청을 처리했습니다.'); }
    T.render();
  };
  T.actions['open-extra'] = () => {
    T.openDrawer({
      kicker: '추가신청', title: '현장 옵션 신청 등록',
      body: `<div class="form-grid">
        <div class="field full"><label>예약 선택</label><select class="select">${DB.today.arrive.slice(0, 8).map((r) => '<option>' + r.name + ' · ' + r.siteName + ' ' + r.room + '</option>').join('')}</select></div>
        <div class="field"><label>옵션</label><select class="select" id="exItem">${DB.options.map((o) => '<option data-fee="' + o.fee + '">' + o.name + ' (' + wonS(o.fee) + ')</option>').join('')}</select></div>
        <div class="field"><label>수량</label><div class="stepper"><button data-step="-1">−</button><input id="exQty" value="1"><button data-step="1">+</button></div></div>
        <div class="field full"><label>메모</label><input class="input" placeholder="현장 전달사항"></div>
      </div><button class="btn btn-primary btn-block btn-lg" style="margin-top:16px" data-act="extra-save">추가신청 등록</button>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
    $$('.stepper button').forEach((b) => b.addEventListener('click', () => {
      const inp = b.parentElement.querySelector('input');
      inp.value = Math.max(1, parseInt(inp.value || '1', 10) + parseInt(b.getAttribute('data-step'), 10));
    }));
  };
  T.actions['extra-save'] = () => {
    const sel = $('#exItem');
    const fee = parseInt(sel.selectedOptions[0].getAttribute('data-fee') || '0', 10);
    const qty = parseInt($('#exQty').value || '1', 10);
    const r = DB.today.arrive[0];
    DB.extras.unshift({ id: 'E' + Date.now(), name: r.name, siteName: r.siteName + ' ' + r.room, item: sel.value.split(' (')[0], qty, amount: fee * qty, date: DB.TODAY, status: '접수' });
    T.closeDrawer(); T.toast('추가신청을 등록했습니다.'); T.render();
  };
  T.actions['open-longstay'] = () => {
    T.openDrawer({
      kicker: '장박 등록', title: '장박 예약 등록',
      body: `<div class="form-grid">
        <div class="field"><label>입실일</label><input class="input" type="date" value="${DB.TODAY}"></div>
        <div class="field"><label>퇴실일</label><input class="input" type="date" value="2027-03-31"></div>
        <div class="field full"><label>사이트</label><select class="select">${openSites.map((s) => '<option>' + s.name + '</option>').join('')}</select></div>
        <div class="field"><label>요금</label><input class="input" value="1,200,000"></div>
        <div class="field"><label>요금 납부</label><label class="check" style="height:42px;align-items:center"><input type="checkbox" checked> 입금 완료</label></div>
        <div class="field"><label>예약자명</label><input class="input" placeholder="홍길동"></div>
        <div class="field"><label>연락처</label><input class="input" placeholder="010-0000-0000"></div>
        <div class="field full"><label>관리자 메모</label><textarea class="input" rows="2" placeholder="장박 조건·특약"></textarea></div>
        <label class="check full"><input type="checkbox"> 문자메시지를 발송하지 않습니다</label>
      </div><button class="btn btn-primary btn-block btn-lg" style="margin-top:16px" data-act="longstay-save">예약 등록</button>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
  };
  T.actions['longstay-save'] = () => {
    DB.reservations.push({
      id: 'R' + Date.now(), no: '2026-L' + Math.floor(Math.random() * 900 + 100), name: '장박고객', phone: '010-0000-0000',
      siteId: 'CC', siteName: '카라반C', room: '카라반C 7번', checkin: DB.TODAY, checkout: '2027-03-31', nights: 111,
      people: 2, car: 1, amount: 1200000, paid: 1200000, method: '업체계좌', channel: '관리자', status: '예약완료', memo: '장박', reqAt: DB.TODAY, long: true
    });
    T.closeDrawer(); T.toast('장박 예약을 등록했습니다.'); T.render();
  };

  /* ============================================================
     ⑥ 입실 관리
     ============================================================ */
  T.register('res/checkin', {
    summary: () => {
      const arr = DB.today.arrive, done = arr.filter((r) => r.status === '입실').length;
      return {
        kicker: '예약 · 입실',
        title: `오늘 입실 <em>${arr.length}팀</em> 중 <em>${done}팀 완료</em> — 남은 팀은 아래에서 바로 입실 처리하세요`,
        desc: '입실 열의 버튼 한 번이면 완료 처리되고, 사전체크인 손님은 QR로 끝납니다.',
        stats: [
          { label: '입실 완료', value: done + '<small>팀</small>', hot: true },
          { label: '남은 팀', value: (arr.length - done) + '<small>팀</small>' },
          { label: '사전체크인', value: '9<small>명</small>' }
        ],
        actions: '<button class="btn btn-primary btn-sm" data-act="checkin-start">입실 처리 시작</button><button class="btn btn-ghost btn-sm" data-act="copy-checkin">체크인 링크 복사</button>'
      };
    },
    title: '입실 관리',
    sub: '사전체크인 · 현장 QR · 입실 현황을 한 화면에서.',
    actions: '<button class="btn btn-ghost" data-act="copy-checkin">체크인 링크 복사</button><button class="btn btn-primary" data-act="checkin-start">입실 처리</button>',
    tip: '고객이 미리 체크인하면 현장에서는 QR만 찍으면 됩니다. 안내문자는 건당 50원이에요.',
    body() {
      const arr = DB.today.arrive;
      const done = arr.filter((r) => r.status === '입실').length;
      return `<div class="bento">
        <section class="span-4 card"><div class="card-head"><h2>사전 체크인 안내</h2></div>
          <div style="font-size:2rem;font-weight:800" class="num" data-count="${arr.length}">0</div><p class="tiny muted">오늘 입실 팀</p>
          <div class="progress" style="margin-top:10px"><i style="width:72%"></i></div>
          <p class="tiny muted" style="margin-top:6px">안내 발송 13 / 완료 9</p>
        </section>
        <section class="span-4 card"><div class="card-head"><h2>현장 QR 입실</h2></div>
          <div style="font-size:2rem;font-weight:800" class="num" data-count="${done}">0</div><p class="tiny muted">오늘 입실 완료</p>
          <button class="btn btn-ghost btn-sm btn-block" style="margin-top:10px" data-act="qr-scan">QR 스캔 시작</button>
        </section>
        <section class="span-4 card"><div class="card-head"><h2>이용 비용</h2><span class="spacer"></span><span class="badge info">건당 50원</span></div>
          <p class="tiny muted" style="line-height:1.6">사전체크인 안내문자 발송에만 비용이 발생합니다. 발송되지 않으면 청구되지 않아요.</p>
          <div class="hint-line" style="margin-top:10px">Windows 노트북 + USB QR 스캐너 또는 땡큐 전용 태블릿 세트</div>
        </section>

        <section class="span-7 card"><div class="card-head"><h2>오늘 입실 현황</h2><span class="spacer"></span><span class="badge ok">${done} / ${arr.length}</span></div>
          <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>예약자</th><th>사이트</th><th>입실</th><th>상태</th><th></th></tr></thead><tbody>
          ${arr.map((r) => '<tr><td class="strong">' + esc(r.name) + '<div class="tiny muted">' + r.phone + '</div></td><td>' + esc(r.siteName) + ' ' + esc(r.room) + '</td><td>' + r.people + '인 · ' + dShort(r.checkin) + '</td><td>' + (r.status === '입실' ? badge('입실완료', 'ok') : badge('대기', 'wait')) + '</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="checkin-one" data-id="' + r.id + '">' + (r.status === '입실' ? '완료' : '입실') + '</button></td></tr>').join('')}
          </tbody></table></div>
        </section>

        <section class="span-5 card"><div class="card-head"><h2>진행 순서</h2></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${['체크인 링크 안내', '정보 입력 · 수칙 확인', '배치도 · QR 확인', '현장 입실 확인'].map((s, i) => '<div style="display:flex;gap:10px;align-items:center"><div class="step" style="width:26px;height:26px;padding:0;display:grid;place-items:center;border-radius:9px;background:var(--orange-soft);color:var(--orange-700);font-weight:800;font-size:.75rem;flex:0 0 26px">' + (i + 1) + '</div><div style="font-weight:700;font-size:.85rem">' + s + '</div></div>').join('')}
          </div>
          <div class="divider"></div>
          <div class="kv"><dt>입·퇴실</dt><dd>14:00 / 12:00 (카라반 15:00 / 11:00)</dd><dt>매너타임</dt><dd>21:00 ~ 07:00</dd><dt>필수 입력</dt><dd>방문자·차량·반려동물</dd></div>
        </section>
      </div>`;
    },
    mount() { }
  });
  T.actions['checkin-one'] = (d) => {
    const r = DB.reservations.find((x) => x.id === d.id);
    if (r) { r.status = '입실'; T.toast(r.name + '님 입실 처리했습니다.'); }
    T.render();
  };
  T.actions['checkin-start'] = () => T.toast('QR 스캐너를 기다리는 중입니다. (데모)', 'warn');
  T.actions['qr-scan'] = () => T.toast('QR 스캔 준비 완료 (데모)');
  T.actions['copy-checkin'] = () => {
    const url = 'https://m.thankqcamping.com/checkin?cseq=1&date=' + DB.TODAY;
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => T.toast('체크인 링크를 복사했습니다.'), () => T.toast(url, 'warn'));
    else T.toast(url);
  };

  /* ============================================================
     ⑦ 정산 달력
     ============================================================ */
  T.register('sales/settle', {
    summary: () => {
      const next = DB.settlements.find((s) => s.state === '예정') || DB.settlements[0];
      return {
        kicker: '정산 · 주간',
        title: `다음 정산 <em>${wonS(next.amt)}</em> — ${dFull(next.date)} 입금 예정입니다`,
        desc: '매주 수요일 정산합니다. 완료된 주는 초록, 예정은 주황으로 표시돼요.',
        stats: [
          { label: '정산 예정', value: wonS(next.amt) },
          { label: '정산 완료', value: wonS(DB.settlements.filter((s) => s.state === '완료').reduce((a, s) => a + s.done, 0)) },
          { label: '이번 달 매출', value: num(DB.months[11].amt) + '<small>원</small>' }
        ],
        actions: '<button class="btn btn-ghost btn-sm" data-go="#/sales/report">정산 자료 열기</button>'
      };
    },
    title: '정산 달력',
    sub: '매주 수요일 정산. 받을 돈과 남은 돈을 한눈에.',
    actions: '<button class="btn btn-ghost" data-go="#/sales/report">정산 자료</button>',
    tip: '정산은 매주 수요일이에요. 완료된 주는 초록, 예정은 주황으로 표시됩니다.',
    body() {
      const done = DB.settlements.filter((s) => s.state === '완료').reduce((a, s) => a + s.done, 0);
      const plan = DB.settlements.filter((s) => s.state === '예정').reduce((a, s) => a + s.amt, 0);
      return `<div class="kpi-grid">
        ${kpi({ label: '이번 달 결제', value: plan + done, suffix: '원', delta: '전월 +4.8%' })}
        ${kpi({ label: '정산 완료', value: done, suffix: '원' })}
        ${kpi({ label: '정산 예정', value: plan, suffix: '원', delta: '12.16 입금', deltaType: 'flat' })}
        ${kpi({ label: '정산 주기', value: 7, suffix: '일', delta: '매주 수요일' })}
      </div>
      <section class="card">
        <div class="card-head"><h2>정산 일정</h2><span class="spacer"></span><span class="badge info">매주 수요일</span></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${DB.settlements.map((s) => `<div style="display:flex;align-items:center;gap:14px;padding:14px;border:1px solid var(--line);border-radius:16px;background:${s.state === '예정' ? 'linear-gradient(100deg,#FFF8F2,#fff)' : '#fff'}">
            <div style="width:44px;height:44px;border-radius:14px;background:${s.state === '예정' ? 'var(--orange-soft)' : 'var(--ok-soft)'};color:${s.state === '예정' ? 'var(--orange-700)' : '#067647'};display:grid;place-items:center;font-weight:800;font-size:.78rem">${s.date.slice(8)}일</div>
            <div style="flex:1"><div style="font-weight:800">${s.week} 정기 정산</div><div class="tiny muted">${s.cnt}건 · ${dFull(s.date)}</div></div>
            <div style="text-align:right"><div style="font-weight:800" class="num">${wonS(s.state === '예정' ? s.amt : s.done)}</div><div>${statusBadge(s.state)}</div></div>
            <button class="btn btn-ghost btn-sm" data-act="settle-detail" data-date="${s.date}">내역</button>
          </div>`).join('')}
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>일별 결제 · 정산 합계</h2><span class="spacer"></span><span class="tiny muted">최근 7일</span></div>
        <div class="chart" id="settleChart"></div>
      </section>`;
    },
    mount(view) {
      T.mountChart(view.querySelector('#settleChart'), DB.weekDays.map((d) => ({ l: dShort(d.date), v: d.amt })), (v) => wonS(v));
    }
  });
  T.actions['settle-detail'] = (d) => {
    const rows = DB.feeRows.slice(0, 6);
    T.openDrawer({
      kicker: '정산 상세', title: dFull(d.date) + ' 정산',
      body: '<div class="stat-row"><div class="stat"><div class="sl">건수</div><div class="sv">' + rows.length + '건</div></div><div class="stat soft-o"><div class="sl">정산 금액</div><div class="sv">' + wonS(rows.reduce((a, r) => a + (r.pay - r.fee), 0)) + '</div></div></div>' +
        '<div class="list">' + rows.map((r) => T.listRow({ title: esc(r.name) + ' · ' + wonS(r.pay), sub: r.no + ' · 이용수수료 ' + wonS(r.fee), meta: statusBadge(r.status) })).join('') + '</div>',
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="csv-settle">엑셀</button>'
    });
  };
  T.actions['csv-settle'] = () => downloadCSV('정산상세.csv', ['예약번호', '예약자', '결제', '수수료'], DB.feeRows.map((r) => [r.no, r.name, r.pay, r.fee]));

  /* ============================================================
     ⑧ 정산 자료
     ============================================================ */
  T.register('sales/report', {
    summary: () => {
      const pay = DB.feeRows.reduce((a, r) => a + r.pay, 0);
      const fee = DB.feeRows.reduce((a, r) => a + r.fee, 0);
      return {
        kicker: '정산 · 자료',
        title: `결제 <em>${wonS(pay)}</em> · 수수료 <em>${wonS(fee)}</em> — 정산액은 ${wonS(pay - fee)}입니다`,
        desc: '수수료 7%를 뺀 금액이 정산됩니다. 엑셀로 바로 내려받아 장부에 붙이세요.',
        stats: [
          { label: '결제 합계', value: wonS(pay) },
          { label: '수수료', value: wonS(fee) },
          { label: '정산액', value: wonS(pay - fee), hot: true }
        ],
        actions: '<button class="btn btn-primary btn-sm" data-act="settle-run">정산 실행</button><button class="btn btn-ghost btn-sm" data-act="csv-report">엑셀 내려받기</button>'
      };
    },
    title: '정산 자료',
    sub: '수수료·적립금·쿠폰까지 한 번에 내려받아요.',
    actions: '<button class="btn btn-ghost" data-act="csv-report">엑셀</button><button class="btn btn-primary" data-act="settle-run">정산 실행</button>',
    tip: '이용수수료는 7%예요. 결제금액에서 수수료를 뺀 금액이 정산됩니다.',
    body() {
      const segName = T.state.reportSeg || '정산자료';
      const map = {
        '정산자료': { rows: DB.feeRows, cols: ['예약번호', '예약자', '결제', '수수료', '정산'], key: (r) => [r.no, r.name, wonS(r.pay), wonS(r.fee), wonS(r.pay - r.fee)], head: ['예약번호', '예약자', '결제금액', '이용수수료(7%)', '정산금액'] },
        '수수료': { rows: DB.feeRows.slice(0, 10), cols: [], key: (r) => [r.no, r.name, wonS(r.total), wonS(r.fee), r.status], head: ['예약번호', '예약자', '총예약금액', '이용수수료', '상태'] },
        '적립금·쿠폰': { rows: DB.pcRows, cols: [], key: (r) => [r.no, r.name, wonS(r.coupon), wonS(r.point), r.couponName], head: ['예약번호', '예약자', '쿠폰결제', '적립금', '쿠폰명'] },
        '통합자료': { rows: DB.feeRows, cols: [], key: (r) => [r.no, r.name, wonS(r.pay), wonS(r.fee), r.settle], head: ['예약번호', '예약자', '결제금액', '수수료', '정산일'] },
        '쿠폰이용': { rows: DB.couponUse, cols: [], key: (r) => [r.no, r.name, r.couponName, wonS(r.coupon), r.settle], head: ['예약번호', '예약자', '쿠폰명', '할인', '정산일'] }
      };
      const cur = map[segName] || map['정산자료'];
      const sum = cur.rows.reduce((a, r) => a + (r.pay || 0), 0);
      const fee = cur.rows.reduce((a, r) => a + (r.fee || 0), 0);
      return `<div class="kpi-grid">
        ${kpi({ label: '조회 건수', value: cur.rows.length, suffix: '건' })}
        ${kpi({ label: '결제 금액', value: sum, suffix: '원' })}
        ${kpi({ label: '이용 수수료', value: fee, suffix: '원' })}
        ${kpi({ label: '정산 금액', value: sum - fee, suffix: '원' })}
      </div>
      <section class="card">
        <div class="toolbar" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
          ${seg('reportSeg', ['정산자료', '수수료', '적립금·쿠폰', '통합자료', '쿠폰이용'], segName)}
          <span style="flex:1"></span>
          <select class="select" style="max-width:150px;height:38px"><option>2026년 12월</option><option>2026년 11월</option></select>
        </div>
        <div class="table-wrap"><table class="tbl"><thead><tr>${cur.head.map((h, i) => '<th class="' + (i > 1 && i < 4 ? 'right' : '') + '">' + h + '</th>').join('')}<th></th></tr></thead><tbody>
          ${cur.rows.map((r) => '<tr>' + cur.key(r).map((v, i) => '<td class="' + (i > 1 && i < 4 ? 'right strong' : '') + '">' + (typeof v === 'string' && v.indexOf('원') > -1 ? v : esc(v)) + '</td>').join('') + '<td class="right"><button class="btn btn-ghost btn-sm" data-act="row-detail" data-no="' + r.no + '">상세</button></td></tr>').join('')}
        </tbody></table></div>
      </section>
      <div class="split-even">
        <section class="card"><div class="card-head"><h2>정산 규칙</h2></div>
          <div class="kv"><dt>이용 요금제</dt><dd>수수료 7%</dd><dt>전자결제</dt><dd>예약완료일 다음 월요일</dd><dt>업체계좌</dt><dd>다음날 Q머니 차감</dd><dt>카드 수수료</dt><dd>3%</dd><dt>가상계좌</dt><dd>건당 500원</dd></div>
        </section>
        <section class="card"><div class="card-head"><h2>정산 리포트</h2><span class="spacer"></span><button class="link-btn" data-act="print-report">인쇄</button></div>
          <div class="kv"><dt>기간</dt><dd>2026.11.01 ~ 2026.11.30</dd><dt>이용 건수</dt><dd>1,091건</dd><dt>객실별</dt><dd>사이트A 612 · B 214 · 카라반 265</dd><dt>현금 / 카드</dt><dd>41,200,000 / 30,200,000</dd></div>
        </section>
      </div>`;
    },
    mount() { }
  });
  T.actions['csv-report'] = () => downloadCSV('정산자료.csv', ['예약번호', '예약자', '결제', '수수료'], DB.feeRows.map((r) => [r.no, r.name, r.pay, r.fee]));
  T.actions['settle-run'] = () => T.toast('12월 2주 정산을 실행했습니다. (데모)');
  T.actions['print-report'] = () => { T.toast('인쇄 화면을 준비했습니다. (데모)'); window.print(); };
  T.actions['row-detail'] = (d) => {
    const r = DB.feeRows.find((x) => x.no === d.no) || DB.feeRows[0];
    T.openDrawer({
      kicker: '정산 상세', title: r.no,
      body: '<dl class="kv"><dt>예약자</dt><dd>' + esc(r.name) + '</dd><dt>신청일</dt><dd>' + dFull(r.req) + '</dd><dt>결제구분</dt><dd>' + esc(r.method) + '</dd><dt>채널</dt><dd>' + esc(r.channel) + '</dd><dt>총 예약금</dt><dd>' + wonS(r.total) + '</dd><dt>쿠폰</dt><dd>' + wonS(r.coupon) + '</dd><dt>적립금</dt><dd>' + wonS(r.point) + '</dd><dt>결제금액</dt><dd>' + wonS(r.pay) + '</dd><dt>이용수수료</dt><dd>' + wonS(r.fee) + '</dd><dt>정산일</dt><dd>' + dFull(r.settle) + '</dd><dt>상태</dt><dd>' + statusBadge(r.status) + '</dd></dl>',
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
  };

  /* ============================================================
     ⑨ 매출 분석
     ============================================================ */
  T.register('sales/analytics', {
    summary: () => {
      const m = DB.months[11], prev = DB.months[10];
      const d = Math.round((m.amt - prev.amt) / prev.amt * 1000) / 10;
      return {
        kicker: '정산 · 분석',
        title: `12월 매출 <em>${wonS(m.amt)}</em> — 전월 대비 <em>${d > 0 ? '+' : ''}${d}%</em>`,
        desc: '막대를 누르면 그날 매출이 보입니다. 월별로 바꿔 큰 흐름도 확인하세요.',
        stats: [
          { label: '12월 매출', value: wonS(m.amt), hot: true },
          { label: '12월 예약', value: num(m.res) + '<small>건</small>' },
          { label: '전월 대비', value: (d > 0 ? '+' : '') + d + '<small>%</small>' }
        ],
        actions: '<button class="btn btn-ghost btn-sm" data-act="csv-analytics">엑셀</button>'
      };
    },
    title: '매출 분석',
    sub: '일별·월별 흐름과 객실별 성과를 시각으로.',
    actions: '<button class="btn btn-ghost" data-act="csv-analytics">엑셀</button>',
    tip: '막대를 누르면 그날 매출이 보여요. 월별로 바꿔서 큰 흐름도 볼 수 있습니다.',
    body() {
      const mode = T.state.analytics || '일별';
      const data = mode === '일별' ? DB.days30 : DB.months.map((m) => ({ date: m.m, res: m.res, amt: m.amt }));
      const max = Math.max.apply(null, data.map((d) => d.amt));
      return `<div class="kpi-grid">
        ${kpi({ label: '기간 매출', value: data.reduce((a, d) => a + d.amt, 0), suffix: '원' })}
        ${kpi({ label: '예약 건수', value: data.reduce((a, d) => a + d.res, 0), suffix: '건' })}
        ${kpi({ label: '객단가', value: Math.round(data.reduce((a, d) => a + d.amt, 0) / Math.max(1, data.reduce((a, d) => a + d.res, 0))), suffix: '원' })}
        ${kpi({ label: '취소율', value: 49, suffix: '%', delta: '개선 필요', deltaType: 'down' })}
      </div>
      <section class="card">
        <div class="card-head"><h2>${mode} 매출</h2><span class="spacer"></span>${seg('analytics', ['일별', '월별'], mode)}</div>
        <div class="chart" id="analyticsChart"></div>
        <div class="split-even" style="margin-top:16px">
          <div><h3 style="font-size:.86rem;font-weight:800;margin-bottom:8px">객실별 비중</h3>
            ${[['사이트A', 56], ['사이트B', 18], ['카라반B', 15], ['카라반C', 11]].map(([n, p]) => '<div style="margin-bottom:8px"><div style="display:flex;justify-content:space-between;font-size:.78rem;font-weight:700"><span>' + n + '</span><span>' + p + '%</span></div><div class="progress" style="margin-top:4px"><i style="width:' + p + '%"></i></div></div>').join('')}
          </div>
          <div><h3 style="font-size:.86rem;font-weight:800;margin-bottom:8px">결제 구분</h3>
            <div class="dot-list">
              <div class="dot-row"><span class="d"></span>신용카드<span class="n">58%</span></div>
              <div class="dot-row"><span class="d" style="background:#2E90FA"></span>업체계좌<span class="n">29%</span></div>
              <div class="dot-row"><span class="d" style="background:#7A5AF8"></span>무통장<span class="n">13%</span></div>
            </div>
          </div>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>${mode} 상세</h2><span class="spacer"></span><span class="badge off">퇴실일 기준</span></div>
        <div class="table-wrap" style="max-height:340px"><table class="tbl tbl-compact"><thead><tr><th>${mode === '일별' ? '일자' : '월'}</th><th class="right">예약</th><th class="right">매출</th><th>비중</th></tr></thead><tbody>
          ${data.slice().reverse().map((d) => '<tr><td class="strong">' + esc(d.date || d.m) + '</td><td class="right">' + d.res + '</td><td class="right strong">' + wonS(d.amt) + '</td><td><div class="progress" style="width:80px"><i style="width:' + Math.round(d.amt / max * 100) + '%"></i></div></td></tr>').join('')}
        </tbody></table></div>
      </section>`;
    },
    mount(view) {
      const mode = T.state.analytics || '일별';
      const data = mode === '일별' ? DB.days30 : DB.months.map((m) => ({ l: m.m, v: m.amt }));
      T.mountChart(view.querySelector('#analyticsChart'), (mode === '일별' ? DB.days30 : DB.months).map((d) => ({ l: d.date ? dShort(d.date) : d.m, v: d.amt })), (v) => wonS(v));
    }
  });
  T.actions['csv-analytics'] = () => downloadCSV('매출분석.csv', ['일자', '예약', '매출'], DB.days30.map((d) => [d.date, d.res, d.amt]));

  /* ============================================================
     ⑩ 시설 상품
     ============================================================ */
  T.register('sales/facility', {
    summary: () => ({
      kicker: '정산 · 시설',
      title: `시설 상품 <em>${DB.facilities.length}종</em> — 현장에서 결제하고 그 자리에서 매출로 남깁니다`,
      desc: '자전거·수영장·임대시설은 캠핑장 예약과 별도로 결제됩니다. 수수료는 0.5%예요.',
      stats: [
        { label: '등록 상품', value: DB.facilities.length + '<small>종</small>' },
        { label: '이번 달 매출', value: '128<small>만원</small>', hot: true },
        { label: '수수료', value: '0.5<small>%</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="fac-add">상품 등록</button>'
    }),
    title: '시설 상품',
    sub: '자전거·수영장·임대시설을 현장에서 바로 결제하고 매출로 남겨요.',
    actions: '<button class="btn btn-primary" data-act="fac-add">+ 상품 등록</button>',
    tip: '시설 상품은 캠핑장 예약과 별도로 결제돼요. 수수료는 0.5%입니다.',
    body() {
      const segName = T.state.facilitySeg || '상품';
      if (segName === '결제') {
        return `<div class="split">
          <section class="card"><div class="card-head"><h2>현장 결제</h2><span class="spacer"></span><span class="badge info">수수료 0.5%</span></div>
            ${['자전거', '수영장', '임대시설'].map((cat, ci) => `<div style="margin-bottom:14px"><div class="tiny muted" style="margin-bottom:6px">${cat}</div>` +
              DB.facilities.filter((f) => f.cat === cat).slice(0, 3).map((f) => `<div class="list-row"><div class="lr-main"><div class="lr-title">${esc(f.name)}</div><div class="lr-sub">${wonS(f.price)}</div></div><div class="stepper" data-faci="${f.id}"><button data-step="-1">−</button><input value="0" data-price="${f.price}"><button data-step="1">+</button></div></div>`).join('') + '</div>').join('')}
          </section>
          <section class="card"><div class="card-head"><h2>결제 금액</h2></div>
            <div style="font-size:2.2rem;font-weight:800" id="facTotal">0원</div>
            <div class="field" style="margin-top:14px"><label>핸드폰 뒷자리</label><input class="input" placeholder="4자리" maxlength="4"></div>
            <button class="btn btn-primary btn-lg btn-block" style="margin-top:14px" data-act="fac-pay">결제하기</button>
          </section>
        </div>`;
      }
      if (segName === '매출') {
        return `<section class="card"><div class="card-head"><h2>시설 매출 내역</h2><span class="spacer"></span><span class="badge ok">오늘 4건</span></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>판매일</th><th>시설</th><th>상품</th><th class="right">수량</th><th class="right">결제</th><th class="right">수수료</th><th>결제구분</th></tr></thead><tbody>
          ${DB.facilities.slice(0, 8).map((f, i) => '<tr><td>' + dShort(DB.TODAY) + '</td><td>' + f.cat + '</td><td class="strong">' + esc(f.name) + '</td><td class="right">' + (i % 2 + 1) + '</td><td class="right strong">' + wonS(f.price * (i % 2 + 1)) + '</td><td class="right muted">' + wonS(Math.round(f.price * (i % 2 + 1) * 0.005)) + '</td><td>' + (i % 2 ? '현장결제' : '카드') + '</td></tr>').join('')}
          </tbody></table></div>
        </section>`;
      }
      if (segName === '자료') {
        const cats = ['자전거', '수영장', '임대시설', '공공선착장', '전동관람차'];
        const vals = [42, 31, 18, 6, 3];
        return `<section class="card"><div class="card-head"><h2>시설별 매출 비중</h2><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="csv-fac">엑셀</button></div>
          ${cats.map((c, i) => '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:.82rem;font-weight:700"><span>' + c + '</span><span>' + vals[i] + '%</span></div><div class="progress" style="margin-top:5px"><i style="width:' + vals[i] + '%"></i></div></div>').join('')}
          <div class="stat-row" style="margin-top:16px"><div class="stat"><div class="sl">총 판매</div><div class="sv">17,893건</div></div><div class="stat soft-o"><div class="sl">총 매출</div><div class="sv">62,480,000원</div></div></div>
        </section>`;
      }
      return `<div class="kpi-grid">
        ${kpi({ label: '등록 상품', value: DB.facilities.length, suffix: '개' })}
        ${kpi({ label: '오늘 판매', value: 42000, suffix: '원' })}
        ${kpi({ label: '이번 달', value: 2840000, suffix: '원' })}
        ${kpi({ label: '수수료', value: 0.5, decimals: 1, suffix: '%' })}
      </div>
      <div class="photo-grid">${DB.facilities.map((f, i) => `<div class="card pad-sm" style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;align-items:center;gap:8px"><div style="width:34px;height:34px;border-radius:10px;background:var(--orange-soft);color:var(--orange-700);display:grid;place-items:center;font-weight:800;font-size:.72rem">${i + 1}</div><div><div style="font-weight:800;font-size:.86rem">${esc(f.name)}</div><div class="tiny muted">${f.cat}</div></div></div><div style="display:flex;align-items:center;justify-content:space-between"><b>${wonS(f.price)}</b><button class="btn btn-ghost btn-sm" data-act="fac-edit">수정</button></div></div>`).join('')}</div>`;
    },
    mount(view) {
      const total = view.querySelector('#facTotal');
      if (!total) return;
      view.querySelectorAll('.stepper').forEach((st) => {
        st.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
          const inp = st.querySelector('input');
          inp.value = Math.max(0, parseInt(inp.value || '0', 10) + parseInt(b.getAttribute('data-step'), 10));
          let sum = 0;
          view.querySelectorAll('.stepper input').forEach((i) => { sum += (parseInt(i.value || '0', 10) * parseInt(i.getAttribute('data-price'), 10)); });
          total.textContent = wonS(sum);
        }));
      });
    }
  });
  T.actions['fac-add'] = () => T.openDrawer({ kicker: '시설 상품', title: '상품 등록', body: '<div class="form-grid"><div class="field"><label>시설구분</label><select class="select"><option>자전거</option><option>수영장</option><option>임대시설</option><option>공공선착장</option></select></div><div class="field"><label>상품명</label><input class="input" placeholder="예: 성인 자전거"></div><div class="field"><label>금액</label><input class="input" placeholder="3000"></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });
  T.actions['fac-pay'] = () => T.toast('현장 결제를 완료했습니다. (데모)');
  T.actions['fac-edit'] = () => T.openDrawer({ kicker: '시설 상품', title: '상품 수정', body: '<div class="form-grid"><div class="field"><label>상품명</label><input class="input" value="성인 자전거"></div><div class="field"><label>금액</label><input class="input" value="3000"></div></div>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="save">저장</button>' });
  T.actions['csv-fac'] = () => downloadCSV('시설매출.csv', ['상품', '금액'], DB.facilities.map((f) => [f.name, f.price]));

  /* ============================================================
     ⑪ Q머니
     ============================================================ */
  T.register('sales/qmoney', {
    summary: () => ({
      kicker: '정산 · Q머니',
      title: `Q머니 잔액 <em>${wonS(DB.qmoney.balance)}</em> — ${DB.qmoney.balance < 0 ? '충전하면 문자·광고가 바로 나갑니다' : '문자·광고에 쓰는 충전금입니다'}`,
      desc: '잔액이 모자라면 문자가 나가지 않습니다. 충전은 1탭이면 끝납니다.',
      stats: [
        { label: '현재 잔액', value: wonS(DB.qmoney.balance), hot: DB.qmoney.balance < 0 },
        { label: '이번 달 문자', value: '234<small>건</small>' },
        { label: '사용 금액', value: '5,850<small>원</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="charge-qmoney">충전</button><button class="btn btn-ghost btn-sm" data-act="qmoney-out">출금</button>'
    }),
    title: 'Q머니',
    sub: '문자·광고에 쓰는 충전금. 잔액과 입출금을 한 화면에.',
    actions: '<button class="btn btn-ghost" data-act="qmoney-out">출금</button><button class="btn btn-primary" data-act="charge-qmoney">충전</button>',
    tip: 'Q머니는 문자 발송·광고에 쓰는 충전금이에요. 잔액이 모자라면 문자가 나가지 않습니다.',
    body() {
      const segName = T.state.qSeg || '전체';
      const rows = DB.qmoney.rows.filter((r) => segName === '전체' || (segName === '입금' ? r.type === '입금' : r.type === '차감'));
      return `<div class="bento">
        <section class="span-5 card" style="background:linear-gradient(150deg,#0F1729,#1D2B47);color:#fff;border:0">
          <div class="tiny" style="color:#AFC0DA;font-weight:700">보유 Q머니</div>
          <div style="font-size:2.3rem;font-weight:800;letter-spacing:-.03em;margin-top:6px;color:${DB.qmoney.balance < 0 ? '#FFB4A2' : '#fff'}">${wonS(DB.qmoney.balance)}</div>
          <div class="badge" style="background:rgba(255,107,0,.2);color:#FFB07A;margin-top:10px">${DB.qmoney.balance < 0 ? '충전이 필요합니다' : '정상'}</div>
          <div style="display:flex;gap:8px;margin-top:18px">
            <button class="btn btn-primary btn-sm" data-act="charge-qmoney">충전하기</button>
            <button class="btn btn-sm" style="background:rgba(255,255,255,.12);color:#fff" data-act="qmoney-out">출금</button>
          </div>
        </section>
        <section class="span-7 card"><div class="card-head"><h2>이번 달 사용</h2><span class="spacer"></span><span class="badge off">12월</span></div>
          <div class="stat-row"><div class="stat"><div class="sl">문자 발송</div><div class="sv">234건</div></div><div class="stat"><div class="sl">Q머니 사용</div><div class="sv">5,850원</div></div><div class="stat soft-o"><div class="sl">광고</div><div class="sv">0원</div></div></div>
          <div class="hint-line warn" style="margin-top:12px">잔액이 마이너스예요. 충전하지 않으면 관리자 문자 발송이 중지됩니다.</div>
        </section>
        <section class="span-12 card">
          <div class="card-head"><h2>입출 내역</h2><span class="spacer"></span>${seg('qSeg', ['전체', '입금', '차감'], segName)}<button class="btn btn-ghost btn-sm" data-act="csv-qmoney" style="margin-left:8px">엑셀</button></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>일자</th><th>구분</th><th class="right">금액</th><th class="right">잔액</th><th>내역</th></tr></thead><tbody>
            ${rows.map((r) => '<tr><td>' + dFull(r.date) + '</td><td>' + (r.type === '입금' ? badge('입금', 'ok') : badge('차감', 'danger')) + '</td><td class="right strong">' + (r.type === '입금' ? '+' : '-') + wonS(r.amount) + '</td><td class="right">' + wonS(r.after) + '</td><td class="muted">' + esc(r.memo) + '</td></tr>').join('')}
          </tbody></table></div>
        </section>
      </div>`;
    },
    mount() { }
  });
  T.actions['charge-qmoney'] = () => {
    T.openDrawer({
      kicker: 'Q머니', title: 'Q머니 충전',
      body: `<div class="field"><label>충전 금액</label><div class="chips" id="qmAmt">${[10000, 30000, 50000, 100000].map((v, i) => '<button class="chip ' + (i === 1 ? 'active' : '') + '" data-v="' + v + '">' + num(v) + '원</button>').join('')}</div></div>
        <div class="field" style="margin-top:12px"><label>결제 수단</label><select class="select"><option>신용카드</option><option>계좌이체</option><option>무통장입금</option></select></div>
        <div class="hint-line" style="margin-top:12px">충전한 Q머니는 문자 발송·광고에 자동으로 차감됩니다.</div>
        <button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="qmoney-pay">결제하고 충전</button>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
    $$('#qmAmt .chip').forEach((c) => c.addEventListener('click', () => { $$('#qmAmt .chip').forEach((x) => x.classList.remove('active')); c.classList.add('active'); }));
  };
  T.actions['qmoney-pay'] = () => {
    const amt = parseInt(($('#qmAmt .chip.active') || {}).getAttribute ? $('#qmAmt .chip.active').getAttribute('data-v') : '30000', 10);
    DB.qmoney.balance += amt;
    DB.qmoney.rows.unshift({ date: DB.TODAY, type: '입금', amount: amt, after: DB.qmoney.balance, memo: 'Q머니 충전' });
    T.closeDrawer(); T.toast(num(amt) + '원을 충전했습니다.'); T.render();
  };
  T.actions['qmoney-out'] = () => T.openDrawer({ kicker: 'Q머니', title: 'Q머니 출금', body: '<div class="field"><label>출금 금액</label><input class="input" placeholder="0"></div><div class="hint-line" style="margin-top:12px">출금은 등록된 정산 계좌로만 가능합니다.</div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">출금 신청</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });
  T.actions['csv-qmoney'] = () => downloadCSV('Q머니내역.csv', ['일자', '구분', '금액', '잔액'], DB.qmoney.rows.map((r) => [r.date, r.type, r.amount, r.after]));
})();
