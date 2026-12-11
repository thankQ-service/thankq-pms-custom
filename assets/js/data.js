/* ============================================================
   땡큐캠핑 파트너센터 2026 — demo data
   모든 값은 예시입니다. 실제 운영 DB와 연결되지 않습니다.
   2026-12-10 (목) 기준 화면
   ============================================================ */
(function () {
  const TODAY = '2026-12-10';

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rnd = mulberry32(20261210);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
  const pad = (n) => String(n).padStart(2, '0');
  const addDays = (iso, n) => {
    const d = new Date(iso + 'T00:00:00');
    d.setDate(d.getDate() + n);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  };
  const won = (n) => n.toLocaleString('ko-KR');

  const NAMES = ['김민준', '이서연', '박도윤', '최서준', '정하은', '강지우', '조은우', '윤서연', '장하준', '임다은',
    '한지호', '오채원', '서준혁', '신예린', '권민서', '황도현', '안소율', '송지아', '전우진', '홍세아',
    '문가온', '양지훈', '손예지', '배시우', '백아린', '허준서', '유하람', '남도연', '심규호', '노은채',
    '하준영', '곽미소', '성지안', '차예준', '주하윤', '우서영', '구민재', '민서진', '표지환', '탁은서'];
  const CHANNELS = ['땡큐캠핑', '땡큐캠핑', '땡큐캠핑', '네이버', '여기어때', '전화예약', '현장예약'];
  const MEMOS = ['', '', '', '늦게 도착 예정', '반려견 동반', '전기 사용 문의', '조용한 자리 요청', '차량 2대'];

  const SITES = [
    { id: 'A', name: '사이트A', type: '오토캠핑', rooms: 68, fee: { we: 45000, wd: 35000, we2: 68000, wd2: 52000 }, color: '#FF6B00' },
    { id: 'B', name: '사이트B', type: '오토캠핑', rooms: 25, fee: { we: 45000, wd: 35000, we2: 68000, wd2: 52000 }, color: '#2E90FA' },
    { id: 'CB', name: '카라반B', type: '카라반', rooms: 21, fee: { we: 140000, wd: 70000, we2: 240000, wd2: 120000 }, color: '#7A5AF8' },
    { id: 'CC', name: '카라반C', type: '카라반', rooms: 20, fee: { we: 160000, wd: 80000, we2: 280000, wd2: 140000 }, color: '#12B76A' },
    { id: 'NB', name: '무장애카라반', type: '카라반', rooms: 1, fee: { we: 160000, wd: 80000, we2: 280000, wd2: 140000 }, color: '#98A2B3', hidden: true }
  ];
  const siteOf = (id) => SITES.find((s) => s.id === id) || SITES[0];

  /* ---------- 예약 ---------- */
  const reservations = [];
  let seq = 8840;
  function mk(o) {
    const site = siteOf(o.siteId);
    const nights = o.nights || 1;
    const fee = site.fee;
    const weekend = [0, 6].includes(new Date(o.checkin + 'T00:00:00').getDay());
    const base = (weekend ? fee.we : fee.wd) * nights;
    const amount = o.amount != null ? o.amount : base;
    seq += int(1, 3);
    return Object.assign({
      id: 'R' + seq,
      no: '2026-' + seq,
      name: pick(NAMES),
      phone: '010-' + int(2000, 9999) + '-' + int(1000, 9999),
      siteId: o.siteId,
      siteName: site.name,
      room: int(1, site.rooms) + '번',
      checkin: o.checkin,
      checkout: o.checkout || addDays(o.checkin, nights),
      nights: nights,
      people: int(1, 4),
      car: rnd() > 0.4 ? int(1, 2) : 0,
      amount: amount,
      paid: o.paid != null ? o.paid : amount,
      method: o.method || pick(['업체계좌', '신용카드', '무통장입금', '전자결제']),
      channel: o.channel || pick(CHANNELS),
      status: o.status || '예약완료',
      memo: o.memo != null ? o.memo : pick(MEMOS),
      reqAt: o.reqAt || addDays(o.checkin, -int(2, 12)),
      long: !!o.long
    }, o.extra || {});
  }

  // 오늘 입실 18팀
  for (let i = 0; i < 18; i++) {
    const sid = i < 9 ? 'A' : i < 12 ? 'B' : i < 15 ? 'CB' : i < 17 ? 'CC' : 'NB';
    reservations.push(mk({ siteId: sid, checkin: TODAY, nights: int(1, 2), status: i < 15 ? '예약완료' : '입실', people: int(1, 4) }));
  }
  // 오늘 퇴실 12팀
  for (let i = 0; i < 12; i++) {
    const sid = i < 6 ? 'A' : i < 8 ? 'B' : i < 10 ? 'CB' : 'CC';
    reservations.push(mk({ siteId: sid, checkin: addDays(TODAY, -1), nights: 1, status: i < 4 ? '퇴실' : '예약완료' }));
  }
  // 입금대기 7팀 (오늘 이후 입실)
  for (let i = 0; i < 7; i++) {
    const sid = pick(['A', 'A', 'B', 'CB', 'CC']);
    reservations.push(mk({ siteId: sid, checkin: addDays(TODAY, int(1, 6)), nights: int(1, 3), status: '입금대기', paid: 0, reqAt: addDays(TODAY, -int(0, 2)) }));
  }
  // 환불대기 3 / 환불완료 2
  for (let i = 0; i < 3; i++) reservations.push(mk({ siteId: pick(['A', 'B', 'CB']), checkin: addDays(TODAY, int(2, 8)), status: '환불대기', paid: int(30000, 140000) }));
  for (let i = 0; i < 2; i++) reservations.push(mk({ siteId: pick(['A', 'CC']), checkin: addDays(TODAY, -int(3, 9)), status: '환불완료', paid: int(30000, 90000) }));
  // 취소 5
  for (let i = 0; i < 5; i++) reservations.push(mk({ siteId: pick(['A', 'B', 'CB', 'CC']), checkin: addDays(TODAY, int(-6, 9)), status: '취소', paid: 0, extra: { reason: pick(['고객 취소', '미입금 자동취소', '일정 변경', '중복 예약']) } }));
  // 달력용 과거/미래 예약 80건
  for (let i = 0; i < 80; i++) {
    const sid = pick(['A', 'A', 'B', 'CB', 'CC']);
    const day = addDays(TODAY, int(-25, 40));
    if (day === TODAY) continue;
    reservations.push(mk({ siteId: sid, checkin: day, nights: int(1, 3), status: rnd() > 0.12 ? '예약완료' : '취소' }));
  }
  // 장박 2건
  reservations.push(mk({ siteId: 'CC', checkin: '2026-11-01', nights: 120, status: '입실', long: true, amount: 1, paid: 1, method: '무통장입금', channel: '관리자' }));
  reservations.push(mk({ siteId: 'CB', checkin: '2026-12-01', nights: 90, status: '입실', long: true, amount: 1, paid: 1, method: '무통장입금', channel: '관리자' }));

  /* ---------- 방막 ---------- */
  const blocks = [];
  for (let i = 0; i < 9; i++) {
    const sid = pick(['A', 'B', 'CB', 'CC']);
    const day = addDays(TODAY, int(-4, 14));
    blocks.push({ id: 'B' + i, siteId: sid, siteName: siteOf(sid).name, date: day, nights: int(1, 3), memo: pick(['정기 점검', '단체 예약 홀딩', '시설 보수', '눈 정리']), by: '김은혜' });
  }

  /* ---------- 추가신청 ---------- */
  const extras = [
    { id: 'E1', name: '이서연', siteName: '사이트A 12번', item: '바비큐 그릴 대여', qty: 1, amount: 15000, date: TODAY, status: '접수' },
    { id: 'E2', name: '박도윤', siteName: '카라반B 3번', item: '숯+번개탄 세트', qty: 2, amount: 12000, date: TODAY, status: '접수' },
    { id: 'E3', name: '최서준', siteName: '사이트B 7번', item: '연장 텐트', qty: 1, amount: 20000, date: addDays(TODAY, 1), status: '완료' },
    { id: 'E4', name: '정하은', siteName: '카라반C 5번', item: '침구 추가', qty: 1, amount: 10000, date: addDays(TODAY, 2), status: '접수' }
  ];

  /* ---------- 캠퍼 ---------- */
  const CAMPERS = [
    { name: '김민준', nick: '민준아빠', phone: '010-2841-7720', grp: 'VIP', cnt: 24, sum: 3480000, reg: '2021-04-12' },
    { name: '이서연', nick: '서연이네', phone: '010-7732-1180', grp: 'VIP', cnt: 19, sum: 2740000, reg: '2021-09-03' },
    { name: '박도윤', nick: '도윤캠프', phone: '010-5518-2043', grp: '블랙', cnt: 31, sum: 5120000, reg: '2020-05-28' },
    { name: '최서준', nick: '서준', phone: '010-3390-8821', grp: '일반', cnt: 6, sum: 780000, reg: '2023-07-19' },
    { name: '정하은', nick: '하은이', phone: '010-9917-4410', grp: '일반', cnt: 3, sum: 420000, reg: '2024-10-02' },
    { name: '강지우', nick: '지우네', phone: '010-4428-9930', grp: 'VIP', cnt: 15, sum: 2080000, reg: '2022-03-14' },
    { name: '조은우', nick: '은우', phone: '010-7720-1193', grp: '일반', cnt: 2, sum: 260000, reg: '2025-06-08' },
    { name: '윤서연', nick: '서연', phone: '010-2284-6610', grp: '블랙', cnt: 28, sum: 4210000, reg: '2020-11-21' },
    { name: '장하준', nick: '하준파파', phone: '010-6613-7725', grp: '일반', cnt: 8, sum: 1120000, reg: '2023-02-11' },
    { name: '임다은', nick: '다은', phone: '010-8842-3391', grp: '일반', cnt: 1, sum: 140000, reg: '2025-11-30' },
    { name: '한지호', nick: '지호', phone: '010-3392-7741', grp: 'VIP', cnt: 12, sum: 1650000, reg: '2022-08-25' },
    { name: '오채원', nick: '채원', phone: '010-9911-2204', grp: '일반', cnt: 4, sum: 520000, reg: '2024-04-30' }
  ];

  /* ---------- 후기 ---------- */
  const reviewText = [
    '사이트 간격이 넓어서 아이들이 뛰어놀기 좋았어요. 화장실도 깨끗했습니다.',
    '카라반 내부가 따뜻하고 침구가 좋았어요. 다만 온수가 조금 늦게 나왔습니다.',
    '매너타임 안내가 잘 되어 있어서 밤에 조용히 쉴 수 있었습니다.',
    '입실 안내 문자가 와서 헤매지 않고 바로 들어갔어요. 감사합니다.',
    '주차 공간이 넉넉하고 안내소 직원분이 친절하셨어요.',
    '바비큐 그릴 대여가 편했는데 숯은 따로 사야 해서 조금 불편했어요.',
    '경치가 정말 좋습니다. 일출 보려면 사이트A 앞쪽을 추천해요.',
    '비 오는 날이었는데 배수 상태가 좋아서 물이 고이지 않았습니다.',
    '반려견과 함께 갔는데 산책로가 잘 되어 있었어요.',
    '재방문인데 항상 만족합니다. 다음엔 카라반으로 예약할게요.'
  ];
  const reviews = reviewText.map((t, i) => ({
    id: 'V' + (1000 + i),
    name: CAMPERS[i % CAMPERS.length].name,
    site: SITE_NAME(i),
    date: addDays(TODAY, -int(1, 24)),
    rating: i % 5 === 0 ? 4 : 5,
    text: t,
    answered: i % 3 === 0,
    reply: i % 3 === 0 ? '소중한 후기 감사합니다. 다음 방문 때도 편안히 쉬실 수 있도록 준비하겠습니다.' : '',
    stay: addDays(TODAY, -int(5, 30))
  }));
  function SITE_NAME(i) { return ['사이트A', '사이트B', '카라반B', '카라반C'][i % 4]; }

  /* ---------- 소식 / 이벤트 / 테마 ---------- */
  const notices = [
    {
      id: 'N0', tag: '중요', urgent: true, on: true, date: '2026-12-09', views: 3120,
      title: '법령 개정에 따른 숙박업 인허가 서류 제출 안내',
      summary: '2027년 1월 1일부터 숙박업 신고 시 소방·위생 서류 제출이 의무화됩니다. 12월 31일까지 제출해 주세요.',
      body: [
        '2027년 1월 1일부터 「공중위생관리법」 개정에 따라 숙박업 신고 시 소방시설완비증명서와 위생교육 이수증을 함께 제출해야 합니다.',
        '제출 기한: 2026년 12월 31일(목)까지 · 제출처: 관할 시·군 보건소',
        '땡큐캠핑 파트너센터 [운영 > 기본·판매자]에 사업자등록증과 시설 정보가 등록되어 있으면 서류 양식은 자동으로 채워집니다.',
        '기한 내 미제출 시 2027년 예약 오픈이 제한될 수 있으니 미리 준비해 주세요.'
      ]
    },
    {
      id: 'N1', tag: '안내', on: true, date: '2026-12-01', views: 1284,
      title: '겨울 성수기 입·퇴실 시간 및 매너타임 안내',
      summary: '12월 24일~1월 1일 성수기 — 입실 14:00 / 퇴실 12:00 (카라반 15:00 / 11:00), 매너타임 21:00부터.',
      body: [
        '성수기(12.24~1.1) 운영 시간: 사이트A/B 입실 14:00 · 퇴실 12:00, 카라반B/C 입실 15:00 · 퇴실 11:00',
        '매너타임은 21:00부터 07:00까지입니다. 고성방가·음주 소란은 삼가 주세요.',
        '성수기 기간에는 조기입실·지연퇴실이 운영되지 않습니다.'
      ]
    },
    {
      id: 'N5', tag: '모집', on: true, date: '2026-12-05', views: 1876,
      title: '겨울놀이 체험·실내 놀이시설 기획전 참여 캠핑장 모집',
      summary: '참여 신청 12월 13일(일) 마감 · 노출 12월 20일부터 · 참여비 무료, 쿠폰 지원.',
      body: [
        '겨울놀이 체험과 실내 놀이시설을 운영하는 캠핑장을 모집합니다. 기획전에 참여하면 땡큐캠핑 앱 첫 화면에 노출됩니다.',
        '신청 기간: 2026년 11월 23일 ~ 12월 13일 · 노출 기간: 2026년 12월 20일 ~ 2027년 2월 28일',
        '참여 혜택: 기획전 전용 쿠폰 지원, 상위 노출 점수 +30점, 사진 보정 무료 2장',
        '[쿠폰·광고·기획전] 화면에서 참여를 신청하면 담당자가 확인 후 연락드립니다.'
      ]
    },
    {
      id: 'N2', tag: '안내', on: true, date: '2026-11-26', views: 942,
      title: '12월 동절기 온수 공급 시간 안내',
      summary: '동절기 온수 06:00~24:00 공급 · 카라반B/C는 개별 보일러로 24시간 사용 가능.',
      body: [
        '12월 1일부터 2월 말까지 공용 온수는 06:00~24:00에 공급됩니다.',
        '카라반B/C는 개별 보일러 방식으로 시간 제한 없이 사용할 수 있습니다.',
        '온수 배관 동파 예방을 위해 야간에는 공용 샤워장 출입이 제한됩니다.'
      ]
    },
    {
      id: 'N3', tag: '행사', on: true, date: '2026-11-18', views: 2103,
      title: '연말 크리스마스 캠핑 프로그램 참가자 모집',
      summary: '12월 24~25일 불멍·마시멜로 체험 · 선착순 20팀 · 참가비 1만원.',
      body: [
        '크리스마스 불멍 & 마시멜로 체험을 12월 24일~25일 양일간 진행합니다.',
        '모집 인원: 선착순 20팀 · 참가비: 팀당 10,000원(현장 결제)',
        '신청은 [고객 > 쿠폰·광고·기획전]에서 이벤트캠핑으로 접수합니다.'
      ]
    },
    {
      id: 'N4', tag: '공사', on: false, date: '2026-11-05', views: 631,
      title: '주차장 재포장 공사에 따른 동선 안내',
      summary: '11월 10~14일 제1주차장 통제 · 제2주차장 임시 사용.',
      body: [
        '11월 10일~14일 제1주차장 재포장 공사로 사용이 제한됩니다.',
        '공사 기간에는 제2주차장(안내소 뒤편)을 임시로 사용해 주세요.',
        '우천 시 일정이 하루 순연될 수 있습니다.'
      ]
    }
  ];
  const events = [
    { id: 'EV1', title: '크리스마스 불멍 & 마시멜로 체험', from: '2026-12-24', to: '2026-12-25', status: '진행중', join: 12 },
    { id: 'EV2', title: '겨울 별자리 관측 프로그램', from: '2026-12-19', to: '2026-12-20', status: '진행중', join: 8 },
    { id: 'EV3', title: '새해 일출 인증 이벤트', from: '2027-01-01', to: '2027-01-01', status: '대기', join: 0 }
  ];
  const themes = [
    { id: 'T1', name: '온수풀', desc: '계절을 잊고 따뜻함에 머무는 곳', on: true },
    { id: 'T2', name: '일출 / 일몰', desc: '하루의 시작과 끝이 아름다운 곳', on: false },
    { id: 'T3', name: '애견캠핑', desc: '반려견 동반이 가능한 숙소만 모았어요', on: false },
    { id: 'T4', name: '프라이빗', desc: '개별 화장실과 개수대가 있는 캠핑장', on: true },
    { id: 'T5', name: '크리스마스 캠핑', desc: '다가오는 연말을 특별하게 보내요', on: false },
    { id: 'T6', name: '장비대여', desc: '텐트·그릴 없이 가볍게 떠나는 캠핑', on: false }
  ];
  const colls = [
    { id: 'C1', name: '실내 놀이시설', period: '2026-11-23 ~ 2026-12-20', status: '모집중', joined: 5 },
    { id: 'C2', name: '겨울놀이 체험', period: '2026-11-23 ~ 2026-12-13', status: '모집중', joined: 3 },
    { id: 'C3', name: '캠핑 한달살이', period: '2026-08-12 ~ 2027-01-31', status: '모집중', joined: 40 }
  ];
  const coupons = [
    { id: 'CP1', name: '첫 예약 1만원 할인', type: '첫예약', used: 0, issued: 0, status: '중지' },
    { id: 'CP2', name: '재방문 5천원 할인', type: '재방문', used: 12, issued: 40, status: '진행중' },
    { id: 'CP3', name: '마감임박 15% 할인', type: '마감임박', used: 3, issued: 20, status: '진행중' },
    { id: 'CP4', name: '후기 작성 3천원 할인', type: '후기작성', used: 7, issued: 30, status: '진행중' }
  ];
  const couponTemplates = ['첫 예약 할인', '재방문 할인', '마감임박 할인', '후기 작성 할인', '생일 축하 할인', '주중 할인', '연박 할인', '장박 할인', '단체 할인', '제휴 할인', '커스텀 쿠폰'];

  /* ---------- 채널 ---------- */
  const channels = [
    { id: 'naver', name: '네이버 예약', desc: '대한민국 최대 예약 플랫폼', status: '미연동', fee: '수수료 7%', sites: 0 },
    { id: 'ezwel', name: '이지웰 복지몰', desc: '2,500개 기업 · 300만 임직원', status: '미연동', fee: '수수료 7%', sites: 0 },
    { id: 'yeogi', name: '여기어때', desc: '숙박·액티비티 종합 OTA', status: '미연동', fee: '수수료 7%', sites: 0 },
    { id: 'benepia', name: '베네피아 / 휴가샵', desc: '3,700개 기업 · 100만 임직원', status: '연동중', fee: '수수료 7%', sites: 5 }
  ];

  /* ---------- 문자 ---------- */
  const smsTemplates = [
    { id: 'S1', group: '고객 예약', name: '예약신청 발송', auto: true, free: true, on: true, bytes: 528, text: '[이용안내 및 유의사항]\n자라섬캠핑장 입퇴실 안내\n□ 성수기, 금·토·공휴일 전날\n- 사이트A/B: 입실 14:00 / 퇴실 12:00\n- 카라반B/C: 입실 15:00 / 퇴실 11:00\n□ 평일(일~목)\n- 사이트A/B: 입실 14:00 / 퇴실 12:00\n- 카라반B/C: 입실 14:00 / 퇴실 11:00\n※ 조기입실·지연퇴실 불가\n※ 매너타임 21시부터\n※ 전 시설 금연구역 / 반려동물·폭죽 금지' },
    { id: 'S2', group: '고객 예약', name: '예약완료 발송', auto: true, free: true, on: true, bytes: 180, text: '{예약자}님 예약이 확정되었습니다.\n입실일 {입실일} / {사이트}\n금액 {결제금액}원\n자라섬캠핑장' },
    { id: 'S3', group: '고객 예약', name: '환불완료 발송', auto: true, free: true, on: true, bytes: 120, text: '{예약자}님 환불이 완료되었습니다. 환불금액 {환불금액}원' },
    { id: 'S4', group: '고객 예약', name: '입금마감 안내', auto: true, free: true, on: true, bytes: 150, text: '{예약자}님 입금마감 1시간 전입니다. {마감시간}까지 입금해 주세요.' },
    { id: 'S5', group: '고객 예약', name: '미입금 자동취소', auto: true, free: true, on: true, bytes: 130, text: '{예약자}님 입금시간이 지나 예약이 자동 취소되었습니다.' },
    { id: 'S6', group: '고객 예약', name: '예약취소 발송', auto: true, free: true, on: true, bytes: 120, text: '{예약자}님 예약이 취소되었습니다. 이용해 주셔서 감사합니다.' },
    { id: 'S7', group: '고객 안내', name: '입실안내', auto: false, free: false, on: true, bytes: 998, when: '당일 10:30', price: 50, text: '자라섬캠핑장 입실 안내\n□ 입실시간\n- 사이트A/B: 14:00\n- 카라반B/C: 15:00\n※ 신분증 지참, 안내소에서 체크인\n※ 세면도구·수건 미제공' },
    { id: 'S8', group: '고객 안내', name: '퇴실안내', auto: false, free: false, on: true, bytes: 160, when: '퇴실일 10:30', price: 50, text: '자라섬캠핑장 퇴실 안내\n- 사이트A/B: 12:00\n- 카라반B/C: 11:00\n열쇠는 안내소에 반납해 주세요.' },
    { id: 'S9', group: '고객 안내', name: '매너타임안내', auto: false, free: false, on: true, bytes: 680, when: '매너타임 1시간 전', price: 50, text: '[자라섬캠핑장 매너타임 안내]\n21:00부터 매너타임이 시작됩니다.\n고성방가·음주 소란은 삼가 주세요.' },
    { id: 'S10', group: '고객 안내', name: '퇴실연장안내', auto: false, free: false, on: false, bytes: 0, when: '퇴실일 09:30', price: 25, text: '퇴실 연장이 가능합니다. 연장요금: {연장요금}' }
  ];
  const smsLog = [];
  for (let i = 0; i < 14; i++) {
    smsLog.push({
      id: 'L' + i,
      at: addDays(TODAY, -int(0, 2)) + ' ' + pad(int(9, 20)) + ':' + pad(int(0, 59)),
      text: i % 4 === 0 ? '카라반 15,000원 할인 쿠폰이 발급되었습니다.' : pick(['예약이 확정되었습니다.', '입실 안내드립니다. 14시 이후 입실 가능합니다.', '환불이 완료되었습니다.', '매너타임 안내드립니다.']),
      to: pick(NAMES), phone: '010-' + int(2000, 9999) + '-' + int(1000, 9999),
      kind: i % 5 === 0 ? '장문' : 'SMS', result: '1000', cost: i % 5 === 0 ? 50 : 25
    });
  }

  /* ---------- 요금 / 옵션 / 반려동물 ---------- */
  const personFees = SITES.filter((s) => !s.hidden).map((s) => ({
    siteId: s.id, base: 2, maxOn: true, max: 4, adultOn: true, car: 1, carMaxOn: true, carMax: 2,
    extraPerson: 10000, extraAdult: 15000, extraKid: 5000, extraCar: 5000
  }));
  const options = [
    { id: 'O1', name: '바비큐 그릴 대여', fee: 15000, peak: 20000, sites: '전체', min: 1, max: 2, unit: '개', dayLimit: 2, must: false, on: true },
    { id: 'O2', name: '숯 + 번개탄 세트', fee: 6000, peak: 6000, sites: '전체', min: 1, max: 4, unit: '세트', dayLimit: 0, must: false, on: true },
    { id: 'O3', name: '연장 텐트', fee: 20000, peak: 25000, sites: '사이트A/B', min: 1, max: 1, unit: '동', dayLimit: 1, must: false, on: true },
    { id: 'O4', name: '침구 추가 세트', fee: 10000, peak: 10000, sites: '카라반', min: 1, max: 3, unit: '세트', dayLimit: 0, must: false, on: true },
    { id: 'O5', name: '전기 사용료', fee: 5000, peak: 5000, sites: '사이트A/B', min: 1, max: 1, unit: '건', dayLimit: 1, must: true, on: true }
  ];
  const petFees = SITES.filter((s) => !s.hidden).map((s) => ({
    siteId: s.id, allow: s.id === 'A', must: false, limit: '제한없음', base: 1, max: 2, extra: 10000, peakExtra: 15000
  }));
  const tempFees = [
    { id: 'TF1', siteId: 'A', from: '2026-12-24', to: '2026-12-26', we: 60000, wd: 45000, we2: 90000, wd2: 70000, days: '금·토·일' },
    { id: 'TF2', siteId: 'CB', from: '2026-12-31', to: '2027-01-01', we: 220000, wd: 150000, we2: 400000, wd2: 280000, days: '전체' }
  ];
  const discounts = [
    { id: 'D1', name: '연말 얼리버드 10%', type: '기간할인', site: '전체', from: '2026-12-01', to: '2026-12-20', detail: '10%', status: '적용' },
    { id: 'D2', name: '주중 2박 15%', type: '연박할인', site: '카라반', from: '2026-12-01', to: '2027-02-28', detail: '15%', status: '적용' }
  ];
  const specials = [
    { id: 'SP1', name: '소상공인', rate: 30, weekend: true, peak: false, dup: false, multi: false, show: true, category: '감면', status: '적용' },
    { id: 'SP2', name: '워케이션센터', rate: 50, weekend: true, peak: true, dup: false, multi: false, show: true, category: '감면', status: '적용' },
    { id: 'SP3', name: '명예군민증', rate: 30, weekend: true, peak: false, dup: true, multi: false, show: true, category: '지역', status: '적용' },
    { id: 'SP4', name: '한부모가족', rate: 30, weekend: true, peak: false, dup: true, multi: false, show: true, category: '감면', status: '적용' },
    { id: 'SP5', name: '차상위계층', rate: 30, weekend: true, peak: false, dup: true, multi: false, show: true, category: '감면', status: '적용' },
    { id: 'SP6', name: '시설대관', rate: 100, weekend: true, peak: true, dup: false, multi: true, show: false, category: '기타', status: '적용' }
  ];
  const earlyLate = SITES.filter((s) => !s.hidden).map((s) => ({
    siteId: s.id, earlyOn: true, earlyHour: 1, earlyFee: 10000, lateOn: true, lateHour: 2, lateFee: 20000
  }));

  /* ---------- 매출 ---------- */
  const months = [
    { m: '1월', res: 842, amt: 52300000 }, { m: '2월', res: 731, amt: 44100000 },
    { m: '3월', res: 966, amt: 61200000 }, { m: '4월', res: 1102, amt: 73400000 },
    { m: '5월', res: 1420, amt: 98600000 }, { m: '6월', res: 1288, amt: 87100000 },
    { m: '7월', res: 1512, amt: 104200000 }, { m: '8월', res: 1606, amt: 112800000 },
    { m: '9월', res: 1204, amt: 82600000 }, { m: '10월', res: 1388, amt: 94100000 },
    { m: '11월', res: 1091, amt: 71400000 }, { m: '12월', res: 10746, amt: 778211702 }
  ];
  // 12월 표시값은 누적이 아닌 월 값으로 보정
  months[11] = { m: '12월', res: 1074, amt: 77821170 };
  const days30 = [];
  for (let i = 0; i < 30; i++) {
    const day = addDays(TODAY, -29 + i);
    const weekend = [0, 6].includes(new Date(day + 'T00:00:00').getDay());
    days30.push({ date: day, res: weekend ? int(30, 46) : int(14, 28), amt: weekend ? int(3200000, 5100000) : int(1400000, 2900000) });
  }
  const weekDays = days30.slice(-7);

  const settlements = [
    { week: '12월 2주', date: '2026-12-16', cnt: 61, amt: 4820000, done: 0, state: '예정' },
    { week: '12월 1주', date: '2026-12-09', cnt: 58, amt: 4310000, done: 4310000, state: '완료' },
    { week: '11월 5주', date: '2026-12-02', cnt: 66, amt: 5120000, done: 5120000, state: '완료' },
    { week: '11월 4주', date: '2026-11-25', cnt: 49, amt: 3740000, done: 3740000, state: '완료' }
  ];
  const feeRows = Array.from({ length: 12 }).map((_, i) => {
    const r = reservations[i];
    return {
      no: r.no, req: r.reqAt, name: r.name, method: r.method, status: i % 5 === 0 ? '예정' : '완료',
      channel: r.channel, total: r.amount, coupon: i % 4 === 0 ? 5000 : 0, point: i % 6 === 0 ? 3000 : 0,
      pay: r.amount - (i % 4 === 0 ? 5000 : 0) - (i % 6 === 0 ? 3000 : 0), fee: Math.round(r.amount * 0.07),
      settle: addDays('2026-12-09', Math.floor(i / 4) * 7), kind: i % 5 === 0 ? '예정' : '정기'
    };
  });
  const pcRows = feeRows.slice(0, 8).map((r, i) => Object.assign({}, r, { couponName: i % 3 === 0 ? '재방문 5천원 할인' : '-' }));
  const couponUse = feeRows.slice(0, 6).map((r) => Object.assign({}, r, { couponName: '마감임박 15% 할인' }));

  const facilities = [
    { id: 'F1', cat: '자전거', name: '성인 자전거', price: 3000 },
    { id: 'F2', cat: '자전거', name: '어린이 자전거', price: 2000 },
    { id: 'F3', cat: '자전거', name: '전동 스쿠터', price: 5000 },
    { id: 'F4', cat: '수영장', name: '성인 입장', price: 5000 },
    { id: 'F5', cat: '수영장', name: '어린이 입장', price: 3000 },
    { id: 'F6', cat: '임대시설', name: '회의실(2시간)', price: 30000 },
    { id: 'F7', cat: '임대시설', name: '다목적운동장', price: 50000 },
    { id: 'F8', cat: '임대시설', name: '이동식 무대', price: 120000 },
    { id: 'F9', cat: '공공선착장', name: '선착장 사용료(1일)', price: 10000 },
    { id: 'F10', cat: '전동관람차', name: '관람차 1회', price: 2000 }
  ];

  /* ---------- 설정 ---------- */
  const config = {
    plan: '7%', planName: '수수료 7% 이용',
    payMethods: ['업체계좌', '신용카드', '무통장입금'],
    cardFee: 3, vbankFee: 500, smsPrice: 25, smsLongPrice: 50,
    partnerFee: 7, cancelFee: 10,
    settleRule: '전자결제: 예약완료일 다음 월요일 / 업체계좌 이용수수료: 다음날 Q머니 차감',
    options: [
      { k: '업체계좌 입금확인 자동화', on: true },
      { k: '입금마감 설정', on: true },
      { k: '입금대기 자동삭제', on: true },
      { k: '적립금 사용', on: true },
      { k: '예약변경 환불기준 연동', on: true },
      { k: '환불수수료 부과', on: false },
      { k: '24시간 전액취소 허용', on: true },
      { k: '빈자리 알림', on: true },
      { k: '자리 홀딩', on: false },
      { k: '전자결제 우선예약', on: true },
      { k: '관리자 체크인', on: true },
      { k: '취소예약 복구', on: true },
      { k: '예약변경 계좌연동', on: true },
      { k: '예약제재', on: false },
      { k: '예약양도 허가', on: false },
      { k: 'Q머니 자동충전', on: false },
      { k: '차량번호 필수', on: true },
      { k: '관리자예약건 사용자취소', on: false },
      { k: '고객메모 수집', on: true },
      { k: '이용설정 동의', on: true }
    ]
  };
  const resRules = {
    stayNights: 3, openDay: 10, openHour: 14, period: '월단위', months: 3,
    sameDay: '전화만', sameDayCancel: '불가', oneNight: '가능', twoNightPriority: true,
    checkin: { A: '14:00', B: '14:00', CB: '15:00', CC: '15:00' },
    checkout: { A: '12:00', B: '12:00', CB: '11:00', CC: '11:00' },
    manner: '21:00 ~ 07:00',
    peak: [{ name: '극성수기', from: '2026-07-18', to: '2026-08-16' }, { name: '성수기', from: '2026-07-04', to: '2026-07-17' }, { name: '준성수기', from: '2026-06-27', to: '2026-07-03' }],
    refund: [
      { when: '예약 당일', base: 100, peak: 100 }, { when: '이용 1일 전', base: 90, peak: 90 },
      { when: '이용 2일 전', base: 80, peak: 70 }, { when: '이용 5일 전', base: 70, peak: 50 },
      { when: '이용 6일 전 이후', base: 0, peak: 0 }
    ],
    longStay: { on: true, applyFrom: '2026-10-01', applyTo: '2027-04-30', from: '2026-11-01', to: '2027-03-31', only: false, pay: '업체계좌', resident: true, weekday: true, note: '장박 예약은 전화 문의 후 등록' }
  };
  const holidays = [
    ['2026-12-25', '성탄절'], ['2027-01-01', '신정'], ['2027-02-06', '설날 연휴'], ['2027-02-07', '설날'],
    ['2027-02-08', '설날 연휴'], ['2027-03-01', '삼일절'], ['2027-05-05', '어린이날'], ['2027-05-13', '부처님오신날'],
    ['2027-06-06', '현충일'], ['2027-08-15', '광복절'], ['2027-09-14', '추석 연휴'], ['2027-09-15', '추석'], ['2027-09-16', '추석 연휴']
  ].map(([date, name], i) => ({ id: 'H' + i, date, name }));
  const closures = [
    { id: 'CL1', siteId: 'A', from: '2026-12-22', to: '2026-12-23', memo: '제설 작업' },
    { id: 'CL2', siteId: 'CB', from: '2027-01-06', to: '2027-01-08', memo: '정기 점검' }
  ];
  const staff = [
    { id: 'M1', name: '김은혜', role: 'OWNER', phone: '010-3788-4936', reg: '2024-12-12', perms: ['예약', '정산', '캠퍼', '캠핑장', '운영', '마케팅', '문자'] },
    { id: 'M2', name: '박정민', role: 'MANAGER', phone: '010-2244-1180', reg: '2025-03-04', perms: ['예약', '캠퍼'] }
  ];
  const snb = [
    ['예약', '예약현황', '/res/res_calendar.asp'], ['예약', '입금현황', '/res/res_list.asp'],
    ['예약', '환불현황', '/res/res_xlist.asp'], ['예약', '취소현황', '/res/res_zlist.asp'],
    ['예약', '방막현황', '/res/res_block.asp'], ['예약', '추가신청현황', '/res/res_etc_list.asp'],
    ['예약', '선오픈일정관리', '/camp/popResPreOpen.asp'], ['매출', '예약정산달력', '/sales/sales_calendar.asp'],
    ['매출', '정산리포트', '/snb/sales_report.asp'], ['매출', 'Q머니', '/qmoney/qmoney_io.asp'],
    ['캠퍼', '전체캠퍼', '/mem/mem_list.asp'], ['캠퍼', '후기관리', '/oper/campStory.asp'],
    ['캠핑장', '사이트관리', '/camp/campSiteMng.asp'], ['캠핑장', '우대할인관리', '/camp/specDisc.asp'],
    ['운영', '환경설정', '/oper/campConfig.asp'], ['운영', '영수증메모관리', '/snb/popReceiptMemo.asp']
  ].map(([cat, name, url], i) => ({ id: 'SNB' + i, cat, name, url, popup: name.includes('영수증'), date: '2024-12-12' }));

  const qmoney = {
    balance: -1441,
    rows: [
      { date: '2026-05-02', type: '차감', amount: 1441, after: -1441, memo: '업체계좌 이용수수료' },
      { date: '2026-04-28', type: '입금', amount: 50000, after: 0, memo: 'Q머니 충전' },
      { date: '2026-04-20', type: '차감', amount: 1250, after: -50000 + 50000 - 1250, memo: '관리자 문자 발송 50건' }
    ]
  };

  const today = {
    arrive: reservations.filter((r) => r.checkin === TODAY && r.status !== '취소'),
    leave: reservations.filter((r) => r.checkout === TODAY && r.status !== '취소'),
    pending: reservations.filter((r) => r.status === '입금대기'),
    refund: reservations.filter((r) => r.status === '환불대기')
  };

  window.DB = {
    TODAY, CAMP: { name: '자라섬캠핑장', seq: 1, region: '경기 가평', addr: '경기 가평군 가평읍 자라섬로 60', tel: '031-8078-8028', manager: '김은혜' },
    SITES, siteOf, reservations, blocks, extras, CAMPERS, reviews, notices, events, themes, colls, coupons, couponTemplates,
    channels, smsTemplates, smsLog, personFees, options, petFees, tempFees, discounts, specials, earlyLate,
    months, days30, weekDays, settlements, feeRows, pcRows, couponUse, facilities, config, resRules, holidays, closures, staff, snb, qmoney, today,
    kpi: { visitors: 18, weekRes: 83, monthSales: 8028900, conv: 0.7, views: 12602, score: 411, rank: '경기권 상위 10%', qmoney: -1441 },
    counts: { campers: 17121, reviews: 1063, unanswered: 194, res: 24367, done: 12093, cancelled: 11877 },
    fmt: { won, addDays }
  };

  // 오늘 목록은 상태가 바뀌면 즉시 다시 계산되도록 getter로 제공
  Object.defineProperty(window.DB, 'today', {
    configurable: true,
    get() {
      const R = window.DB.reservations, T = TODAY;
      return {
        arrive: R.filter((r) => r.checkin === T && r.status !== '취소'),
        leave: R.filter((r) => r.checkout === T && r.status !== '취소'),
        pending: R.filter((r) => r.status === '입금대기'),
        refund: R.filter((r) => r.status === '환불대기')
      };
    }
  });
})();
