/* ============================================================
   Views — 캠핑장 · 운영 / 고객 · 마케팅 · 문자 / 가이드
   ============================================================ */
(function () {
  const T = window.TQ, DB = T.DB;
  const { esc, num, wonS, dShort, dFull, badge, statusBadge, kpi, emptyBox } = T;
  const $ = T.$, $$ = T.$$;
  const SITES = DB.SITES.filter((s) => !s.hidden);

  /* ============================================================
     ⑫ 기본 · 판매자 정보
     ============================================================ */
  T.register('camp/info', {
    summary: () => ({
      kicker: '운영 · 기본 정보',
      title: '고객에게 보이는 정보와 정산 계좌를 <em>이 화면에서 바로</em> 고치세요',
      desc: '여기 정보가 고객 앱과 네이버·여기어때에 그대로 노출됩니다.',
      stats: [
        { label: '노출 채널', value: DB.channels.filter((c) => c.status === '연동중').length + '<small>/4</small>' },
        { label: '정보 완성도', value: '92<small>%</small>', hot: true },
        { label: '정산 계좌', value: '등록<small>됨</small>' }
      ],
      actions: '<button class="btn btn-ghost btn-sm" data-act="save">저장</button><span class="sum-note">입력 후 저장 1번이면 반영</span>'
    }),
    title: '기본 · 판매자 정보',
    sub: '고객에게 보이는 캠핑장 정보와 정산 받을 계좌.',
    actions: '<button class="btn btn-primary" data-act="save">저장</button>',
    tip: '여기 정보가 고객 앱과 네이버·여기어때에 그대로 보입니다. 바꾸면 바로 반영돼요.',
    body() {
      const groups = [
        { name: '공용시설', n: 8, items: ['화장실', '샤워장', '개수대', '취사장', '주차장', '관리사무소', '피크닉장', '운동장'] },
        { name: '편의시설', n: 32, items: ['매점', '카페', '식당', '바비큐장', '수영장', '놀이터', '반려동물놀이터', '전기시설'] },
        { name: '편의서비스', n: 29, items: ['바비큐 대여', '텐트 대여', '침구 대여', '장작 판매', '얼음 판매', '샤워용품', '자전거 대여', '짐 보관'] },
        { name: '인근레저', n: 11, items: ['수상레저', '자전거길', '등산로', '낚시터', '골프장', '스키장'] },
        { name: '주변환경', n: 6, items: ['강/호수', '산', '숲', '들판', '도심', '해변'] }
      ];
      return `<div class="split">
        <section class="card">
          <div class="card-head"><h2>캠핑장 기본정보</h2><span class="spacer"></span><span class="badge ok">노출중</span></div>
          <div class="form-grid">
            <div class="field"><label>캠핑장명</label><input class="input" value="${esc(DB.CAMP.name)}"></div>
            <div class="field"><label>대표 전화</label><input class="input" value="031-8078-8028"></div>
            <div class="field"><label>휴대폰</label><input class="input" value="010-3788-4936"></div>
            <div class="field"><label>홈페이지</label><input class="input" value="https://jarasum.thankqcamping.com"></div>
            <div class="field full"><label>주소</label><input class="input" value="${esc(DB.CAMP.addr)}"></div>
            <div class="field"><label>위도</label><input class="input" value="37.7891" readonly></div>
            <div class="field"><label>경도</label><input class="input" value="127.5234" readonly></div>
            <div class="field full"><label>검색 태그 (최대 10개)</label><div class="chips"><button class="chip active">가평</button><button class="chip active">자라섬</button><button class="chip active">오토캠핑</button><button class="chip">카라반</button><button class="chip">+ 추가</button></div></div>
            <div class="field full"><label>캠핑장 소개</label><textarea class="input" rows="3">자라섬의 사계절을 온몸으로 느낄 수 있는 캠핑장입니다. 넓은 사이트와 깨끗한 시설, 편안한 매너타임으로 가족 캠핑에 좋습니다.</textarea></div>
          </div>
          <div class="divider"></div>
          <div class="card-head"><h2>시설 · 서비스</h2><span class="spacer"></span><span class="tiny muted">총 86개 항목</span></div>
          ${groups.map((g) => `<div style="margin-bottom:12px"><div class="tiny" style="font-weight:800;color:var(--muted);margin-bottom:6px">${g.name} <span style="color:var(--muted-2)">${g.n}</span></div><div class="chips">${g.items.map((it) => '<button class="chip ' + (g.items.indexOf(it) < 6 ? 'active' : '') + '">' + it + '</button>').join('')}<button class="chip">+' + Math.max(0, g.n - g.items.length) + '</button></div></div>`).join('')}
        </section>

        <div style="display:flex;flex-direction:column;gap:16px">
          <section class="card">
            <div class="card-head"><h2>판매자 정보</h2><span class="spacer"></span>${badge('검증완료', 'ok')}</div>
            <div class="kv"><dt>사업자명</dt><dd>자라섬캠핑장</dd><dt>대표자</dt><dd>김은혜</dd><dt>사업자번호</dt><dd>123-45-67890</dd><dt>업종</dt><dd>야영장업</dd></div>
            <div class="divider"></div>
            <div class="tiny" style="font-weight:800;color:var(--muted);margin-bottom:8px">제출 서류</div>
            <div class="dot-list">
              ${[['사업자등록증', 'ok'], ['관광사업등록증', 'ok'], ['숙박업 영업신고증', 'ok'], ['안전캠핑 수료증', 'wait']].map(([n, s]) => '<div class="dot-row"><span class="d" style="background:' + (s === 'ok' ? '#12B76A' : '#F79009') + '"></span>' + n + '<span class="n">' + (s === 'ok' ? '제출' : '확인중') + '</span></div>').join('')}
            </div>
          </section>
          <section class="card">
            <div class="card-head"><h2>정산 계좌</h2><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="save">변경</button></div>
            <div class="kv"><dt>은행</dt><dd>농협</dd><dt>예금주</dt><dd>김은혜</dd><dt>계좌번호</dt><dd class="num">302-****-****-11</dd><dt>정산 방식</dt><dd>매주 수요일</dd></div>
            <div class="hint-line" style="margin-top:12px">계좌를 바꾸면 본인인증 후 반영됩니다.</div>
          </section>
          <section class="card">
            <div class="card-head"><h2>제휴 채널</h2></div>
            <div class="dot-list">${DB.channels.map((c) => '<div class="dot-row"><span class="d" style="background:' + (c.status === '연동중' ? '#12B76A' : '#D0D5DD') + '"></span>' + esc(c.name) + '<span class="n">' + (c.status === '연동중' ? '연동중' : '미연동') + '</span></div>').join('')}</div>
          </section>
        </div>
      </div>`;
    },
    mount() { }
  });

  /* ============================================================
     ⑬ 사이트 · 시설
     ============================================================ */
  T.register('camp/site', {
    summary: () => ({
      kicker: '운영 · 사이트',
      title: `사이트 <em>${SITES.filter((s) => !s.hidden).length}종 · ${SITES.filter((s) => !s.hidden).reduce((a, s) => a + s.rooms, 0)}방</em> — 방 수를 바꾸면 달력·요금에 바로 반영됩니다`,
      desc: '비공개 객실과 부대시설도 여기서 함께 관리합니다.',
      stats: [
        { label: '판매 사이트', value: SITES.filter((s) => !s.hidden).length + '<small>종</small>' },
        { label: '전체 방', value: SITES.reduce((a, s) => a + s.rooms, 0) + '<small>방</small>', hot: true },
        { label: '비공개', value: SITES.filter((s) => s.hidden).length + '<small>개</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="site-add">사이트 등록</button>'
    }),
    title: '사이트 · 시설',
    sub: '객실(사이트)과 부대시설, 비공개 객실을 관리해요.',
    actions: '<button class="btn btn-ghost" data-act="site-add">+ 사이트 등록</button>',
    tip: '사이트(방)는 고객이 예약하는 단위예요. 방 수를 바꾸면 달력과 요금에 바로 반영됩니다.',
    body() {
      return `<div class="kpi-grid">
        ${kpi({ label: '전체 사이트', value: 135, suffix: '방' })}
        ${kpi({ label: '판매 중', value: 134, suffix: '방' })}
        ${kpi({ label: '비공개', value: 29, suffix: '건' })}
        ${kpi({ label: '부대시설', value: 86, suffix: '개' })}
      </div>
      <div class="bento">
        ${SITES.map((s) => `<section class="span-3 card"><div class="card-head"><div style="width:34px;height:34px;border-radius:11px;background:${s.color}18;color:${s.color};display:grid;place-items:center;font-weight:800;font-size:.72rem">${s.id}</div><div><h2 style="font-size:.92rem">${s.name}</h2><div class="tiny muted">${s.type}</div></div><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="site-edit" data-site="${s.id}">수정</button></div>
          <div style="display:flex;gap:8px"><div class="stat" style="flex:1"><div class="sl">방</div><div class="sv">${s.rooms}</div></div><div class="stat" style="flex:1"><div class="sl">사진</div><div class="sv">${12 + s.rooms % 7}</div></div></div>
          <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><span class="badge ok">2박우선</span><span class="badge info">사이드주차</span>${s.type === '카라반' ? '' : '<span class="badge off">반려동물 불가</span>'}</div>
        </section>`).join('')}
      </div>
      <div class="split">
        <section class="card"><div class="card-head"><h2>부대시설 · 서비스</h2><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="save">추가</button></div>
          <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>시설</th><th>운영정보</th><th class="right">관리</th></tr></thead><tbody>
            ${['샤워장 · 온수 24시간', '개수대 · 12개소', '취사장 · 8개소', '매점 · 09:00~21:00', '바비큐장 · 12개소'].map((x) => '<tr><td class="strong">' + x.split(' · ')[0] + '</td><td class="muted">' + x.split(' · ')[1] + '</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="save">수정</button></td></tr>').join('')}
          </tbody></table></div>
        </section>
        <section class="card"><div class="card-head"><h2>비공개 객실</h2><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="site-close-add">+ 등록</button></div>
          <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>사이트</th><th>기간</th><th>사유</th></tr></thead><tbody>
            <tr><td>무장애카라반</td><td>상시</td><td class="muted">운영 준비</td></tr>
            <tr><td>사이트A 33번</td><td>12.22~12.23</td><td class="muted">제설 작업</td></tr>
          </tbody></table></div>
          <div class="hint-line" style="margin-top:10px">비공개 객실은 예약·노출에서 제외됩니다.</div>
        </section>
      </div>`;
    },
    mount() { }
  });
  T.actions['site-add'] = () => T.openDrawer({ kicker: '사이트', title: '사이트(객실) 등록', body: '<div class="form-grid"><div class="field"><label>사이트명</label><input class="input" placeholder="예: 사이트A"></div><div class="field"><label>구분</label><select class="select"><option>오토캠핑</option><option>카라반</option><option>글램핑</option></select></div><div class="field"><label>방 수</label><input class="input" placeholder="10"></div><div class="field"><label>기본 요금</label><input class="input" placeholder="45,000"></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });
  T.actions['site-edit'] = (d) => {
    const s = DB.siteOf(d.site);
    T.openDrawer({
      kicker: '사이트 수정', title: s.name,
      body: `<div class="form-grid"><div class="field"><label>사이트명</label><input class="input" value="${esc(s.name)}"></div><div class="field"><label>방 수</label><input class="input" value="${s.rooms}"></div><div class="field"><label>주말 1박</label><input class="input" value="${num(s.fee.we)}"></div><div class="field"><label>평일 1박</label><input class="input" value="${num(s.fee.wd)}"></div></div>
        <div class="divider"></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          <label class="switch"><input type="checkbox" checked><span class="track"></span><span>2박 우선 예약</span></label>
          <label class="switch"><input type="checkbox" checked><span class="track"></span><span>텐트 옆 주차</span></label>
          <label class="switch"><input type="checkbox" ${s.type === '카라반' ? '' : 'checked'}><span class="track"></span><span>반려동물 동반</span></label>
          <label class="switch"><input type="checkbox"><span class="track"></span><span>비공개</span></label>
        </div>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="save">저장</button>'
    });
  };
  T.actions['site-close-add'] = () => T.openDrawer({ kicker: '비공개 객실', title: '비공개 객실 등록', body: '<div class="form-grid"><div class="field"><label>사이트</label><select class="select">' + SITES.map((s) => '<option>' + s.name + '</option>').join('') + '</select></div><div class="field"><label>사유</label><input class="input" placeholder="운영 준비"></div><div class="field"><label>시작일</label><input class="input" type="date"></div><div class="field"><label>종료일</label><input class="input" type="date"></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });

  /* ============================================================
     ⑭ 사진 · 영상
     ============================================================ */
  T.register('camp/media', {
    summary: () => ({
      kicker: '운영 · 사진',
      title: '첫 사진이 대표사진입니다 — <em>앞으로</em> 한 번 누르면 순서가 바뀝니다',
      desc: '사진 순서만 바꿔도 예약 전환율이 달라집니다.',
      stats: [
        { label: '등록 사진', value: '12<small>장</small>' },
        { label: '대표사진', value: '1<small>장</small>', hot: true },
        { label: '영상', value: '2<small>개</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="photo-add">사진 추가</button><button class="btn btn-ghost btn-sm" data-act="video-add">영상 추가</button>'
    }),
    title: '사진 · 영상',
    sub: '첫 화면을 바꾸면 예약률이 달라져요.',
    actions: '<button class="btn btn-ghost" data-act="video-add">+ 영상</button><button class="btn btn-primary" data-act="photo-add">+ 사진</button>',
    tip: '첫 사진이 대표사진이에요. 위로 올리고 싶으면 [앞으로] 버튼을 누르세요.',
    body() {
      const photos = [
        ['캠핑장 전경', 'p1', '대표'], ['일몰 사이트', 'p2'], ['카라반 외부', 'p3'], ['카라반 내부', 'p4'],
        ['사이트A 구역', 'p5'], ['개수대', 'p6'], ['샤워장', 'p1'], ['바비큐장', 'p2'], ['놀이터', 'p3'], ['배치도', 'p4']
      ];
      return `<section class="card">
        <div class="card-head"><h2>업체 사진</h2><span class="spacer"></span><span class="tiny muted">총 ${photos.length}장 · 앱 목록 20장 / 상세 30장 노출</span>
          <div class="chips" style="margin-left:10px"><button class="chip active">업체</button><button class="chip">오토캠핑</button><button class="chip">카라반</button></div>
        </div>
        <div class="photo-grid">
          ${photos.map(([n, c, tag], i) => `<div class="ph ${c}"><span class="tag">${tag || (i + 1)}</span><span class="ph-actions"><button class="icon-btn" style="background:rgba(255,255,255,.9);width:26px;height:26px;font-size:.7rem" data-act="photo-front">↑</button><button class="icon-btn" style="background:rgba(255,255,255,.9);width:26px;height:26px;font-size:.7rem" data-act="photo-del">✕</button></span><span>${n}</span></div>`).join('')}
          <button class="ph" style="background:#F2F4F7;color:var(--muted);align-items:center;justify-content:center;flex-direction:column;gap:6px;border:1px dashed #D0D5DD" data-act="photo-add"><span style="position:relative;z-index:1;font-size:1.4rem">＋</span><span style="position:relative;z-index:1">사진 등록</span></button>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>영상</h2><span class="spacer"></span><span class="badge off">0개</span></div>
        ${emptyBox('등록된 영상이 없습니다. 홍보영상을 올리면 상세 화면 상단에 노출됩니다.')}
      </section>`;
    },
    mount() { }
  });
  T.actions['photo-add'] = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*';
    input.onchange = () => T.toast('사진을 등록했습니다. (데모)');
    input.click();
  };
  T.actions['photo-front'] = () => T.toast('대표사진으로 올렸습니다.');
  T.actions['photo-del'] = () => T.toast('사진을 삭제했습니다. (데모)');
  T.actions['video-add'] = () => T.openDrawer({ kicker: '영상', title: '영상 등록', body: '<div class="form-grid"><div class="field"><label>영상 구분</label><select class="select"><option>홍보영상</option><option>전경·시설안내</option><option>사이트안내</option><option>인터뷰</option></select></div><div class="field"><label>대상</label><select class="select"><option>전체 공용</option><option>사이트별</option></select></div><div class="field full"><label>영상 URL</label><input class="input" placeholder="https://youtu.be/..."></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });

  /* ============================================================
     ⑮ 요금
     ============================================================ */
  T.register('camp/price', {
    summary: () => ({
      kicker: '운영 · 요금',
      title: '요금은 <em>입력 즉시</em> 저장됩니다 — 저장 버튼을 찾아 누를 필요가 없어요',
      desc: '지금 예약된 건은 그대로이고, 새 예약부터 바뀐 요금이 적용됩니다.',
      stats: [
        { label: '판매 사이트', value: SITES.filter((s) => !s.hidden).length + '<small>종</small>' },
        { label: '옵션 상품', value: DB.options.length + '<small>개</small>' },
        { label: '수정 반영', value: '즉시', hot: true }
      ],
      actions: '<button class="btn btn-ghost btn-sm" data-act="save">전체 저장</button><span class="sum-note">칸을 고치면 자동 저장</span>'
    }),
    title: '요금',
    sub: '이용·인원·옵션·반려동물·할인까지 한 곳에서.',
    actions: '<button class="btn btn-primary" data-act="save">요금 저장</button>',
    tip: '요금을 바꾸면 저장하는 순간 고객 예약 화면에 반영됩니다. 지금 예약된 건은 그대로예요.',
    body() {
      const segName = T.state.priceSeg || '이용요금';
      const segHtml = '<div class="chips" style="margin-bottom:2px">' + ['이용요금', '인원·차량', '옵션', '반려동물', '임시요금', '할인·감면', '조기·연장'].map((s) => '<button class="chip ' + (segName === s ? 'active' : '') + '" data-act="set-seg" data-key="priceSeg" data-val="' + s + '">' + s + '</button>').join('') + '</div>';

      if (segName === '인원·차량') {
        return segHtml + `<div class="bento">${DB.personFees.map((p) => {
          const s = DB.siteOf(p.siteId);
          return `<section class="span-4 card"><div class="card-head"><h2 style="font-size:.92rem">${s.name}</h2><span class="spacer"></span>${badge(s.type, 'off')}</div>
            <div class="form-grid" style="gap:10px">
              <div class="field"><label>기준 인원</label><div class="stepper"><button data-step="-1">−</button><input value="${p.base}"><button data-step="1">+</button></div></div>
              <div class="field"><label>최대 인원</label><div class="stepper"><button data-step="-1">−</button><input value="${p.max}"><button data-step="1">+</button></div></div>
              <div class="field"><label>기준 차량</label><div class="stepper"><button data-step="-1">−</button><input value="${p.car}"><button data-step="1">+</button></div></div>
              <div class="field"><label>최대 차량</label><div class="stepper"><button data-step="-1">−</button><input value="${p.carMax}"><button data-step="1">+</button></div></div>
              <div class="field"><label>인원 초과</label><input class="input" value="${num(p.extraPerson)}"></div>
              <div class="field"><label>차량 초과</label><input class="input" value="${num(p.extraCar)}"></div>
            </div>
            <div class="divider"></div>
            <label class="switch"><input type="checkbox" checked><span class="track"></span><span>최대 인원 제한</span></label>
          </section>`;
        }).join('')}</div>`;
      }
      if (segName === '옵션') {
        return segHtml + `<section class="card"><div class="card-head"><h2>옵션 상품</h2><span class="spacer"></span><button class="btn btn-soft btn-sm" data-act="option-add">+ 옵션 등록</button></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>옵션명</th><th class="right">이용료</th><th class="right">성수기</th><th>적용</th><th class="right">수량</th><th>필수</th><th>판매</th></tr></thead><tbody>
          ${DB.options.map((o) => `<tr><td class="strong">${esc(o.name)}</td><td class="right">${wonS(o.fee)}</td><td class="right">${wonS(o.peak)}</td><td class="muted">${esc(o.sites)}</td><td class="right">${o.min}~${o.max}${o.unit}</td><td>${o.must ? badge('필수', 'warn') : badge('선택', 'off')}</td><td><label class="switch sm"><input type="checkbox" ${o.on ? 'checked' : ''} data-act="toggle-save"><span class="track"></span></label></td></tr>`).join('')}
          </tbody></table></div>
        </section>
        <div class="split-even">
          <section class="card"><div class="card-head"><h2>결제 방법</h2></div><div class="chips"><button class="chip active">모두 선불결제</button><button class="chip">모두 현장결제</button><button class="chip">땡큐유입만 현장결제</button></div><div class="hint-line" style="margin-top:12px">옵션 결제 시점을 한 번에 정할 수 있어요.</div></section>
          <section class="card"><div class="card-head"><h2>옵션 매출</h2></div><div class="stat-row"><div class="stat"><div class="sl">이번 달</div><div class="sv">₩1,284,000</div></div><div class="stat soft-o"><div class="sl">판매 건</div><div class="sv">142건</div></div></div></section>
        </div>`;
      }
      if (segName === '반려동물') {
        return segHtml + `<div class="bento">${DB.petFees.map((p) => {
          const s = DB.siteOf(p.siteId);
          return `<section class="span-4 card"><div class="card-head"><h2 style="font-size:.92rem">${s.name}</h2><span class="spacer"></span><span class="badge ${p.allow ? 'ok' : 'off'}">${p.allow ? '동반가능' : '불가'}</span></div>
            <div class="form-grid" style="gap:10px">
              <div class="field"><label>기본 마리</label><div class="stepper"><button data-step="-1">−</button><input value="${p.base}"><button data-step="1">+</button></div></div>
              <div class="field"><label>최대 마리</label><div class="stepper"><button data-step="-1">−</button><input value="${p.max}"><button data-step="1">+</button></div></div>
              <div class="field"><label>초과 비용</label><input class="input" value="${num(p.extra)}"></div>
              <div class="field"><label>성수기 초과</label><input class="input" value="${num(p.peakExtra)}"></div>
            </div>
            <label class="switch" style="margin-top:10px"><input type="checkbox" ${p.allow ? 'checked' : ''}><span class="track"></span><span>반려동물 동반 허용</span></label>
          </section>`;
        }).join('')}</div>`;
      }
      if (segName === '임시요금') {
        return segHtml + `<section class="card"><div class="card-head"><h2>임시 요금</h2><span class="spacer"></span><button class="btn btn-soft btn-sm" data-act="save">+ 임시요금 등록</button></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>사이트</th><th>기간</th><th class="right">주말 1박</th><th class="right">평일 1박</th><th>적용요일</th><th></th></tr></thead><tbody>
          ${DB.tempFees.map((t) => '<tr><td class="strong">' + DB.siteOf(t.siteId).name + '</td><td>' + dFull(t.from) + ' ~ ' + dFull(t.to) + '</td><td class="right">' + wonS(t.we) + '</td><td class="right">' + wonS(t.wd) + '</td><td class="muted">' + t.days + '</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="save">수정</button></td></tr>').join('')}
          </tbody></table></div></section>`;
      }
      if (segName === '할인·감면') {
        return segHtml + `<div class="split">
          <section class="card"><div class="card-head"><h2>할인 요금</h2><span class="spacer"></span><button class="btn btn-soft btn-sm" data-act="save">+ 할인 등록</button></div>
            <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>할인명</th><th>기간</th><th>할인</th><th>상태</th></tr></thead><tbody>
            ${DB.discounts.map((d) => '<tr><td class="strong">' + esc(d.name) + '</td><td class="tiny muted">' + d.from + '~' + d.to + '</td><td>' + d.detail + '</td><td>' + statusBadge(d.status) + '</td></tr>').join('')}
            </tbody></table></div>
          </section>
          <section class="card"><div class="card-head"><h2>감면 할인</h2><span class="spacer"></span><span class="badge ok">22건</span><button class="btn btn-soft btn-sm" data-act="save" style="margin-left:6px">+ 등록</button></div>
            <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>명칭</th><th class="right">할인율</th><th>주말</th><th>노출</th></tr></thead><tbody>
            ${DB.specials.map((s) => '<tr><td class="strong">' + esc(s.name) + '</td><td class="right">' + s.rate + '%</td><td>' + (s.weekend ? 'O' : '-') + '</td><td>' + (s.show ? badge('노출', 'ok') : badge('미노출', 'off')) + '</td></tr>').join('')}
            </tbody></table></div>
          </section>
        </div>`;
      }
      if (segName === '조기·연장') {
        return segHtml + `<section class="card"><div class="card-head"><h2>조기입실 · 퇴실연장</h2><span class="spacer"></span><button class="btn btn-primary btn-sm" data-act="save">저장</button></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>사이트</th><th>조기입실</th><th class="right">요금</th><th>퇴실연장</th><th class="right">요금</th></tr></thead><tbody>
          ${DB.earlyLate.map((e) => `<tr><td class="strong">${DB.siteOf(e.siteId).name}</td><td><label class="switch sm"><input type="checkbox" ${e.earlyOn ? 'checked' : ''}><span class="track"></span><span>${e.earlyHour}시간</span></label></td><td class="right">${wonS(e.earlyFee)}</td><td><label class="switch sm"><input type="checkbox" ${e.lateOn ? 'checked' : ''}><span class="track"></span><span>${e.lateHour}시간</span></label></td><td class="right">${wonS(e.lateFee)}</td></tr>`).join('')}
          </tbody></table></div>
          <div class="divider"></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <label class="switch"><input type="checkbox" checked><span class="track"></span><span>조기입실 푸시알림 (입실 전일 18시, 이전 예약 없을 때)</span></label>
            <label class="switch"><input type="checkbox" checked><span class="track"></span><span>퇴실연장 푸시알림 (퇴실 당일 9시)</span></label>
          </div>
        </section>`;
      }
      // 이용요금
      return segHtml + `<section class="card"><div class="card-head"><h2>이용 요금</h2><span class="spacer"></span><span class="badge warn">수정 즉시 반영</span></div>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>사이트</th><th class="right">주말 1박</th><th class="right">주말 연박</th><th class="right">평일 1박</th><th class="right">평일 연박</th><th>연박 할인</th></tr></thead><tbody>
        ${SITES.map((s) => `<tr><td class="strong">${s.name}<div class="tiny muted">${s.type} · ${s.rooms}방</div></td>
          <td class="right"><input class="input price-cell" data-price="${s.id}" data-k="we" style="height:34px;text-align:right;max-width:110px;margin-left:auto" value="${num(s.fee.we)}"></td>
          <td class="right"><input class="input price-cell" data-price="${s.id}" data-k="we2" style="height:34px;text-align:right;max-width:110px;margin-left:auto" value="${num(s.fee.we2)}"></td>
          <td class="right"><input class="input price-cell" data-price="${s.id}" data-k="wd" style="height:34px;text-align:right;max-width:110px;margin-left:auto" value="${num(s.fee.wd)}"></td>
          <td class="right"><input class="input price-cell" data-price="${s.id}" data-k="wd2" style="height:34px;text-align:right;max-width:110px;margin-left:auto" value="${num(s.fee.wd2)}"></td>
          <td><label class="switch sm"><input type="checkbox" checked><span class="track"></span></label></td></tr>`).join('')}
        </tbody></table></div>
        <div class="hint-line" style="margin-top:12px">연박 요금은 2박 이상일 때 1박당 요금입니다. 성수기·임시요금이 있으면 그 요금이 우선합니다. <b style="margin-left:4px">칸을 고치면 자동 저장됩니다.</b></div>
      </section>`;
    },
    mount() { }
  });
  /* 요금 셀 즉시 저장 (저장 버튼 없이 1탭) */
  document.addEventListener('change', (e) => {
    const el = e.target.closest && e.target.closest('[data-price]');
    if (!el) return;
    const s = DB.siteOf(el.getAttribute('data-price'));
    const v = parseInt(String(el.value).replace(/[^0-9]/g, ''), 10) || 0;
    s.fee[el.getAttribute('data-k')] = v;
    el.value = num(v);
    T.toast(s.name + ' 요금을 ' + wonS(v) + '(으)로 저장했습니다.');
  });
  T.actions['option-add'] = () => T.openDrawer({ kicker: '옵션', title: '옵션 등록', body: '<div class="form-grid"><div class="field"><label>옵션명</label><input class="input" placeholder="예: 바비큐 그릴 대여"></div><div class="field"><label>이용료</label><input class="input" placeholder="15000"></div><div class="field"><label>최소 수량</label><input class="input" value="1"></div><div class="field"><label>최대 수량</label><input class="input" value="2"></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });

  /* ============================================================
     ⑯ 예약 · 휴장 · 권한
     ============================================================ */
  T.register('camp/config', {
    summary: () => ({
      kicker: '운영 · 설정',
      title: `예약 규칙 · 휴일 ${DB.holidays.length}일 · 권한 ${DB.staff.length}명을 <em>한 화면</em>에서`,
      desc: '흩어져 있던 5개 설정 화면을 모았습니다. 자주 바꾸는 건 예약 규칙과 휴일뿐이에요.',
      stats: [
        { label: '휴일', value: DB.holidays.length + '<small>일</small>' },
        { label: '매니저', value: DB.staff.length + '<small>명</small>' },
        { label: '예약 오픈', value: '매월 10<small>일</small>', hot: true }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="save">전체 저장</button><button class="btn btn-ghost btn-sm" data-go="#/guide">설정 가이드</button>'
    }),
    title: '예약 · 휴장 · 권한',
    sub: '설정이 흩어져 있던 5개 화면을 한 곳에 모았어요.',
    actions: '<button class="btn btn-ghost" data-go="#/guide">설정 가이드</button><button class="btn btn-primary" data-act="save">전체 저장</button>',
    tip: '자주 바꾸는 건 예약 규칙과 휴일뿐이에요. 나머지는 기본값 그대로 쓰셔도 됩니다.',
    body() {
      const R = DB.resRules;
      return `<div class="bento">
        <section class="span-7 card">
          <div class="card-head"><h2>예약 규칙</h2><span class="spacer"></span><span class="badge info">${R.period} · ${R.months}개월</span></div>
          <div class="form-grid">
            <div class="field"><label>예약 가능 기간</label><select class="select"><option>3박 4일</option><option>1박 2일</option><option>2박 3일</option><option>6박 7일</option></select></div>
            <div class="field"><label>예약 단위</label><select class="select"><option>월 단위</option><option>주 단위</option></select></div>
            <div class="field"><label>오픈일</label><input class="input" value="매월 ${R.openDay}일 ${R.openHour}시"></div>
            <div class="field"><label>당일 예약</label><select class="select"><option>전화만</option><option>온라인 가능</option></select></div>
            <div class="field"><label>입실당일 취소</label><select class="select"><option>불가</option><option>가능</option></select></div>
            <div class="field"><label>1박 예약</label><select class="select"><option>가능</option><option>불가</option></select></div>
          </div>
          <div class="divider"></div>
          <div style="display:flex;flex-direction:column;gap:10px">
            <label class="switch"><input type="checkbox" checked><span class="track"></span><span>2박 우선 예약</span></label>
            <label class="switch"><input type="checkbox" checked><span class="track"></span><span>선오픈 일정 사용</span></label>
            <label class="switch"><input type="checkbox"><span class="track"></span><span>1박 가능 요일 제한</span></label>
          </div>
        </section>

        <section class="span-5 card">
          <div class="card-head"><h2>입·퇴실 시간</h2></div>
          <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>사이트</th><th>입실</th><th>퇴실</th></tr></thead><tbody>
            ${SITES.map((s) => '<tr><td class="strong">' + s.name + '</td><td>' + R.checkin[s.id] + '</td><td>' + R.checkout[s.id] + '</td></tr>').join('')}
          </tbody></table></div>
          <div class="divider"></div>
          <div class="kv"><dt>매너타임</dt><dd>${R.manner}</dd><dt>성수기</dt><dd>${R.peak.map((p) => p.name).join(' · ')}</dd></div>
        </section>

        <section class="span-7 card">
          <div class="card-head"><h2>환불 기준</h2><span class="spacer"></span><span class="badge off">표준 환불기준</span></div>
          <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>취소 시점</th><th class="right">비수기</th><th class="right">성수기</th></tr></thead><tbody>
            ${R.refund.map((x) => '<tr><td>' + x.when + '</td><td class="right strong">' + x.base + '%</td><td class="right">' + x.peak + '%</td></tr>').join('')}
          </tbody></table></div>
          <div class="hint-line" style="margin-top:10px">특정 날짜만 다른 기준을 쓰려면 [임시 환불기준]을 추가하세요.</div>
        </section>

        <section class="span-5 card">
          <div class="card-head"><h2>휴장 · 휴일</h2><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="holiday-add">+ 휴일</button></div>
          <div class="list">
            ${DB.closures.map((c) => T.listRow({ title: esc(DB.siteOf(c.siteId).name) + ' 휴장', sub: dFull(c.from) + ' ~ ' + dFull(c.to) + ' · ' + esc(c.memo) })).join('')}
            ${DB.holidays.slice(0, 4).map((h) => T.listRow({ title: dFull(h.date), sub: h.name, meta: badge('휴일', 'info') })).join('')}
          </div>
        </section>

        <section class="span-6 card">
          <div class="card-head"><h2>매니저 · 권한</h2><span class="spacer"></span><button class="btn btn-ghost btn-sm" data-act="staff-add">+ 매니저</button></div>
          <div class="list">
            ${DB.staff.map((m) => T.listRow({ title: esc(m.name) + ' · ' + m.role, sub: m.phone + ' · 등록 ' + dFull(m.reg), meta: badge(m.role === 'OWNER' ? '전체 권한' : '예약·캠퍼', m.role === 'OWNER' ? 'vip' : 'off') })).join('')}
          </div>
          <div class="divider"></div>
          <div class="tiny muted" style="margin-bottom:6px">권한 항목</div>
          <div class="chips">${['예약', '정산', '캠퍼', '캠핑장', '운영', '마케팅', '문자', '설정'].map((p) => '<button class="chip active">' + p + '</button>').join('')}</div>
        </section>

        <section class="span-6 card">
          <div class="card-head"><h2>메뉴 · 환경 설정</h2><span class="spacer"></span><span class="badge ok">${DB.config.planName}</span></div>
          <div class="kv"><dt>이용 요금제</dt><dd>${DB.config.plan} (수수료)</dd><dt>결제 방법</dt><dd>${DB.config.payMethods.join(' · ')}</dd><dt>문자 단가</dt><dd>${DB.config.smsPrice}원 / 장문 ${DB.config.smsLongPrice}원</dd></div>
          <div class="divider"></div>
          <div style="display:flex;flex-direction:column;gap:8px;max-height:180px;overflow:auto;padding-right:4px">
            ${DB.config.options.map((o, i) => '<label class="switch sm"><input type="checkbox" ' + (o.on ? 'checked' : '') + '><span class="track"></span><span>' + o.k + '</span></label>').join('')}
          </div>
        </section>

        <section class="span-12 card">
          <div class="card-head"><h2>숨은 메뉴 (SNB)</h2><span class="spacer"></span><button class="btn btn-soft btn-sm" data-act="menu-edit">사이드바 메뉴 편집</button></div>
          <div class="chips">${DB.snb.map((s) => '<button class="chip" data-act="snb-open" data-name="' + esc(s.name) + '">' + esc(s.name) + '</button>').join('')}</div>
          <div class="hint-line" style="margin-top:10px">왼쪽 사이드바와 휴대폰 메뉴의 순서·이름·노출 여부를 여기서 바꿀 수 있습니다.</div>
        </section>
      </div>`;
    },
    mount() { }
  });
  T.actions['holiday-add'] = () => T.openDrawer({ kicker: '휴일', title: '휴일 등록', body: '<div class="form-grid"><div class="field"><label>날짜</label><input class="input" type="date"></div><div class="field"><label>휴일명</label><input class="input" placeholder="예: 성탄절"></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });
  T.actions['staff-add'] = () => T.openDrawer({ kicker: '매니저', title: '매니저 등록', body: '<div class="form-grid"><div class="field"><label>이름</label><input class="input"></div><div class="field"><label>휴대폰</label><input class="input"></div><div class="field full"><label>권한</label><div class="chips">' + ['예약', '정산', '캠퍼'].map((p) => '<button class="chip active">' + p + '</button>').join('') + '</div></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });
  T.actions['snb-open'] = (d) => T.toast('"' + d.name + '" 화면으로 이동합니다. (데모)');
  T.actions['menu-edit'] = () => { T.closeDrawer(); T.openMenuEditor(); };

  /* ============================================================
     ⑰ 외부 채널
     ============================================================ */
  T.register('camp/channel', {
    summary: () => ({
      kicker: '운영 · 채널',
      title: `연동 <em>${DB.channels.filter((c) => c.status === '연동중').length}/4</em> — 연결하면 그 채널 예약이 이 달력에 자동으로 들어옵니다`,
      desc: '수수료 7% · 연동 후 24시간 안에 첫 예약이 들어오는 경우가 많아요.',
      stats: [
        { label: '연동 중', value: DB.channels.filter((c) => c.status === '연동중').length + '<small>/4</small>', hot: true },
        { label: '노출 사이트', value: '5<small>곳</small>' },
        { label: '수수료', value: '7<small>%</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="channel-sync-all">전체 동기화</button>'
    }),
    title: '외부 채널',
    sub: '네이버·이지웰·여기어때·베네피아 예약을 한 번에 연결.',
    actions: '<button class="btn btn-primary" data-act="channel-sync-all">전체 동기화</button>',
    tip: '채널을 연결하면 그 채널 예약이 이 달력에 자동으로 들어옵니다.',
    body() {
      return `<div class="kpi-grid">
        ${kpi({ label: '연동 채널', value: 1, suffix: '/ 4' })}
        ${kpi({ label: '연동 사이트', value: 5, suffix: '곳' })}
        ${kpi({ label: '이번 달 채널 예약', value: 34, suffix: '건' })}
        ${kpi({ label: '채널 매출', value: 4820000, suffix: '원' })}
      </div>
      <div class="photo-grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">
        ${DB.channels.map((c) => `<div class="card"><div class="card-head"><div style="width:34px;height:34px;border-radius:10px;background:var(--line-2);display:grid;place-items:center;font-weight:800;color:var(--muted)">${c.name.slice(0, 1)}</div><div><h2 style="font-size:.9rem">${esc(c.name)}</h2><div class="tiny muted">${esc(c.desc)}</div></div></div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:10px">${statusBadge(c.status)}<span class="tiny muted">${c.sites ? c.sites + '개 사이트 연동' : '연동 전'}</span></div>
          <div class="divider"></div>
          <div style="display:flex;gap:8px">${c.status === '연동중' ? '<button class="btn btn-ghost btn-sm btn-block" data-act="channel-sync" data-id="' + c.id + '">스케줄 업데이트</button>' : '<button class="btn btn-primary btn-sm btn-block" data-act="channel-connect" data-id="' + c.id + '">연동 신청</button>'}</div>
        </div>`).join('')}
      </div>
      <section class="card"><div class="card-head"><h2>사이트 연동 정보</h2><span class="spacer"></span><span class="badge off">BizItemId</span></div>
        <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>사이트</th><th>구분</th><th class="right">방</th><th>상태</th><th>예약정보 조회</th><th class="right">관리</th></tr></thead><tbody>
          ${SITES.map((s) => '<tr><td class="strong">' + s.name + '</td><td>' + s.type + '</td><td class="right">' + s.rooms + '</td><td>' + (s.id === 'NB' ? badge('비공개', 'off') : badge('판매중', 'ok')) + '</td><td class="muted">12.10 09:00</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="channel-sync">동기화</button></td></tr>').join('')}
        </tbody></table></div>
      </section>`;
    },
    mount() { }
  });
  T.actions['channel-connect'] = (d) => {
    const c = DB.channels.find((x) => x.id === d.id);
    T.openDrawer({
      kicker: '채널 연동', title: c.name + ' 연동 신청',
      body: '<div class="hint-line info">연동하면 채널 수수료 7%가 적용되고, 예약은 이 달력에 자동 반영됩니다.</div><div class="form-grid" style="margin-top:12px"><div class="field"><label>연동 사이트</label><select class="select">' + SITES.map((s) => '<option>' + s.name + '</option>').join('') + '</select></div><div class="field"><label>판매 요금</label><select class="select"><option>PMS 요금과 동일</option><option>별도 설정</option></select></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">신청하기</button>',
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
  };
  T.actions['channel-sync'] = () => {
    T.toast('스케줄을 업데이트하는 중…');
    setTimeout(() => T.toast('업데이트 완료 (데모)'), 900);
  };
  T.actions['channel-sync-all'] = () => {
    T.toast('4개 채널 동기화를 시작했습니다…');
    setTimeout(() => T.toast('전체 채널 동기화 완료 (데모)'), 1100);
  };

  /* ============================================================
     ⑱ 캠퍼
     ============================================================ */
  T.register('crm/camper', {
    summary: () => ({
      kicker: '고객 · 캠퍼',
      title: `캠퍼 <em>${num(DB.counts.campers)}명</em> — VIP·블랙을 알아보고 다시 오게 만드세요`,
      desc: '분류를 바꾸면 예약 화면에서 바로 구분됩니다.',
      stats: [
        { label: '전체 캠퍼', value: num(DB.counts.campers) + '<small>명</small>' },
        { label: 'VIP·블랙', value: DB.CAMPERS.filter((c) => c.grp !== '일반').length + '<small>명</small>', hot: true },
        { label: '이번 달 신규', value: '42<small>명</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="camper-add">캠퍼 등록</button><button class="btn btn-ghost btn-sm" data-act="camper-group">고객분류</button>'
    }),
    title: '캠퍼',
    sub: '다시 오는 고객을 알아보고 VIP로 키워요.',
    actions: '<button class="btn btn-ghost" data-act="camper-group">고객분류</button><button class="btn btn-primary" data-act="camper-add">+ 캠퍼 등록</button>',
    tip: 'VIP·블랙으로 나눠 두면 예약 화면에서 바로 구분됩니다.',
    body() {
      const segName = T.state.camperSeg || '전체';
      if (segName === '삭제') {
        return `<div class="chips" style="margin-bottom:2px">${['전체', 'VIP', '블랙', '삭제'].map((s) => '<button class="chip ' + (s === segName ? 'active' : '') + '" data-act="set-seg" data-key="camperSeg" data-val="' + s + '">' + s + '</button>').join('')}</div>
          <section class="card">${emptyBox('삭제된 캠퍼가 없습니다.')}</section>`;
      }
      const list = DB.CAMPERS.filter((c) => segName === '전체' || c.grp === segName);
      return `<div class="kpi-grid">
        ${kpi({ label: '전체 캠퍼', value: DB.counts.campers, suffix: '명' })}
        ${kpi({ label: 'VIP', value: 842, suffix: '명' })}
        ${kpi({ label: '블랙', value: 219, suffix: '명' })}
        ${kpi({ label: '이번 달 신규', value: 128, suffix: '명', delta: '지난달 +9%' })}
      </div>
      <section class="card">
        <div class="toolbar" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
          ${['전체', 'VIP', '블랙', '삭제'].map((s) => '<button class="chip ' + (s === segName ? 'active' : '') + '" data-act="set-seg" data-key="camperSeg" data-val="' + s + '">' + s + '</button>').join('')}
          <span style="flex:1"></span>
          <input class="input" style="max-width:220px;height:38px" placeholder="이름·닉네임·휴대폰" data-search>
        </div>
        <div class="mobile-only">
          ${list.map((c) => `<div class="m-card"><div class="m-row"><span class="m-name">${esc(c.name)}</span><span class="m-sub">${esc(c.nick)}</span><span style="margin-left:auto">${c.grp === 'VIP' ? badge('VIP', 'vip') : c.grp === '블랙' ? badge('블랙', 'black') : badge('일반', 'off')}</span></div>
            <div class="m-row"><span class="m-sub">${c.phone} · ${c.cnt}건</span><span class="m-amount">${wonS(c.sum)}</span></div>
            <div class="m-actions"><button class="btn btn-ghost btn-sm" data-act="open-camper" data-name="${esc(c.name)}">상세 보기</button></div></div>`).join('')}
        </div>
        <div class="table-wrap desktop-only"><table class="tbl"><thead><tr><th>캠퍼</th><th>분류</th><th>휴대폰</th><th class="right">예약</th><th class="right">누적 금액</th><th>등록일</th><th></th></tr></thead><tbody>
          ${list.map((c) => `<tr data-row="${esc(c.name + c.nick + c.phone)}"><td><div class="strong">${esc(c.name)}</div><div class="tiny muted">${esc(c.nick)}</div></td><td>${c.grp === 'VIP' ? badge('VIP', 'vip') : c.grp === '블랙' ? badge('블랙', 'black') : badge('일반', 'off')}</td><td class="num">${c.phone}</td><td class="right">${c.cnt}건</td><td class="right strong">${wonS(c.sum)}</td><td class="muted">${dFull(c.reg)}</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="open-camper" data-name="${esc(c.name)}">상세</button></td></tr>`).join('')}
        </tbody></table></div>
        <div class="tiny muted" style="margin-top:10px">총 <b data-count-rows>${list.length}</b>명 표시 · 전체 17,121명 중 최근 12명</div>
      </section>`;
    },
    mount(view) { T.wireSearch(view); }
  });
  T.actions['camper-group'] = () => T.openDrawer({
    kicker: '고객분류', title: 'VIP · 블랙 고객 분류',
    body: `<div class="form-grid"><div class="field"><label>VIP 명칭</label><input class="input" value="VIP"></div><div class="field"><label>블랙 명칭</label><input class="input" value="블랙"></div></div>
      <div class="divider"></div>
      <label class="switch"><input type="checkbox"><span class="track"></span><span>블랙 고객은 예약 제한</span></label>
      <div class="hint-line" style="margin-top:12px">분류 기준: 누적 15건 이상 VIP, 취소율 50% 이상 블랙 (자동)</div>`,
    foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="save">저장</button>'
  });
  T.actions['camper-add'] = () => T.openDrawer({ kicker: '캠퍼', title: '캠퍼 등록', body: '<div class="form-grid"><div class="field"><label>이름</label><input class="input"></div><div class="field"><label>닉네임</label><input class="input"></div><div class="field"><label>휴대폰</label><input class="input"></div><div class="field"><label>분류</label><select class="select"><option>일반</option><option>VIP</option><option>블랙</option></select></div></div><button class="btn btn-primary btn-block btn-lg" style="margin-top:14px" data-act="save">등록</button>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' });
  T.openCamper = (name) => {
    const c = DB.CAMPERS.find((x) => x.name === name) || DB.CAMPERS[0];
    T.openDrawer({
      kicker: '캠퍼 상세', title: c.name + ' · ' + c.nick,
      body: `<div class="stat-row"><div class="stat"><div class="sl">예약</div><div class="sv">${c.cnt}건</div></div><div class="stat soft-o"><div class="sl">누적</div><div class="sv">${wonS(c.sum)}</div></div></div>
        <dl class="kv"><dt>분류</dt><dd>${c.grp}</dd><dt>휴대폰</dt><dd>${c.phone}</dd><dt>등록일</dt><dd>${dFull(c.reg)}</dd><dt>최근 방문</dt><dd>2026.11.28</dd></dl>
        <div class="divider"></div><div class="tiny" style="font-weight:800;color:var(--muted);margin-bottom:8px">최근 예약</div>
        ${DB.reservations.slice(0, 3).map((r) => T.listRow({ title: r.siteName + ' · ' + r.nights + '박', sub: dFull(r.checkin) + ' · ' + r.no, meta: statusBadge(r.status) })).join('')}`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="open-sms">문자 보내기</button>'
    });
  };
  T.actions['open-camper'] = (d) => T.openCamper(d.name);

  /* ============================================================
     ⑲ 소식 · 후기
     ============================================================ */
  T.register('crm/story', {
    summary: () => ({
      kicker: '고객 · 소식·후기',
      title: `미답변 후기 <em>${num(DB.counts.unanswered)}건</em> — 답변 문구를 고르고 [바로 등록]이면 끝납니다`,
      desc: '페이지를 옮기지 않고 목록에서 바로 답변할 수 있어요.',
      stats: [
        { label: '전체 후기', value: num(DB.counts.reviews) + '<small>건</small>' },
        { label: '미답변', value: num(DB.counts.unanswered) + '<small>건</small>', hot: true },
        { label: '평균 별점', value: '4.7<small>점</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="notice-add">소식 등록</button><span class="sum-note">후기 카드에서 바로 답변</span>'
    }),
    title: '소식 · 후기',
    sub: '후기 답변이 재방문을 만듭니다.',
    actions: '<button class="btn btn-primary" data-act="notice-add">+ 소식 등록</button>',
    tip: '미답변 후기 194건은 보통 3일 안에 답하면 재방문율이 올라가요.',
    body() {
      const segName = T.state.storySeg || '후기';
      if (segName === '소식') {
        return `<div class="chips">${['후기', '소식', '이벤트'].map((s) => '<button class="chip ' + (s === segName ? 'active' : '') + '" data-act="set-seg" data-key="storySeg" data-val="' + s + '">' + s + '</button>').join('')}</div>
          <section class="card">
            <div class="table-wrap"><table class="tbl"><thead><tr><th>제목</th><th>작성일</th><th class="right">조회</th><th>노출</th><th></th></tr></thead><tbody>
              ${DB.notices.map((n) => '<tr><td class="strong">' + esc(n.title) + '</td><td class="muted">' + dFull(n.date) + '</td><td class="right">' + num(n.views) + '</td><td>' + (n.on ? badge('노출', 'ok') : badge('미노출', 'off')) + '</td><td class="right"><button class="btn btn-ghost btn-sm" data-act="save">수정</button></td></tr>').join('')}
            </tbody></table></div>
          </section>`;
      }
      if (segName === '이벤트') {
        return `<div class="chips">${['후기', '소식', '이벤트'].map((s) => '<button class="chip ' + (s === segName ? 'active' : '') + '" data-act="set-seg" data-key="storySeg" data-val="' + s + '">' + s + '</button>').join('')}</div>
          <div class="photo-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">
          ${DB.events.map((e) => '<div class="card"><div class="card-head"><h2 style="font-size:.92rem">' + esc(e.title) + '</h2></div><div class="tiny muted">' + e.from + ' ~ ' + e.to + '</div><div style="display:flex;align-items:center;gap:8px;margin-top:10px">' + statusBadge(e.status) + '<span class="tiny muted">신청 ' + e.join + '팀</span></div><button class="btn btn-ghost btn-sm btn-block" style="margin-top:12px" data-act="save">수정</button></div>').join('')}
          </div>`;
      }
      return `<div class="chips">${['후기', '소식', '이벤트'].map((s) => '<button class="chip ' + (s === segName ? 'active' : '') + '" data-act="set-seg" data-key="storySeg" data-val="' + s + '">' + s + '</button>').join('')}</div>
        <section class="card">
          <div class="toolbar" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px">
            <button class="chip active">미답변 우선</button><button class="chip">전체</button><button class="chip">답변완료</button>
            <span style="flex:1"></span><input class="input" style="max-width:200px;height:38px" placeholder="후기 검색" data-search>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${DB.reviews.map((v) => `<div style="border:1px solid var(--line);border-radius:16px;padding:14px" data-row="${esc(v.name + v.text)}">
              <div style="display:flex;align-items:center;gap:10px">
                <div style="font-weight:800">${esc(v.name)}</div>
                <span class="tiny muted">${esc(v.site)} · ${dShort(v.date)}</span>
                <span style="color:#F79009;font-size:.8rem">${'★'.repeat(v.rating)}</span>
                <span style="margin-left:auto">${v.answered ? badge('답변완료', 'ok') : badge('미답변', 'wait')}</span>
              </div>
              <p style="margin-top:8px;font-size:.86rem;color:var(--ink-2);font-weight:500">${esc(v.text)}</p>
              ${v.answered
                ? (v.reply ? '<div class="reply-box">' + esc(v.reply) + '</div>' : '')
                : (function () {
                  const pick = (T.state.replyPick || {})[v.id] || T.REPLY_OPTS[0].t;
                  return '<div class="reply-chips">' + T.REPLY_OPTS.map((o) => '<button class="reply-chip ' + (pick === o.t ? 'on' : '') + '" data-act="reply-pick" data-id="' + v.id + '" data-text="' + esc(o.t) + '">' + o.k + '</button>').join('') + '</div>' +
                    '<div class="reply-box" data-reply-preview="' + v.id + '">답변 미리보기 · <b>' + esc(pick) + '</b></div>' +
                    '<div class="reply-foot"><button class="btn btn-primary btn-sm" data-act="reply-quick" data-id="' + v.id + '">바로 등록</button><span class="hint">페이지 이동 없이 답변</span></div>';
                })()}
              <div style="display:flex;gap:8px">
                <button class="btn btn-ghost btn-sm" data-act="open-review" data-id="${v.id}">${v.answered ? '답변 보기' : '직접 쓰기'}</button>
                <button class="btn btn-ghost btn-sm" data-act="save">노출</button>
              </div>
            </div>`).join('')}
          </div>
        </section>`;
    },
    mount(view) { T.wireSearch(view); }
  });
  T.actions['open-review'] = (d) => {
    const v = DB.reviews.find((x) => x.id === d.id);
    T.openDrawer({
      kicker: '후기 답변', title: v.name + '님의 후기',
      body: `<div style="display:flex;align-items:center;gap:8px"><span style="color:#F79009">${'★'.repeat(v.rating)}</span><span class="tiny muted">${esc(v.site)} · ${dShort(v.date)}</span></div>
        <p style="margin-top:10px;font-size:.9rem;line-height:1.7;font-weight:500">${esc(v.text)}</p>
        <div class="divider"></div>
        <div class="field"><label>답변</label><textarea class="input" id="replyText" rows="5" placeholder="진심을 담은 답변을 남겨 주세요">${esc(v.reply || '')}</textarea></div>
        <div class="chips">${['감사합니다', '다음에 더 잘할게요', '불편을 드려 죄송합니다'].map((q) => '<button class="chip" data-quick="' + q + '">' + q + '</button>').join('')}</div>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="reply-save" data-id="' + v.id + '">답변 등록</button>'
    });
    $$('#drawerBody .chip[data-quick]').forEach((b) => b.addEventListener('click', () => {
      const t = $('#replyText');
      t.value = b.getAttribute('data-quick') + ' ' + (t.value || '');
      t.focus();
    }));
  };
  T.actions['reply-save'] = (d) => {
    const v = DB.reviews.find((x) => x.id === d.id);
    const text = ($('#replyText') || {}).value || '';
    if (v) { v.answered = true; v.reply = text; }
    T.closeDrawer(); T.toast('답변을 등록했습니다.'); T.render();
  };
  T.actions['notice-open'] = (d) => {
    const n = DB.notices.find((x) => x.id === d.id) || DB.notices[0];
    T.openDrawer({
      kicker: '캠지기 공지 · ' + n.tag, title: n.title,
      body: `<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">${n.urgent ? badge('중요', 'danger') : badge(n.tag, 'off')}<span class="tiny muted">${dFull(n.date)} · 조회 ${num(n.views)}</span></div>
        <div class="hint-line info" style="margin-top:4px">${esc(n.summary)}</div>
        <div class="divider"></div>
        <div class="notice-doc">${n.body.map((p, i) => '<p' + (i === 0 ? ' class="lead"' : '') + '>' + esc(p) + '</p>').join('')}</div>
        ${n.urgent ? '<div class="hint-line warn">12월 31일까지 제출하지 않으면 2027년 예약 오픈이 제한될 수 있습니다.</div>' : ''}`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-go="#/crm/story">소식 관리</button>'
    });
  };
  T.actions['notice-add'] = () => T.openDrawer({ kicker: '소식', title: '업체소식 등록', body: '<div class="field"><label>제목</label><input class="input"></div><div class="field" style="margin-top:10px"><label>내용</label><textarea class="input" rows="6"></textarea></div><label class="check" style="margin-top:10px"><input type="checkbox" checked> 바로 노출</label>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="save">등록</button>' });

  /* ============================================================
     ⑳ 쿠폰 · 광고 · 기획전
     ============================================================ */
  T.register('crm/promo', {
    summary: () => ({
      kicker: '고객 · 빈 방 채우기',
      title: `진행 중 쿠폰 <em>${DB.coupons.filter((c) => c.status === '진행중').length}건</em> — 목표를 고르면 맞는 쿠폰을 바로 발행합니다`,
      desc: '마감임박 쿠폰은 이번 주 빈 방을 채우는 데 가장 효과가 큽니다.',
      stats: [
        { label: '진행 쿠폰', value: DB.coupons.filter((c) => c.status === '진행중').length + '<small>건</small>', hot: true },
        { label: '모집 기획전', value: DB.colls.length + '<small>건</small>' },
        { label: '노출 테마', value: DB.themes.filter((t) => t.on).length + '<small>개</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="coupon-add">쿠폰 발행</button>'
    }),
    title: '쿠폰 · 광고 · 기획전',
    sub: '빈 방을 채우는 가장 빠른 방법.',
    actions: '<button class="btn btn-primary" data-act="coupon-add">+ 쿠폰 발행</button>',
    tip: '마감임박 쿠폰은 이번 주 빈 방을 채우는 데 가장 효과가 커요.',
    body() {
      return `<div class="bento">
        <section class="span-12 card">
          <div class="card-head"><h2>무엇을 하고 싶으세요?</h2><span class="spacer"></span><span class="tiny muted">목표를 고르면 맞는 쿠폰을 추천해 드려요</span></div>
          <div class="photo-grid" style="grid-template-columns:repeat(5,1fr)">
            ${['예약 오픈 초기', '공실률 줄이기', '재방문 늘리기', '좋은 후기 받기', '인지도 올리기'].map((g, i) => '<button class="card pad-sm" data-act="goal" data-g="' + g + '" style="text-align:left;border:' + (i === 1 ? '1.5px solid var(--orange)' : '1px solid var(--line)') + '"><div style="font-size:1.1rem">' + ['🚀', '🪑', '🔁', '⭐', '📣'][i] + '</div><div style="font-weight:800;font-size:.84rem;margin-top:8px">' + g + '</div><div class="tiny muted" style="margin-top:3px">' + ['예상 +12%', '예상 +18%', '예상 +9%', '예상 +7%', '예상 +5%'][i] + '</div></button>').join('')}
          </div>
        </section>

        <section class="span-7 card">
          <div class="card-head"><h2>발행 중인 쿠폰</h2><span class="spacer"></span><span class="badge ok">${DB.coupons.filter((c) => c.status === '진행중').length}건</span></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>쿠폰</th><th>유형</th><th class="right">발행</th><th class="right">사용</th><th>상태</th></tr></thead><tbody>
            ${DB.coupons.map((c) => '<tr><td class="strong">' + esc(c.name) + '</td><td class="muted">' + c.type + '</td><td class="right">' + c.issued + '</td><td class="right">' + c.used + '</td><td>' + statusBadge(c.status) + '</td></tr>').join('')}
          </tbody></table></div>
        </section>

        <section class="span-5 card">
          <div class="card-head"><h2>추천 쿠폰</h2><span class="spacer"></span><span class="badge orange">공실률 감소</span></div>
          <div class="list">
            ${[['마감임박 15% 할인', '7일 내 입실 건 · 예상 +18%'], ['주중 2박 1만원', '일~목 · 예상 +11%'], ['첫 예약 1만원', '신규 고객 · 예상 +12%']].map(([n, s]) => T.listRow({ title: n, sub: s, actions: '<button class="btn btn-soft btn-sm" data-act="coupon-add">발행</button>' })).join('')}
          </div>
        </section>

        <section class="span-6 card">
          <div class="card-head"><h2>광고 상품</h2><span class="spacer"></span><span class="badge off">진행 0건</span></div>
          ${[['홈 화면 광고', '클릭당 100원', '메인 첫 화면 상단 노출'], ['업체목록 광고', '클릭당 50원', '지역 목록 상위 노출']].map(([n, p, d]) => `<div class="list-row"><div class="lr-main"><div class="lr-title">${n} <span class="tiny muted">${p}</span></div><div class="lr-sub">${d}</div></div><div class="lr-actions"><button class="btn btn-ghost btn-sm" data-act="save">미리보기</button><button class="btn btn-soft btn-sm" data-act="ad-apply">신청</button></div></div>`).join('')}
        </section>

        <section class="span-6 card">
          <div class="card-head"><h2>기획전 · 추천테마</h2><span class="spacer"></span><button class="link-btn" data-act="event-camping">이벤트캠핑</button></div>
          <div class="dot-list">
            ${DB.colls.map((c) => '<div class="dot-row"><span class="d"></span>' + esc(c.name) + '<span class="n">' + c.joined + '곳 참여</span></div>').join('')}
          </div>
          <div class="divider"></div>
          <div class="chips">${DB.themes.map((t) => '<button class="chip ' + (t.on ? 'active' : '') + '" data-act="theme-toggle" data-id="' + t.id + '">' + t.name + '</button>').join('')}</div>
        </section>
      </div>`;
    },
    mount() { }
  });
  T.actions['goal'] = (d) => T.toast('"' + d.g + '" 목표에 맞는 쿠폰을 추천합니다.');
  T.actions['coupon-add'] = () => T.openDrawer({
    kicker: '쿠폰', title: '쿠폰 발행',
    body: `<div class="form-grid"><div class="field full"><label>템플릿</label><select class="select">${DB.couponTemplates.map((t) => '<option>' + t + '</option>').join('')}</select></div>
      <div class="field"><label>쿠폰명</label><input class="input" placeholder="마감임박 15% 할인"></div><div class="field"><label>할인</label><input class="input" placeholder="15% 또는 10,000원"></div>
      <div class="field"><label>발행 수량</label><input class="input" placeholder="50"></div><div class="field"><label>사용 기간</label><input class="input" type="date"></div></div>
      <div class="hint-line" style="margin-top:12px">쿠폰은 발행 즉시 고객 앱에 노출됩니다.</div>`,
    foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="coupon-save">발행</button>'
  });
  T.actions['coupon-save'] = () => { T.closeDrawer(); T.toast('쿠폰을 발행했습니다.'); };
  T.actions['ad-apply'] = () => T.toast('광고 신청서를 열었습니다. (데모)');
  T.actions['theme-toggle'] = (d) => {
    const t = DB.themes.find((x) => x.id === d.id);
    if (t) t.on = !t.on;
    T.toast((t.on ? '노출' : '미노출') + '로 바꿨습니다.');
    T.render();
  };
  T.actions['event-camping'] = () => T.openDrawer({
    kicker: '이벤트캠핑', title: '이벤트캠핑 패키지',
    body: `<div class="hint-line info">패키지를 넣으면 예약률이 평균 45% → 93%로 올라갑니다.</div>
      <div class="list" style="margin-top:10px">${['크리스마스 불멍 패키지', '겨울 별자리 관측', '새해 일출 인증'].map((n) => T.listRow({ title: n, sub: '12월 · 1월 진행', meta: badge('신청가능', 'ok') })).join('')}</div>
      <div class="kv" style="margin-top:12px"><dt>진행 비용</dt><dd>150만원 (VAT 별도)</dd><dt>신청</dt><dd>일정 선택 후 담당자 확인</dd></div>`,
    foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="save">일정 선택</button>'
  });
  T.actions['join-coll'] = () => T.toast('기획전 참여를 신청했습니다.');

  /* ============================================================
     ㉑ 문자
     ============================================================ */
  T.register('crm/sms', {
    summary: () => ({
      kicker: '고객 · 문자',
      title: '템플릿은 <em>[바로 발송]</em> 한 번이면 나갑니다 — 받는 사람을 다시 고르지 않아도 됩니다',
      desc: '예약 관련 자동 문자는 무료, 고객 안내 문자는 건당 25원입니다.',
      stats: [
        { label: '이번 달 발송', value: '234<small>건</small>' },
        { label: '유료 사용', value: wonS(DB.smsLog.reduce((a, l) => a + l.cost, 0)), hot: true },
        { label: '자동 문자', value: DB.smsTemplates.filter((s) => s.auto).length + '<small>개 무료</small>' }
      ],
      actions: '<button class="btn btn-primary btn-sm" data-act="open-sms">문자 보내기</button>'
    }),
    title: '문자',
    sub: '예약·안내 문자를模板으로 빠르게.',
    actions: '<button class="btn btn-primary" data-act="open-sms">+ 문자 보내기</button>',
    tip: '고객 안내 문자는 건당 25원, 장문은 50원이에요. 예약 관련 자동 문자는 무료입니다.',
    body() {
      const segName = T.state.smsSeg || '발송내역';
      const segHtml = '<div class="chips" style="margin-bottom:2px">' + ['발송내역', '예약내역', '저장문자', '발송설정', '발신번호'].map((s) => '<button class="chip ' + (segName === s ? 'active' : '') + '" data-act="set-seg" data-key="smsSeg" data-val="' + s + '">' + s + '</button>').join('') + '</div>';

      if (segName === '발송설정') {
        return segHtml + `<section class="card">
          <div class="card-head"><h2>자동 발송 설정</h2><span class="spacer"></span><span class="badge ok">예약 문자 무료</span></div>
          <div class="table-wrap"><table class="tbl"><thead><tr><th>문자</th><th>발송 시점</th><th class="right">단가</th><th>사용</th><th></th></tr></thead><tbody>
            ${DB.smsTemplates.map((s) => `<tr><td class="strong">${esc(s.name)}<div class="tiny muted">${s.group}</div></td><td class="muted">${esc(s.when || '자동')}</td><td class="right">${s.free ? '무료' : wonS(s.price)}</td><td><label class="switch sm"><input type="checkbox" ${s.on ? 'checked' : ''} data-act="toggle-save"><span class="track"></span></label></td><td class="right"><div class="row-actions"><button class="btn btn-ghost btn-sm" data-act="sms-preview" data-id="${s.id}">문자예시</button><button class="btn btn-soft btn-sm" data-act="sms-quick" data-id="${s.id}">바로 발송</button></div></td></tr>`).join('')}
          </tbody></table></div>
          <div class="hint-line" style="margin-top:12px">문자 발신번호는 031-8078-8022로 통합 발송됩니다.</div>
        </section>`;
      }
      if (segName === '발신번호') {
        return segHtml + `<div class="split">
          <section class="card"><div class="card-head"><h2>등록된 발신번호</h2><span class="spacer"></span>${badge('승인완료', 'ok')}</div>
            <div style="font-size:1.5rem;font-weight:800">031-8078-8022</div>
            <div class="tiny muted" style="margin-top:4px">업체 전화번호 · 2024.12.12 등록</div>
            <button class="btn btn-ghost" style="margin-top:14px" data-act="save">변경</button>
            <div class="divider"></div>
            <div class="hint-line warn">발신번호는 본인인증(서류) 후 사용할 수 있어요.</div>
          </section>
          <section class="card"><div class="card-head"><h2>인증 방법</h2></div>
            <div class="kv"><dt>캠지기 본인</dt><dd>휴대폰 인증 + 사업자등록증</dd><dt>업체 연락처</dt><dd>사업자등록증 + 통신사 가입증명서</dd><dt>위탁운영</dt><dd>+ 위임관계 입증자료</dd></div>
            <button class="btn btn-ghost btn-sm" style="margin-top:12px" data-act="save">서류 업로드</button>
          </section>
        </div>`;
      }
      if (segName === '저장문자') {
        return segHtml + `<section class="card"><div class="card-head"><h2>저장문자</h2><span class="spacer"></span><button class="btn btn-soft btn-sm" data-act="save">+ 저장</button></div>${emptyBox('저장된 문자가 없습니다. 자주 쓰는 안내문을 저장해 두세요.')}</section>`;
      }
      if (segName === '예약내역') {
        return segHtml + `<section class="card"><div class="card-head"><h2>예약 문자</h2><span class="spacer"></span><span class="badge off">0건</span></div>${emptyBox('예약된 문자가 없습니다.')}</section>`;
      }
      const cost = DB.smsLog.reduce((a, l) => a + l.cost, 0);
      return segHtml + `<div class="kpi-grid">
        ${kpi({ label: '이번 달 발송', value: 234, suffix: '건' })}
        ${kpi({ label: '무료 발송', value: 650, suffix: '원' })}
        ${kpi({ label: '유료 발송', value: cost, suffix: '원' })}
        ${kpi({ label: '잔여 Q머니', value: DB.qmoney.balance, suffix: '원', delta: DB.qmoney.balance < 0 ? '충전 필요' : '', deltaType: 'down' })}
      </div>
      <section class="card">
        <div class="table-wrap"><table class="tbl"><thead><tr><th>발송일시</th><th>내용</th><th>수신자</th><th>수신번호</th><th class="right">비용</th><th>결과</th></tr></thead><tbody>
          ${DB.smsLog.map((l) => '<tr><td class="muted">' + l.at + '</td><td style="max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(l.text) + '</td><td>' + esc(l.to) + '</td><td class="num">' + l.phone + '</td><td class="right">' + wonS(l.cost) + '</td><td>' + badge('성공', 'ok') + '</td></tr>').join('')}
        </tbody></table></div>
      </section>`;
    },
    mount() { }
  });
  T.actions['sms-quick'] = (d) => {
    const s = DB.smsTemplates.find((x) => x.id === d.id);
    if (!s) return;
    const n = DB.today.arrive.length || 1;
    const cost = s.free ? 0 : s.price * n;
    DB.smsLog.unshift({ id: 'L' + Date.now(), at: DB.TODAY + ' 15:00', text: s.text.slice(0, 60), to: '오늘 입실 ' + n + '팀', phone: '-', kind: s.bytes > 90 ? '장문' : 'SMS', result: '1000', cost });
    DB.qmoney.balance -= cost;
    T.toast('"' + s.name + '" 문자를 오늘 입실 ' + n + '팀에게 보냈습니다.' + (cost ? ' (' + wonS(cost) + ' 차감)' : ' (무료)'));
  };
  T.actions['sms-preview'] = (d) => {
    const s = DB.smsTemplates.find((x) => x.id === d.id);
    T.openDrawer({ kicker: '문자 예시', title: s.name, body: '<div style="background:#F2F4F7;border-radius:16px;padding:14px;font-size:.85rem;line-height:1.7;white-space:pre-wrap">' + esc(s.text) + '</div><div class="tiny muted" style="margin-top:10px">' + s.bytes + ' Byte · ' + (s.free ? '무료' : wonS(s.price)) + '</div>', foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="save">수정</button>' });
  };
  T.actions['open-sms'] = () => {
    T.openDrawer({
      kicker: '문자 보내기', title: '받는 사람과 내용을 확인하세요',
      body: `<div class="field"><label>받는 사람</label><div class="chips" id="smsTo"><button class="chip active" data-n="18">오늘 입실 18팀</button><button class="chip" data-n="7">입금대기 7팀</button><button class="chip" data-n="1">직접 입력</button></div></div>
        <div class="field" style="margin-top:12px"><label>템플릿</label><select class="select" id="smsTpl">${DB.smsTemplates.map((s) => '<option data-text="' + esc(s.text).replace(/"/g, '&quot;') + '">' + s.name + '</option>').join('')}</select></div>
        <div class="field" style="margin-top:12px"><label>내용 <span class="tiny muted" id="smsByte">0 Byte</span></label><textarea class="input" id="smsText" rows="6">자라섬캠핑장 입실 안내\n사이트A/B 14:00 / 카라반 15:00\n매너타임 21:00부터입니다.</textarea></div>
        <label class="check" style="margin-top:12px"><input type="checkbox" id="smsNow" checked> 지금 바로 발송</label>
        <div class="hint-line" style="margin-top:10px">광고성 문자가 아닌 안내 문자로 발송됩니다.</div>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-act="sms-send">발송</button>'
    });
    const ta = $('#smsText');
    const byteEl = $('#smsByte');
    const upd = () => {
      const bytes = new TextEncoder().encode(ta.value).length;
      byteEl.textContent = bytes + ' Byte';
      byteEl.style.color = bytes > 90 ? '#B42318' : '';
    };
    ta.addEventListener('input', upd); upd();
    $$('#smsTo .chip').forEach((c) => c.addEventListener('click', () => { $$('#smsTo .chip').forEach((x) => x.classList.remove('active')); c.classList.add('active'); }));
    $('#smsTpl').addEventListener('change', (e) => { ta.value = e.target.selectedOptions[0].getAttribute('data-text').replace(/\\n/g, '\n'); upd(); });
  };
  T.actions['sms-send'] = () => {
    const text = $('#smsText').value;
    const n = parseInt(($('#smsTo .chip.active') || {}).dataset ? $('#smsTo .chip.active').dataset.n : '1', 10);
    DB.smsLog.unshift({ id: 'L' + Date.now(), at: DB.TODAY + ' 15:00', text: text.slice(0, 60), to: n + '명', phone: '-', kind: 'SMS', result: '1000', cost: 25 * n });
    T.closeDrawer(); T.toast(n + '명에게 문자를 발송했습니다.');
    T.render();
  };
  T.actions['toggle-save'] = (d, el) => {
    T.toast(el.checked ? '사용으로 설정했습니다.' : '사용 안 함으로 설정했습니다.');
  };

  /* ============================================================
     ㉒ 가이드
     ============================================================ */
  T.register('guide', {
    title: '쉬운 사용 가이드',
    sub: '5분이면 오늘 할 일을 끝낼 수 있어요.',
    actions: '<button class="btn btn-ghost" data-act="guide-print">인쇄</button><button class="btn btn-primary" data-act="guide-start">가이드 켜기</button>',
    tip: '이 페이지는 언제든 [가이드] 메뉴에서 다시 볼 수 있어요.',
    body() {
      return `<div class="guide-hero">
        <span class="badge" style="background:rgba(255,255,255,.14);color:#fff">처음 쓰는 캠지기용</span>
        <h2 style="margin-top:10px">매일 이 5가지만 하면 됩니다</h2>
        <p>입실 확인 → 입금 확인 → 방막 → 후기 답변 → 문자. 어려운 말은 아래에서 풀어 드려요.</p>
      </div>

      <div class="steps">
        ${[['1', '오늘 입실 보기', '홈의 [오늘 입실] 카드를 누르세요.'], ['2', '입금 확인', '[입금 한번에 확인]을 누르면 끝.'], ['3', '방 막기', '달력에서 날짜를 누르고 [방막].'], ['4', '후기 답변', '후기에서 [답변 달기] → 저장.'], ['5', '문자 보내기', '문자 → [+ 문자 보내기].']].map(([n, t, d]) => `<div class="step"><div class="s-num">${n}</div><b>${t}</b><span>${d}</span></div>`).join('')}
      </div>

      <div class="split">
        <section class="card">
          <div class="card-head"><h2>어려운 말 풀이</h2><span class="spacer"></span><span class="badge off">12개</span></div>
          <div class="term-grid">
            ${[['방막', '예약을 안 받겠다고 막아 두는 것'], ['Q머니', '문자·광고에 쓰는 충전금'], ['감면', '지역주민·국가유공자 등 요금 깎아주기'], ['정산', '수수료를 뺀 돈을 통장으로 받는 것'], ['사전체크인', '손님이 미리 입력하고 QR만 찍고 입실'], ['장박', '30일 이상 길게 묵는 예약'], ['적립금', '손님에게 쌓아 주는 포인트'], ['채널', '네이버·여기어때 같은 외부 예약처'], ['상위노출', '검색에서 우리 캠핑장이 위에 보이는 것'], ['매너타임', '밤 9시부터 조용히 하는 시간'], ['오버부킹', '같은 방에 두 번 예약이 들어간 상태'], ['입금마감', '예약금을 내야 하는 마지막 시간']].map(([t, d]) => `<div class="term"><b>${t}</b><span>${d}</span></div>`).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-head"><h2>상황별 따라하기</h2></div>
          <details class="acc" open><summary>오늘 입실 확인하기<svg class="chev" viewBox="0 0 16 16" width="14"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="acc-body"><ol><li>홈에서 <b>오늘 입실</b> 카드를 누릅니다.</li><li>손님 이름과 사이트를 확인합니다.</li><li>입실 처리하려면 <b>입실</b> 버튼을 누릅니다.</li></ol></div></details>
          <details class="acc"><summary>방 막기 (예약 안 받기)<svg class="chev" viewBox="0 0 16 16" width="14"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="acc-body"><ol><li><b>예약 → 예약 달력</b>으로 갑니다.</li><li>막을 날짜를 누릅니다.</li><li>사이트 옆 <b>방막</b> 버튼을 누르면 즉시 막힙니다.</li><li>여러 날은 <b>+ 방막 등록</b>에서 기간으로 지정합니다.</li></ol></div></details>
          <details class="acc"><summary>후기 답글 달기<svg class="chev" viewBox="0 0 16 16" width="14"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="acc-body"><ol><li><b>고객 → 소식·후기</b>로 갑니다.</li><li>미답변 후기에서 <b>답변 달기</b>를 누릅니다.</li><li>문장을 고르거나 직접 쓰고 <b>답변 등록</b>을 누릅니다.</li></ol></div></details>
          <details class="acc"><summary>요금 바꾸기<svg class="chev" viewBox="0 0 16 16" width="14"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="acc-body"><ol><li><b>운영 → 요금 → 이용요금</b>으로 갑니다.</li><li>금액 칸을 고칩니다.</li><li><b>요금 저장</b>을 누릅니다. 즉시 고객 화면에 반영됩니다.</li></ol></div></details>
          <details class="acc"><summary>문자 보내기<svg class="chev" viewBox="0 0 16 16" width="14"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="acc-body"><ol><li><b>고객 → 문자</b>로 갑니다.</li><li><b>+ 문자 보내기</b>를 누릅니다.</li><li>받는 사람과 내용을 확인하고 <b>발송</b>을 누릅니다.</li></ol></div></details>
          <details class="acc"><summary>글자가 작아서 안 보여요<svg class="chev" viewBox="0 0 16 16" width="14"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></summary><div class="acc-body"><ol><li>오른쪽 위 <b>가 크게 보기</b>를 누릅니다.</li><li>전체 화면 글자가 커집니다. 다시 누르면 돌아옵니다.</li></ol></div></details>
        </section>
      </div>

      <section class="card">
        <div class="card-head"><h2>화면별 도움말</h2><span class="spacer"></span><span class="tiny muted">화면 위 ? 버튼과 같은 내용</span></div>
        <div class="table-wrap"><table class="tbl tbl-compact"><thead><tr><th>화면</th><th>한 줄 설명</th></tr></thead><tbody>
          ${[['오늘', '오늘 처리할 일을 모아 둔 화면'], ['예약 달력', '사이트별 예약과 방막을 보는 달력'], ['입금·환불·취소', '돈이 오가는 예약만 모은 목록'], ['방막 관리', '예약을 막은 날짜 목록'], ['추가신청·장박', '현장 옵션과 장박 예약'], ['입실 관리', '사전체크인·QR 입실'], ['정산 달력', '매주 수요일 정산 일정'], ['정산 자료', '수수료·쿠폰 정산 표'], ['매출 분석', '일별·월별 매출 그래프'], ['시설 상품', '자전거·수영장 현장 결제'], ['Q머니', '충전금 잔액과 내역'], ['기본·판매자', '캠핑장 정보와 정산 계좌'], ['사이트·시설', '객실·부대시설 관리'], ['사진·영상', '사진 순서와 영상'], ['요금', '이용·인원·옵션·할인 요금'], ['예약·휴장·권한', '설정을 한 곳에'], ['외부 채널', '네이버·여기어때 연동'], ['캠퍼', '고객 목록과 VIP 분류'], ['소식·후기', '공지와 후기 답변'], ['쿠폰·광고·기획전', '빈 방 채우기'], ['문자', '문자 발송과 설정']].map(([a, b]) => '<tr><td class="strong">' + a + '</td><td class="muted">' + b + '</td></tr>').join('')}
        </tbody></table></div>
      </section>`;
    },
    mount() { }
  });
  T.actions['guide-start'] = () => {
    T.state.guide = true;
    document.documentElement.setAttribute('data-guide', 'on');
    $('#guideBtn').setAttribute('aria-pressed', 'true');
    try { localStorage.setItem('tq_guide', '1'); } catch (e) { }
    T.toast('쉬운 가이드를 켰습니다. 화면 위 한 줄 안내를 확인하세요.');
    T.go('#/home');
  };
  T.actions['guide-print'] = () => window.print();

  /* ============================================================
     shared actions
     ============================================================ */
  T.actions['drawer-close'] = () => T.closeDrawer();
  T.actions['save'] = () => { T.toast('저장했습니다.'); };
  T.actions['noop'] = () => { };
  T.actions['score-help'] = () => T.openDrawer({
    kicker: '상위 노출', title: '점수 올리는 방법',
    body: `<div style="font-size:2rem;font-weight:800">${DB.kpi.score}점 <span class="tiny muted">/ 1000</span></div>
      <div class="progress" style="margin:10px 0"><i style="width:41%"></i></div>
      <div class="dot-list">
        <div class="dot-row"><span class="d"></span>사진 10장 이상<span class="n">+40</span></div>
        <div class="dot-row"><span class="d"></span>후기 답변률 90%<span class="n">+60</span></div>
        <div class="dot-row"><span class="d"></span>옵션 상품 3개 이상<span class="n">+30</span></div>
        <div class="dot-row"><span class="d"></span>최근 30일 예약 전환<span class="n">+80</span></div>
      </div>
      <div class="hint-line" style="margin-top:12px">점수는 매일 11시에 새로 계산됩니다.</div>`,
    foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-primary" data-go="#/camp/media">사진 보강</button>'
  });
  T.actions['today-task'] = (d) => {
    const map = {
      arrive: { t: '오늘 입실', rows: DB.today.arrive },
      leave: { t: '오늘 퇴실', rows: DB.today.leave },
      pending: { t: '입금 대기', rows: DB.today.pending },
      refund: { t: '환불 대기', rows: DB.today.refund },
      review: { t: '미답변 후기', rows: [] }
    };
    const m = map[d.k];
    if (d.k === 'review') { T.go('#/crm/story'); return; }
    T.openDrawer({
      kicker: '오늘 할 일', title: m.t + ' ' + m.rows.length + '건',
      body: '<div class="list">' + m.rows.map((r) => T.listRow({
        title: esc(r.name) + ' · ' + esc(r.siteName),
        sub: dShort(r.checkin) + ' ~ ' + dShort(r.checkout) + ' · ' + wonS(r.amount),
        meta: statusBadge(r.status),
        actions: r.status === '입금대기' ? '<button class="btn btn-soft btn-sm" data-act="pay-confirm" data-id="' + r.id + '">입금확인</button>' : '<button class="btn btn-ghost btn-sm" data-act="open-res" data-id="' + r.id + '">상세</button>'
      })).join('') + '</div>',
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' + (d.k === 'pending' ? '<button class="btn btn-primary" data-act="bulk-pay-all">전체 입금확인</button>' : '')
    });
  };
  T.actions['open-res'] = (d) => T.openReservation(d.id);
  T.openReservation = (id) => {
    const r = DB.reservations.find((x) => x.id === id) || DB.reservations[0];
    T.openDrawer({
      kicker: '예약 상세 · ' + r.channel, title: r.name + ' · ' + r.siteName,
      body: `<div style="display:flex;align-items:center;gap:8px">${statusBadge(r.status)}<span class="tiny muted">${r.no}</span></div>
        <div class="stat-row" style="margin-top:12px"><div class="stat"><div class="sl">결제 금액</div><div class="sv">${wonS(r.amount)}</div></div><div class="stat soft-o"><div class="sl">숙박</div><div class="sv">${r.nights}박</div></div></div>
        <dl class="kv"><dt>연락처</dt><dd>${r.phone}</dd><dt>사이트</dt><dd>${esc(r.siteName)} ${esc(r.room)}</dd><dt>기간</dt><dd>${dFull(r.checkin)} ~ ${dFull(r.checkout)}</dd><dt>인원</dt><dd>성인 기준 ${r.people}인 · 차량 ${r.car}대</dd><dt>결제수단</dt><dd>${esc(r.method)}</dd><dt>신청일</dt><dd>${dFull(r.reqAt)}</dd><dt>메모</dt><dd>${esc(r.memo || '-')}</dd></dl>
        <div class="divider"></div>
        <div class="tiny" style="font-weight:800;color:var(--muted);margin-bottom:8px">할인 · 요금 내역</div>
        <div class="kv"><dt>기본 요금</dt><dd>${wonS(r.amount)}</dd><dt>쿠폰</dt><dd>0원</dd><dt>적립금</dt><dd>0원</dd><dt>결제</dt><dd>${wonS(r.paid)}</dd></div>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>' +
        (r.status === '입금대기' ? '<button class="btn btn-soft" data-act="pay-confirm" data-id="' + r.id + '">입금확인</button>' : '') +
        '<button class="btn btn-primary" data-act="open-sms">문자</button>'
    });
  };
  T.actions['pay-confirm'] = (d) => {
    const r = DB.reservations.find((x) => x.id === d.id);
    if (r) { r.status = '예약완료'; r.paid = r.amount; }
    T.toast((r ? r.name + '님 ' : '') + '입금확인 완료. 고객에게 예약완료 문자가 발송됩니다.');
    if ($('#drawer').classList.contains('open')) T.closeDrawer();
    T.render();
  };
  T.actions['bulk-pay-all'] = () => {
    const list = DB.today.pending.slice();
    list.forEach((r) => { r.status = '예약완료'; r.paid = r.amount; });
    T.closeDrawer(); T.toast(list.length + '건 입금확인 완료'); T.render();
  };
  T.actions['refund-confirm'] = (d) => {
    const r = DB.reservations.find((x) => x.id === d.id);
    if (r) r.status = '환불완료';
    T.toast('환불 완료 처리했습니다.'); T.render();
  };
  T.actions['restore'] = (d) => {
    const r = DB.reservations.find((x) => x.id === d.id);
    if (r) r.status = '예약완료';
    T.toast('예약을 복원했습니다.'); T.render();
  };
  T.actions['bulk-pay'] = () => {
    const ids = T.state.checked || [];
    if (!ids.length) { T.toast('먼저 왼쪽 체크박스로 예약을 선택하세요.', 'warn'); return; }
    ids.forEach((id) => { const r = DB.reservations.find((x) => x.id === id); if (r) { r.status = '예약완료'; r.paid = r.amount; } });
    T.state.checked = []; T.toast(ids.length + '건 입금확인 완료'); T.render();
  };
  document.addEventListener('change', (e) => {
    if (e.target.matches('[data-act="row-check"]')) {
      T.state.checked = T.state.checked || [];
      const id = e.target.getAttribute('data-id');
      if (e.target.checked) T.state.checked.push(id);
      else T.state.checked = T.state.checked.filter((x) => x !== id);
    }
    if (e.target.matches('[data-act="check-all"]')) {
      const rows = $$('[data-act="row-check"]');
      T.state.checked = [];
      rows.forEach((r) => { r.checked = e.target.checked; if (e.target.checked) T.state.checked.push(r.getAttribute('data-id')); });
    }
  });
  T.actions['csv-pay'] = () => {
    const rows = payRowsForCSV();
    T.downloadCSV('예약내역.csv', ['예약번호', '예약자', '사이트', '입실', '퇴실', '금액', '상태'], rows.map((r) => [r.no, r.name, r.siteName, r.checkin, r.checkout, r.amount, r.status]));
  };
  function payRowsForCSV() {
    const seg = T.state.paySeg || '입금';
    if (seg === '입금') return DB.reservations.filter((r) => r.status === '입금대기');
    if (seg === '예약') return DB.reservations.filter((r) => ['예약완료', '입실', '퇴실'].includes(r.status));
    if (seg === '환불') return DB.reservations.filter((r) => ['환불대기', '환불완료'].includes(r.status));
    return DB.reservations.filter((r) => r.status === '취소');
  }

  /* ---------------- 업체 전환 / 내 정보 ---------------- */
  T.openCampSwitch = () => {
    const camps = [
      ['자라섬캠핑장', 1, true], ['연인산다목적캠핑장', 9], ['중랑 캠핑숲', 14], ['용문산야영장&글램핑', 15],
      ['수산아카데미', 47], ['지지밸리 유명산장', 66], ['포천 유식물원 캠핑장', 71], ['캠핑포유', 73],
      ['별나무 캠핑장', 1815], ['늘푸른쉼터', 76], ['숲속의쉼터 캠핑장', 81]
    ];
    T.openDrawer({
      kicker: '업체 전환', title: '관리 업체 선택',
      body: `<input class="input" placeholder="업체명 검색" data-search>
        <div class="tiny muted" style="margin:10px 0">총 3,689개 숙소</div>
        <div class="list" id="campList">${camps.map(([n, seq, cur]) => `<div class="list-row" data-row="${esc(n)}"><div class="lr-main"><div class="lr-title">${esc(n)}</div><div class="lr-sub">일련번호 ${seq}</div></div>${cur ? '<button class="btn btn-ghost btn-sm" disabled>현재</button>' : '<button class="btn btn-soft btn-sm" data-act="camp-pick" data-name="' + esc(n) + '">선택</button>'}</div>`).join('')}</div>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button>'
    });
    T.wireSearch($('#drawerBody'));
  };
  T.actions['camp-pick'] = (d) => {
    DB.CAMP.name = d.name;
    $('.camp-switch .camp-name').textContent = d.name;
    T.closeDrawer(); T.toast('"' + d.name + '"로 전환했습니다. (데모)'); T.render();
  };
  T.openUserMenu = () => {
    T.openDrawer({
      kicker: '내 정보', title: '김은혜 · OWNER',
      body: `<dl class="kv"><dt>휴대폰</dt><dd>010-3788-4936</dd><dt>권한</dt><dd>전체 권한</dd><dt>등록일</dt><dd>2024.12.12</dd><dt>소속</dt><dd>자라섬캠핑장</dd></dl>
        <div class="divider"></div>
        <div class="list">
          <div class="list-row"><div class="lr-main"><div class="lr-title">휴대폰 번호 수정</div><div class="lr-sub">본인인증 후 변경</div></div><button class="btn btn-ghost btn-sm" data-act="save">변경</button></div>
          <div class="list-row"><div class="lr-main"><div class="lr-title">권한 관리</div><div class="lr-sub">매니저 권한 설정</div></div><button class="btn btn-ghost btn-sm" data-go="#/camp/config">열기</button></div>
          <div class="list-row"><div class="lr-main"><div class="lr-title">사이드바 메뉴 편집</div><div class="lr-sub">순서 변경 · 이름 수정 · 숨기기 · 삭제</div></div><button class="btn btn-ghost btn-sm" data-act="menu-edit">열기</button></div>
          <div class="list-row"><div class="lr-main"><div class="lr-title">예약 화면 보기</div><div class="lr-sub">고객이 보는 화면</div></div><button class="btn btn-ghost btn-sm" data-act="preview">보기</button></div>
          <div class="list-row"><div class="lr-main"><div class="lr-title">원격지원</div><div class="lr-sub">939.co.kr/Habbcom</div></div><button class="btn btn-ghost btn-sm" data-act="remote">연결</button></div>
        </div>`,
      foot: '<button class="btn btn-ghost" data-act="drawer-close">닫기</button><button class="btn btn-danger" data-act="logout">로그아웃</button>'
    });
  };
  T.actions['preview'] = () => T.toast('고객 예약 화면을 새 창으로 엽니다. (데모)');
  T.actions['remote'] = () => T.toast('원격지원 연결을 준비합니다. (데모)');
  T.actions['logout'] = () => { T.closeDrawer(); T.toast('데모에서는 로그아웃되지 않습니다.', 'warn'); };
})();
