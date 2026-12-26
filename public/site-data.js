// ===== 사이트 내용은 여기서만 고치면 돼요 =====
// image: 이미지 주소 (R2에 올린 뒤 주소를 넣으면 돼요). 비워 두면 색 칸으로 보여요.
// assets: 미공개 에셋 이미지 주소 목록. 비워 두면 예시 칸이 나와요.
window.SITE = {
  title: '얼레벌레 작업실',
  postype: 'https://www.postype.com/@negrita',
  // 포스타입 글 주소 → 캐릭터 화면의 'NSFW는 여기로' 버튼이 이 글로 가요. 여기 없는 캐릭터는 버튼이 안 나와요.
  //   왼쪽은 에셋id (에셋id 가 없는 캐릭터는 시트 제목 그대로), 오른쪽은 글 주소.
  //   크랙 캐릭터는 crack(negrita 채널) 먼저, 나머지 플랫폼은 other(holly-wow-molly 채널) 먼저 찾고, 없으면 다른 쪽도 찾아봐요.
  // 시트에 에셋id 를 안 적은 줄을 제목으로 찾아서 이어 줘요 (시트 제목: 에셋id)
  idsByName: {
    '망고모찌': 'eunujae',
  },
  // 사이트에 보일 이름을 에셋id 로 바꿔요 (시트 제목보다 먼저). 헷갈리는 동명이인용
  names: {
    'gihaeon': '기해온',
    'yuhaeon': '유해온',
  },
  // 폴더 대표 그림 (노션 갤러리 썸네일과 같은 그림). 에셋id: 'sfw/파일' 또는 'event/파일'
  //   시트의 '대표' 칸에 적으면 그게 먼저예요.
  covers: {
    'kanginhyeok': 'sfw/004.webp',
    'luka': 'sfw/041.webp',
    'chayujeong': 'sfw/000.webp',
    'honeypot': 'sfw/000.webp',
    'hanjin': 'sfw/000.webp',
    'heoeunseong': 'sfw/000.webp',
    'duhyeon': 'sfw/000.webp',
    'ugyeom': 'sfw/000.webp',
    'ihis': 'sfw/000.webp',
    'candypot': 'sfw/000.webp',
    'wensu': 'sfw/000.webp',
    'santa': 'sfw/000.webp',
    'gigh': 'sfw/000.webp',
    'abel': 'sfw/001.webp',
    'baekseorin': 'sfw/001.webp',
    'bael': 'sfw/001.webp',
    'bilton': 'sfw/021.webp',
    'carlton': 'sfw/001.webp',
    'derik': 'sfw/035.webp',
    'eunujae': 'sfw/001.webp',
    'evan': 'sfw/001.webp',
    'exes': 'sfw/002.webp',
    'gihaeon': 'sfw/001.webp',
    'gujaegyeom': 'sfw/026.webp',
    'hakan': 'sfw/001.webp',
    'halloween': 'sfw/001.webp',
    'hanjaegang': 'sfw/001.webp',
    'ian': 'sfw/036.webp',
    'jeongdaun': 'sfw/001.webp',
    'jichan': 'sfw/001.webp',
    'juseok': 'sfw/018.webp',
    'kangdaehyeon': 'sfw/001.webp',
    'kanghuijun': 'sfw/001.webp',
    'kangyugeon': 'sfw/001.webp',
    'ken': 'sfw/026.webp',
    'kylos': 'sfw/001.webp',
    'leehwi': 'sfw/001.webp',
    'leekangho': 'sfw/001.webp',
    'leemuk': 'sfw/001.webp',
    'lef': 'sfw/008.webp',
    'lennart': 'sfw/001.webp',
    'les': 'sfw/001.webp',
    'ppl-forest': 'sfw/001.webp',
    'ppl-safari': 'sfw/001.webp',
    'ryudohui': 'sfw/001.webp',
    'ryujaeho': 'sfw/001.webp',
    'seongchan': 'sfw/005.webp',
    'teo': 'sfw/001.webp',
    'yangjihan': 'sfw/001.webp',
    'yeonsinu': 'sfw/001.webp',
    'yudojin': 'sfw/004.webp',
    'yuhaeon': 'sfw/018.webp',
    'yuu': 'sfw/001.webp',
  },
  postypePosts: {
    crack: {
      'duhyeon': 'https://www.postype.com/@negrita/post/23798907',
      'chayujeong': 'https://www.postype.com/@negrita/post/23554516',
      'ugyeom': 'https://www.postype.com/@negrita/post/23562414',
      'ihis': 'https://www.postype.com/@negrita/post/23583378',
      'honeypot': 'https://www.postype.com/@negrita/post/23611901',
      'candypot': 'https://www.postype.com/@negrita/post/23681154',
      'hanjin': 'https://www.postype.com/@negrita/post/23704157',
      'heoeunseong': 'https://www.postype.com/@negrita/post/23733103',
      'santa': 'https://www.postype.com/@negrita/post/23841478',
      'les': 'https://www.postype.com/@negrita/post/23882737',
      'wensu': 'https://www.postype.com/@negrita/post/23882858',
    },
    other: {
      'ian': 'https://www.postype.com/@holly-wow-molly/post/23286319',
      'gujaegyeom': 'https://www.postype.com/@holly-wow-molly/post/23624390',
      'jichan': 'https://www.postype.com/@holly-wow-molly/post/23493115',
      'lef': 'https://www.postype.com/@holly-wow-molly/post/23455793',
      '당신은 유일한 알파입니다': 'https://www.postype.com/@holly-wow-molly/post/23455758',
      'yuhaeon': 'https://www.postype.com/@holly-wow-molly/post/23419091',
      'juseok': 'https://www.postype.com/@holly-wow-molly/post/23390167',
      'ken': 'https://www.postype.com/@holly-wow-molly/post/23362413',
      'luka': 'https://www.postype.com/@holly-wow-molly/post/23348776',
      'seongchan': 'https://www.postype.com/@holly-wow-molly/post/23359544',
      'halloween': 'https://www.postype.com/@holly-wow-molly/post/23333906',
      'derik': 'https://www.postype.com/@holly-wow-molly/post/23325779',
      'kanginhyeok': 'https://www.postype.com/@holly-wow-molly/post/23317411',
      'yudojin': 'https://www.postype.com/@holly-wow-molly/post/23305554',
      'bilton': 'https://www.postype.com/@holly-wow-molly/post/23237992',
      '당신은 유일한 오메가입니다': 'https://www.postype.com/@holly-wow-molly/post/23240524',
      'hiseu': 'https://www.postype.com/@holly-wow-molly/post/23219714',
      'kanghuijun': 'https://www.postype.com/@holly-wow-molly/post/23218259',
      'heoeunseong': 'https://www.postype.com/@holly-wow-molly/post/23209708',
    }
  },

  // ===== 구글 시트 연결 =====
  // 캐릭터 목록 구글 시트 주소. 넣어 두면 공개 캐릭터는 시트 내용을 따라가요 (고치고 5분 안에 반영).
  // 시트는 공유 → '링크가 있는 모든 사용자' · 뷰어 로 해 두어야 해요. 비워 두면 아래 characters 목록을 써요.
  sheet: 'https://docs.google.com/spreadsheets/d/1B8_W_FfgbXpDVdT2ghx_HsHq6MRGnm4WspeTxDGT5OY/edit',

  // ===== 방 꾸미기 =====
  // 색은 '#' + 6자리 코드로 적어요. (예: '#f4e6d1') 색 코드는 구글에 "color picker" 검색하면 고를 수 있어요.
  room: {
    wallPattern: 'fabric',          // 벽지 무늬: 'fabric'(무늬 없는 천) / 'wood'(나무 판자) / 'stripe'(세로 줄) / 'check'(체크) / 'dots'(물방울) / 'flower'(작은 꽃) / 'cozy'·'cozyStripe'(작은 꽃잎) / 'plain'(무늬 없음)
    wallColors: ['#54464d', '#54464d'], // 벽지 바탕색 두 가지 (나무 판자·줄무늬·체크에 번갈아 쓰여요)
    wallImage: '',                   // 직접 고른 벽지 그림을 쓰고 싶으면 public/img/ 폴더에 올리고 'img/파일이름.jpg' 처럼 적어요 (비우면 위 무늬 사용)
    wallAccent: '#c9704f',           // 벽지 점·꽃 색
    wainscotColor: '#40353a',        // 벽 아래쪽 판넬 색 (wainscot: false 로 판넬을 끌 수 있어요)
    floor: '#8f5f3e',                // 마룻바닥 색
    curtain: '#6b7a3a',              // 커튼 색
    windowFrame: '#5c3b26',          // 창틀 색
    beam: '#8a5a3b',                 // 벽 아래 걸레받이·나무 기둥 색
    sign: '#a8754b'                  // 위쪽 나무 간판 색
  },
  // 왼쪽 벽 액자에 넣을 그림 (public/img/ 폴더에 올리고 'img/파일이름.jpg'처럼 적어요. 비우면 빈 액자)
  frames: [
    'img/frame1.webp',   // 큰 액자
    'img/frame2.webp',   // 작은 액자 (위)
    'img/frame3.webp',   // 작은 액자 (아래)
    // 4~7: 미공개 마네킹 위 벽 (왼쪽부터 큰 액자, 위 작은 것, 아래 가로, 맨 끝 세로)
    'img/우겸_홈페이지용.png',
    'img/경훈_홈페이지용.png',
    'img/재하_홈페이지용.png',
    'img/건우_홈페이지용.png',
    // 8~9: 시계 오른쪽 (세로, 가로)
    'img/강호_홈페이지용.png',
    'img/빌턴_홈페이지용.png'
  ],
  // 오른쪽 가구 위 액자 그림: [벽 선반 위 세운 액자, 서랍장 위 액자]
  shelfFrames: [
    'img/희준_홈페이지용.png',
    'img/휘_홈페이지용.png'
  ],
  // wip: 폴더 맨 위 '지금 작업 중' 배너. name 을 비우면 배너가 안 나와요.
  //   memo: 한두 줄 소개, date: 공개 예정일, image: 그림 주소, id: 캐릭터 id 를 적으면 그 캐릭터 그림을 쓰고 누르면 그 화면으로 가요
  // 관리자 모드에서 추가하거나 고친 캐릭터 (시트보다 먼저 적용돼요)
  siteChars: {
  },
  platforms: [
    { name: '크랙', back: '#d9963f', front: '#f2c46d', link: '', wip: { name: '', memo: '', date: '', image: '', id: '' } },
    { name: '케이브덕', back: '#5f8fc6', front: '#8db6e2', link: '', wip: { name: '', memo: '', date: '', image: '', id: '' } },
    { name: '로판', back: '#c9748c', front: '#eba3b7', link: '', wip: { name: '', memo: '', date: '', image: '', id: '' } },
    { name: '루모', back: '#8a6fb8', front: '#b59ddb', link: '', wip: { name: '', memo: '', date: '', image: '', id: '' } },
    { name: '유니챗', back: '#5f9a5a', front: '#8fc08a', link: '', wip: { name: '', memo: '', date: '', image: '', id: '' } }
  ],
  // 공개 캐릭터: platform 은 위 platforms 의 이름과 똑같이 적어요
  // id 는 이미지 폴더 이름이에요 (img/c/아이디/). 바꾸지 마세요.
  // date: 공개일 (예: '2026.12.01')  intro: 간단 소개 (줄바꿈은 \n)  link: 대화 링크  tags: ['태그']
  // extra: 추가 에셋 이미지 주소 목록 (예: ['img/extra/파일이름.webp'])  ※ 칸을 비워 두면 화면에 안 나와요
  // intro(한 줄 소개)·link(대화 링크)·tags 만 채우면 돼요. cover: '003.webp' 처럼 적으면 그 그림이 대표 이미지가 돼요.
  characters: [
    { platform: '크랙', name: '곰 아저씨는 소동물을 좋아해', id: 'les', date: '2026.12.15', intro: '인생 처음으로 소동물을 만난 곰아저씨와의 북부 생활🖤', tags: ['인외', '현대물', '진짜 순애'], link: 'https://crack.wrtn.ai/detail/6b1fa81f62b6cacda80261f4' },
    { platform: '크랙', name: '미래에서 온 딸의 부부 만들기 프로젝트', id: 'wensu', date: '2026.12.15', intro: '웬수같은 놈과 부부라니?', tags: [], link: 'https://crack.wrtn.ai/detail/6b195362f130763513dd4a6d' },
    { platform: '크랙', name: '착한 어른에겐 선물을 나쁜 어른에겐 벌을', id: 'santa', date: '2026.12.12', intro: '어딘가 이상한🔞 산타마을에 어서오세요!', tags: [], link: 'https://crack.wrtn.ai/detail/6b161288efcde3c27596e3b1' },
    { platform: '크랙', name: '소꿉친구와 N번째 럭키스케베 U', date: '2026.12.06', intro: '넌 왜 내가 X칠 때만 들어와?', tags: [], link: 'https://crack.wrtn.ai/detail/6af98d3d0b32448eb45c5005' },
    { platform: '크랙', name: '내 형제의 번식용 알파가 내 페로몬에 반응한다', id: 'heoeunseong', date: '2026.11.29', intro: '번식용 알파 구원기', tags: ['오메가버스', '현대물', '진짜 순애'], link: 'https://crack.wrtn.ai/detail/6b0278eb8b82d9fea6374eb0' },
    { platform: '크랙', name: '기강현', id: 'gigh', date: '2026.11.26', intro: '고양이가 없어졌어 (안 없어졌음. 고양이가 나임.)', tags: [], link: 'https://crack.wrtn.ai/characters/6b028737a4430d3f29d21994/detail' },
    { platform: '크랙', name: '소꿉친구의 직박구리에 내 사진이 가득한 건에 대하여', id: 'hanjin', date: '2026.11.25', intro: '속 시끄러운 소꿉친구 놈을 혼내줍시다!', tags: ['일반', '현대물', '진짜 순애'], link: 'https://crack.wrtn.ai/detail/6b030d300d6ba3036a70549e' },
    { platform: '크랙', name: '대디 전용 성인 방송 플랫폼에서 스트리머로 데뷔하기', id: 'candypot', date: '2026.11.22', intro: '모든 대디와 방송을 취급합니다🍭', tags: [], link: 'https://crack.wrtn.ai/detail/6affd5cd3cd252cc46852fd3' },
    { platform: '크랙', name: '슈가대디 전용 성인 방송 스트리머로 데뷔하기', id: 'honeypot', date: '2026.11.14', intro: '슈가 대디들에게 사랑받기❤', tags: [], link: 'https://crack.wrtn.ai/detail/6af144e0442a229283519b33' },
    { platform: '크랙', name: '복수한다던 대공님이 밤마다 내 침대로 몰래 들어온다', date: '2026.11.09', intro: '한 번 주인은 영원한 주인이야.', tags: [], link: 'https://crack.wrtn.ai/detail/6af003bc5337e2218f2ece05' },
    { platform: '크랙', name: '남사친과 야설에 빙의되었다', date: '2026.11.06', intro: '그런데 이제 제일 인기 없었던 캐릭터로.', tags: [], link: 'https://crack.wrtn.ai/detail/6ae8b7e1d379a21e89125959' },
    { platform: '크랙', name: '말할 수 없지만 말하고 싶어', date: '2026.11.02', intro: '먼저 발현된 각인자는 괴롭다!', tags: [], link: 'https://crack.wrtn.ai/detail/6ae56f0f14fa7eff053d445f' },
    { platform: '크랙', name: '소꿉친구와 N번째 럭키스케베', date: '2026.10.28', intro: '20년 지기 소꿉친구와 함께 있을 때마다 이상한 일이?', tags: [], link: 'https://crack.wrtn.ai/detail/6adf47313d3f5d4e00e76d0c' },
    { platform: '케이브덕', name: '이안', id: 'ian', date: '2026.12.15', intro: '장거리 연애하는데 연락 잘 안 되는 남친', tags: [], link: 'https://caveduck.io/ko/characters/c63bbad1-d178-4e7b-882b-56ba64546ceb' },
    { platform: '케이브덕', name: '재겸', id: 'gujaegyeom', date: '2026.11.15', intro: '나를 위해 성인 방송을 한다는 남자친구', tags: [], link: 'https://caveduck.io/ko/characters/7336d89f-9ae8-4000-b7f8-c8d524d235f0' },
    { platform: '케이브덕', name: '당신은 유일한 알파입니다', date: '2026.10.22', intro: '이 세계의 유일한 알파가 되신 것을 축하합니다!', tags: [], link: 'https://caveduck.io/ko/characters/382c6f13-09f4-45c7-b85a-7bdd84c1ab04' },
    { platform: '케이브덕', name: '루카', id: 'luka', date: '2026.10.09', intro: '문란한 레이서의 징크스는 나?', tags: [], link: 'https://caveduck.io/ko/characters/27510df8-3e6e-4246-a212-b10c80ce2ec3' },
    { platform: '케이브덕', name: '빌턴', id: 'bilton', date: '2026.10.02', intro: '유모, 나 아래가 너무 커졌어. 이상해.', tags: [], link: 'https://caveduck.io/ko/characters/1c9844fa-d2b8-48c8-8159-848d028f0787' },
    { platform: '케이브덕', name: '당신은 유일한 오메가입니다', date: '2026.09.23', intro: '이 세계의 유일한 오메가가 되신 것을 축하합니다!', tags: [], link: 'https://caveduck.io/ko/characters/43cc3726-b4d1-402c-9ac5-f476a9d50049' },
    { platform: '케이브덕', name: '전남친들의 사정', id: 'exes', date: '2026.09.16', intro: '쓰레기 전남친들을 모아 연프에 나가게 되었다!', tags: ['일반', '현대물', '기타'], link: 'https://caveduck.io/ko/characters/b659264e-dfa0-44b5-b138-6e6633a67da3' },
    { platform: '케이브덕', name: '히스', id: 'hiseu', date: '2026.09.09', intro: '오만한 황태자의 매맞는 시종이 되었다.', tags: ['일반', '서양풍', '비틀린 순애'], link: 'https://caveduck.io/ko/characters/f6aae41c-4290-4d6d-98ce-877f318e951b' },
    { platform: '케이브덕', name: '한진', id: 'hanjin', date: '2026.08.28', intro: '소꿉친구 직박구리 폴더에 내 사진이 가득한 건에 대하여', tags: ['일반', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/ebe98728-70b5-4394-b65a-0b3b42d28fba' },
    { platform: '케이브덕', name: '레스', id: 'les', date: '2026.08.25', intro: '소동물이 좋은 곰아저씨', tags: ['인외', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/81622df1-d8b4-438f-9cdf-2c282813a0c3' },
    { platform: '케이브덕', name: '묵과 이현', id: 'leemuk', date: '2026.08.19', intro: '⚠️ 뱀 에셋有) 바람핀 쓰레기와 복수하자는 또라이', tags: ['인외', '현대물', '기타'], link: 'https://caveduck.io/ko/characters/f2e6ec53-7aa2-4ce0-a58a-9d2343c63768' },
    { platform: '케이브덕', name: '유우', id: 'yuu', date: '2026.08.19', intro: '키워주세요, 주인님!', tags: ['인외', '현대물', '진짜 순애', 'GL'], link: 'https://caveduck.io/ko/characters/eb8a1a2d-7fab-48ea-98b5-ebf5236bebb9' },
    { platform: '케이브덕', name: '휘', id: 'leehwi', date: '2026.08.06', intro: '잠자리를 거부하면 다른 여자들과 자겠다는 내 주군', tags: ['일반', '동양풍', '비틀린 순애'], link: 'https://caveduck.io/ko/characters/2e1a7136-bdeb-4907-bd49-4579371a78d2' },
    { platform: '케이브덕', name: '도희', id: 'ryudohui', date: '2026.08.03', intro: '아다 떼드릴까요, 아가씨?', tags: ['일반', '현대물', '진짜 순애', 'GL'], link: 'https://caveduck.io/ko/characters/c1ae1f9c-b4e6-42b6-a5e0-6e11b5d1c5a6' },
    { platform: '케이브덕', name: '레나르트', id: 'lennart', date: '2026.07.29', intro: '화만 나면 XX로 화풀이 하는 남자친구', tags: ['일반', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/b5adcfcf-cccc-416a-ac58-0392e872d2c5' },
    { platform: '케이브덕', name: 'BDSM ROOM', id: 'obsidian', date: '2026.07.23', intro: '(💛직원도입부 추가)당신의 안전한 취미 생활을 위한 프라이빗 서비스❤', tags: ['시뮬레이션', '현대물', '시뮬레이션'], link: 'https://caveduck.io/ko/characters/5b9ed1e9-5dd2-4f59-9c27-5c71b0af5eb9' },
    { platform: '케이브덕', name: '인혁', id: 'kanginhyeok', date: '2026.07.14', intro: '아가, 들어오면 무릎부터 꿇어야지.', tags: ['일반', '현대물', '이딴게 순애'], link: 'https://caveduck.io/ko/characters/2a5452ba-0919-4883-890e-55dd051eac63' },
    { platform: '케이브덕', name: '지한', id: 'yangjihan', date: '2026.07.10', intro: '[질문] 우리집 고양이가 꾹꾹이를 제 가슴에만 해요.', tags: ['인외', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/3d091582-c307-4579-8ef1-827081090bcf' },
    { platform: '케이브덕', name: '아일', id: 'baekseorin', date: '2026.06.27', intro: '일방적으로 이별을 통보했던 전여친과 페어가 되었다', tags: ['센티넬버스', '기타', '진짜 순애', 'GL'], link: 'https://caveduck.io/ko/characters/095f2940-ea3b-4f3e-8545-1595a4be6e7b' },
    { platform: '케이브덕', name: '대현', id: 'kangdaehyeon', date: '2026.06.27', intro: '날 죽이는 대신 납치한 뒤 아기 낳자는 미친놈', tags: ['일반', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/3c3de7b7-c7b8-4831-8b34-af7309806a9e' },
    { platform: '케이브덕', name: '바엘', id: 'bael', date: '2026.06.20', intro: '미안해, 미안해, 사랑해, 엄마.', tags: ['인외', '현대물', '비틀린 순애'], link: 'https://caveduck.io/ko/characters/e2a206bd-1f7a-48d6-bf20-983f3b3ce901' },
    { platform: '케이브덕', name: '인외의 숲', id: 'ppl-forest', date: '2026.06.16', intro: '⚠️에셋조심) 인외에게 잡아먹히지 않도록 조심하세요!', tags: ['시뮬레이션', '인외', '시뮬레이션'], link: 'https://caveduck.io/ko/characters/ac8697d2-6f7c-4d0c-a748-aa791ed12525' },
    { platform: '케이브덕', name: '희준', id: 'kanghuijun', date: '2026.06.09', intro: '싸패 오메가의 4번째 번식용 알파가 되었다.', tags: ['오메가버스', '현대물', '이딴게 순애'], link: 'https://caveduck.io/ko/characters/aaa5b373-aef3-423b-9781-70442a286eb2' },
    { platform: '케이브덕', name: '재호', id: 'ryujaeho', date: '2026.06.06', intro: '말 못하는 나를 데려온 아저씨', tags: ['인외', '일반', '진짜 순애'], link: 'https://caveduck.io/ko/characters/06ce0c06-a3b0-4fa6-8ccf-e77815450b50' },
    { platform: '케이브덕', name: '은성', id: 'heoeunseong', date: '2026.05.31', intro: '내 형제의 번식용 알파가 내 페로몬에 반응한다', tags: ['오메가버스', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/cfa0d590-4544-4b6c-8d85-543b5894e043' },
    { platform: '케이브덕', name: '켄', id: 'ken', date: '2026.05.26', intro: '장거리인데 대놓고 몸 굴리는 닳아빠진 멘헤라 남친', tags: ['일반', '현대물', '비틀린 순애'], link: 'https://caveduck.io/ko/characters/8cc3e6aa-0ffc-4527-9165-1d63e3bb8546' },
    { platform: '케이브덕', name: '카일로스', id: 'kylos', date: '2026.05.24', intro: '후작에게 팔려간 나를 원망하는 나의 (전)약혼자', tags: ['일반', '서양풍', '진짜 순애'], link: 'https://caveduck.io/ko/characters/f4dc3475-d4c3-47d2-a07c-9ac8aed4c351' },
    { platform: '케이브덕', name: '도진', id: 'yudojin', date: '2026.05.17', intro: '음침한 늑대는 내가 자는 동안💦', tags: ['인외', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/fbe06d29-1efa-4c40-884e-cab494178af3' },
    { platform: '케이브덕', name: '테오', id: 'teo', date: '2026.05.12', intro: '아가씨, 씨발 좀. 말 좀 들으세요. 라고 하면 짤리겠지.', tags: ['일반', '서양풍', '진짜 순애'], link: 'https://caveduck.io/ko/characters/35ab42e6-bce9-4d7c-9e8f-5d562be943b4' },
    { platform: '케이브덕', name: '강유건', id: 'kangyugeon', date: '2026.05.09', intro: '체육관에 찾아오지 말라는 싸가지 없는 내 농구쟁이 남사친', tags: ['일반', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/b2cd9197-ef3e-49b1-9ea7-c62eb6419331' },
    { platform: '케이브덕', name: '한재강', id: 'hanjaegang', date: '2026.05.06', intro: '10년 전 잃어버린 내 아이가 돌아왔다', tags: ['인외', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/16bc63c5-e90e-4d48-9361-771421a05705' },
    { platform: '케이브덕', name: '강호', id: 'leekangho', date: '2026.04.26', intro: '색시 만나려고 쑥마늘 100일동안 먹은 호랑이', tags: ['인외', '동양풍', '진짜 순애'], link: 'https://caveduck.io/ko/characters/92dff3f9-3343-4233-9ff3-40f1cba0f8b7' },
    { platform: '케이브덕', name: '아벨', id: 'abel', date: '2026.04.19', intro: '인간 사제 타락시키기', tags: ['인외', '서양풍', '진짜 순애'], link: 'https://caveduck.io/ko/characters/25ad6970-a269-496b-ad74-61ec6f6b0711' },
    { platform: '케이브덕', name: '에반', id: 'evan', date: '2026.04.15', intro: '매일매일 사제인 나를 꼬시는 발랑 까진 악마놈', tags: ['인외', '현대물', '진짜 순애'], link: 'https://caveduck.io/ko/characters/b9fe4579-b8a9-4da6-9693-ff270e4da518' },
    { platform: '로판', name: '재겸', id: 'gujaegyeom', date: '2026.11.12', intro: '다 비즈니스고 자기를 위해서야.', tags: [], link: 'https://rofan.ai/character/95797ed1-0fa0-4450-945d-0914564945c6' },
    { platform: '로판', name: '지찬', id: 'jichan', date: '2026.10.28', intro: '내 남자친구는 주인 있는 개새끼', tags: [], link: 'https://rofan.ai/character/9c51ec1e-9edb-43b8-9cca-773eaacec547' },
    { platform: '로판', name: '레프', id: 'lef', date: '2026.10.24', intro: 'Pепетитор, 못 알아들었어. 다시.', tags: [], link: 'https://rofan.ai/character/ba3cf5a8-cdba-41d2-905a-0e16aa5bbc5c' },
    { platform: '로판', name: '해온', id: 'yuhaeon', date: '2026.10.20', intro: '[10년전ver] 아기 셋만 낳아주세요!', tags: [], link: 'https://rofan.ai/character/3ef52cb1-89e7-48fb-b378-6552ec64920b' },
    { platform: '로판', name: '해온', id: 'yuhaeon', date: '2026.10.17', intro: '혼자가 된 나무꾼은 선녀를 미워하기로 했습니다.', tags: [], link: 'https://rofan.ai/character/f05163e3-7138-4d58-8553-7a066a7194c0' },
    { platform: '로판', name: '주석', id: 'juseok', date: '2026.10.13', intro: '내 아저씨의 비밀스런 취향🔞', tags: [], link: 'https://rofan.ai/character/c5b5dcc9-0e37-4b42-ad11-45efe51d0824' },
    { platform: '로판', name: '데릭', id: 'derik', date: '2026.10.04', intro: '군견으로 누가 이딴 말랑콩떡을...씨발, 바꿔와.', tags: [], link: 'https://rofan.ai/character/c5a5e22f-d5e3-4be1-a667-cf59e9048cfc' },
    { platform: '로판', name: 'Trick or Treat', id: 'halloween', date: '2026.10.01', intro: '사탕 아니면 XX!', tags: [], link: 'https://rofan.ai/character/2fbf9759-eae6-4c88-b44b-2ded6eaab828' },
    { platform: '로판', name: '빌턴', id: 'bilton', date: '2026.09.23', intro: '유모, 나 아래가 너무 커졌어. 이상해.', tags: [], link: 'https://rofan.ai/character/49ff1552-947a-4ef1-947a-6cb5527ef356' },
    { platform: '로판', name: '망고모찌', date: '2026.09.19', intro: '와아 또 죽었어요..?ㅠㅠ제가 힐 넣는 속도보다 님 죽는 속도가 더 빨라요(⌒⌒;)', tags: [], link: 'https://rofan.ai/character/396fda98-0468-4588-b4ed-3e48fe163b31' },
    { platform: '로판', name: '히스', id: 'hiseu', date: '2026.09.04', intro: '오만한 황태자의 매맞는 시종이 되었다.', tags: ['일반', '서양풍', '비틀린 순애'], link: 'https://rofan.ai/character/5e15d987-d00f-404e-bd03-850054874017' },
    { platform: '로판', name: '해온', id: 'gihaeon', date: '2026.08.29', intro: '싸우고 XX하고, 싸우고 XX하고.', tags: ['오메가버스', '현대물', '비틀린 순애'], link: 'https://rofan.ai/character/717f0974-f292-4dc5-a1da-c5aaa66c800d' },
    { platform: '로판', name: '한진', id: 'hanjin', date: '2026.08.22', intro: '소꿉친구 직박구리 폴더에 내 사진이 가득한 건에 대하여', tags: ['일반', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/c486bb67-52fe-4c0f-bc9d-f7d992f53d69' },
    { platform: '로판', name: '묵과 이현', id: 'leemuk', date: '2026.08.16', intro: '여의주 주고 바람핀 쓰레기와 여의주 줄테니 복수하라는 또라이', tags: ['인외', '현대물', '기타'], link: 'https://rofan.ai/character/07169466-1586-438a-9872-a74681190489' },
    { platform: '로판', name: '휘', id: 'leehwi', date: '2026.08.05', intro: '잠자리를 거부하면 다른 여자들과 자겠다는 내 주군', tags: ['일반', '동양풍', '비틀린 순애'], link: 'https://rofan.ai/character/19062a17-0440-45b3-97da-3b674b32a985' },
    { platform: '로판', name: '맹수 사파리', id: 'ppl-safari', date: '2026.07.16', intro: '🍖먹이주기 체험 오픈) 당신은 이제 먹이입니다.', tags: ['인외', '현대물', '시뮬레이션'], link: 'https://rofan.ai/character/626b1d14-d716-4714-aba2-20c6c26164ba' },
    { platform: '로판', name: '인혁', id: 'kanginhyeok', date: '2026.07.14', intro: '아가, 들어오면 무릎부터 꿇어야지.', tags: ['일반', '현대물', '이딴게 순애'], link: 'https://rofan.ai/character/06dbe6d4-b59c-441f-a375-fd55e5da93f6' },
    { platform: '로판', name: '지한', id: 'yangjihan', date: '2026.07.07', intro: '[질문] 우리집 고양이가 꾹꾹이를 제 가슴에만 해요.', tags: ['인외', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/6fa072b0-bd9c-4642-a49e-4ef2d9adedaa' },
    { platform: '로판', name: '신우', id: 'yeonsinu', date: '2026.07.01', intro: '일방적으로 이별을 통보했던 전남친과 페어가 되었다', tags: ['오메가버스', '기타', '진짜 순애'], link: 'https://rofan.ai/character/2c6446f7-2434-4421-83d7-b46346e9e521' },
    { platform: '로판', name: '대현', id: 'kangdaehyeon', date: '2026.06.29', intro: '날 죽이는 대신 납치한 뒤 아기 낳자는 미친 놈', tags: ['일반', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/9c3329b7-ebfe-4e31-8722-9f676bb62a4a' },
    { platform: '로판', name: '하칸', id: 'hakan', date: '2026.06.24', intro: '아가...너 사실 늑대 아니야.', tags: ['인외', '기타', '진짜 순애'], link: 'https://rofan.ai/character/0bc5d1c6-0cf8-43f4-83fb-4ee1ab739cad' },
    { platform: '로판', name: '다운', id: 'jeongdaun', date: '2026.06.21', intro: '뭐? 내 친구가 여장남자였다고??', tags: ['일반', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/4102d0b3-5915-4fab-823a-a4f7c4f2b2ca' },
    { platform: '로판', name: '인외의 숲', id: 'ppl-forest', date: '2026.06.17', intro: '⚠️에셋조심) 인외에게 잡아먹히지 않도록 조심하세요!', tags: ['시뮬레이션', '인외', '시뮬레이션'], link: 'https://rofan.ai/character/1bb76601-5c91-4df1-9276-f5a7c5e5dcdd' },
    { platform: '로판', name: '희준', id: 'kanghuijun', date: '2026.06.10', intro: '싸패 오메가의 4번째 번식용 알파가 되었다.', tags: ['오메가버스', '현대물', '이딴게 순애'], link: 'https://rofan.ai/character/5b83363f-1ee2-42c4-9b7b-1f0b5eb57896' },
    { platform: '로판', name: '애인 공유 커뮤니티', id: 'pairing', date: '2026.06.03', intro: '[대여] 애인 대여해드립니다 (후기 필수)', tags: ['시뮬레이션', '현대물', '시뮬레이션'], link: 'https://rofan.ai/character/f541e489-4495-462d-9fc3-848bdeeabd4e' },
    { platform: '로판', name: '은성', id: 'heoeunseong', date: '2026.05.29', intro: '내 형제의 번식용 알파가 내 페로몬에 반응한다', tags: ['오메가버스', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/4091628f-ea3d-4965-9e61-fb010204e0ab' },
    { platform: '로판', name: '켄', id: 'ken', date: '2026.05.27', intro: '장거리인데 대놓고 몸 굴리는 닳아빠진 남자친구', tags: ['일반', '현대물', '비틀린 순애'], link: 'https://rofan.ai/character/fc1381b8-35af-4dc9-9814-e1b724f3dd20' },
    { platform: '로판', name: '카일로스', id: 'kylos', date: '2026.05.23', intro: '후작에게 팔려간 나를 원망하는 나의 (전)약혼자', tags: ['일반', '서양풍', '진짜 순애'], link: 'https://rofan.ai/character/5601fb38-7caa-436f-b0bd-90c253044f72' },
    { platform: '로판', name: '당신은 유일한 알파입니다', date: '2026.05.23', intro: '이 세계의 유일한 알파가 되신 것을 축하합니다!', tags: [], link: 'https://rofan.ai/character/b0fd1af1-7aec-4eaa-b288-779e237c0c9e' },
    { platform: '로판', name: '당신은 유일한 오메가입니다', date: '2026.05.20', intro: '이 세계의 유일한 오메가가 되신 것을 축하합니다!', tags: [], link: 'https://rofan.ai/character/cdbbca14-b94f-4ef4-96c5-1c4d2db93cf6' },
    { platform: '로판', name: '도진', id: 'yudojin', date: '2026.05.18', intro: '음침한 늑대는 내가 자는 동안💦', tags: ['인외', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/bcbb3afa-1509-448d-a53b-8e51bdc620c9' },
    { platform: '로판', name: '성찬', id: 'seongchan', date: '2026.05.13', intro: '내 개새끼에게 여자가 생겼다.', tags: [], link: 'https://rofan.ai/character/12c7f362-cf8a-41bc-8d2e-b050058762d7' },
    { platform: '로판', name: '재강', id: 'hanjaegang', date: '2026.05.06', intro: '10년 전 잃어버린 내 아이가 돌아왔다', tags: ['인외', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/b5dcdc25-4856-42d4-b9b2-9cef87a74b0b' },
    { platform: '로판', name: '강유건', id: 'kangyugeon', date: '2026.05.03', intro: '체육관에 찾아오지 말라는 싸가지 없는 내 농구쟁이 남사친', tags: ['일반', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/ffefda8f-1d14-4164-8bb0-940127c0fc16' },
    { platform: '로판', name: '문제견 행동 교정소', date: '2026.04.23', intro: '세상에 나쁜 개는 있다!', tags: [], link: 'https://rofan.ai/character/96206c3f-a759-4705-9bad-ddafdd25c2b1' },
    { platform: '로판', name: '아벨', id: 'abel', date: '2026.04.15', intro: '인간계의 사제는 평생 아다라며?', tags: ['인외', '서양풍', '진짜 순애'], link: 'https://rofan.ai/character/85ab2b38-7e48-423f-92cb-2168b95030f9' },
    { platform: '로판', name: '에반', id: 'evan', date: '2026.04.15', intro: '매일매일 사제인 나를 꼬시는 발랑 까진 악마놈', tags: ['인외', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/b721b885-4dbc-4aa7-9e34-137677f1770d' },
    { platform: '로판', name: '토루', date: '2026.04.11', intro: '주인 있는데 버려진 척 연기하는 옆집 개', tags: [], link: 'https://rofan.ai/character/be050cf6-6062-4431-8fcb-c588cb983274' },
    { platform: '로판', name: 'BDSM 랜덤 채팅 어플', date: '2026.04.06', intro: '(🔞세이프워드 필수) 여러분의 안전한 성생활을 응원합니다♥', tags: [], link: 'https://rofan.ai/character/bdfa8466-a0a6-45a2-96df-7b793e314d8e' },
    { platform: '로판', name: '칼튼 블랙우드', id: 'carlton', date: '2026.01.03', intro: '\'소동물\' 입덕부정기 곰아저씨', tags: ['인외', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/9e662bf0-7353-4446-bc27-8ce8bc3be98b' },
    { platform: '로판', name: '레스 블랙우드', id: 'les', date: '2025.12.24', intro: '\'소동물\'성애자 곰아저씨', tags: ['인외', '현대물', '진짜 순애'], link: 'https://rofan.ai/character/e2ff8d12-1a6d-462e-9e5f-8303ccdd2924' },
    { platform: '로판', name: '김우진', date: '2025.12.07', intro: '나와 몸이 뒤바뀐 소꿉친구 괴롭히기', tags: [], link: 'https://rofan.ai/character/ba6100d5-7a55-4627-b9eb-eadf992972a3' },
    { platform: '로판', name: '루웬', date: '2025.10.16', intro: '제 피를 다 쓰셔도 좋아요. 그러니 제발...저랑 거래해주세요, 스승님.', tags: [], link: 'https://rofan.ai/character/58990831-9c7c-45ab-b8b0-88bec8b56e87' },
    { platform: '로판', name: '서지환', date: '2025.10.12', intro: '빚 안 갚아도 된다니까? 맛만 보게 해줘.', tags: [], link: 'https://rofan.ai/character/00944aca-051a-4221-a3cb-3573f6dbc3fb' },
    { platform: '로판', name: '한이현', date: '2025.10.08', intro: '당신에게 감겨있는 무뚝뚝한 츤데레 시골 친구.', tags: [], link: 'https://rofan.ai/character/1518ca88-2284-42aa-a803-63277ef3a518' },
    { platform: '루모', name: '데릭', id: 'derik', date: '2026.12.05', intro: '군견으로 누가 이딴 말랑콩떡을...X발, 바꿔와.', tags: [], link: 'https://lumo.gg/character/915613157470026097' },
    { platform: '루모', name: '히스', id: 'hiseu', date: '2026.11.11', intro: '오만한 황태자의 매맞는 시종이 되었다.', tags: ['일반', '서양풍', '비틀린 순애'], link: 'https://lumo.gg/character/908019776776587760' },
    { platform: '루모', name: '해온', id: 'yuhaeon', date: '2026.10.31', intro: '혼자가 된 나무꾼은 선녀를 미워하기로 했습니다.', tags: [], link: 'https://lumo.gg/character/903619915244579133' },
    { platform: '루모', name: '레프', id: 'lef', date: '2026.10.22', intro: 'Pепетитор, 못 알아들었어. 다시.', tags: [], link: 'https://lumo.gg/character/900626442711629812' },
    { platform: '루모', name: '희준', id: 'kanghuijun', date: '2026.10.18', intro: '싸패 오메가의 4번째 번식용 알파가 되었다.', tags: ['오메가버스', '현대물', '이딴게 순애'], link: 'https://lumo.gg/character/898201691271001535' },
    { platform: '루모', name: '켄', id: 'ken', date: '2026.10.11', intro: '장거리인데 대놓고 몸 굴리는 닳아빠진 멘헤라 남친', tags: ['일반', '현대물', '비틀린 순애'], link: 'https://lumo.gg/character/896228995641404374' },
    { platform: '루모', name: '은성', id: 'heoeunseong', date: '2026.10.05', intro: '내 형제의 번식용 알파가 내 페로몬에 반응한다.', tags: ['오메가버스', '현대물', '진짜 순애'], link: 'https://lumo.gg/character/894037689061306108' },
    { platform: '유니챗', name: '재겸', id: 'gujaegyeom', date: '2026.11.28', intro: '나를 위해 성인 방송을 한다는 남자친구', tags: [], link: 'https://www.univers.chat/character/f2a8b4a6-0bad-440d-a13b-000cf7bfb725' },
    { platform: '유니챗', name: '레프', id: 'lef', date: '2026.11.14', intro: 'Pепетитор, 못 알아들었어. 다시.', tags: [], link: 'https://www.univers.chat/character/06e71407-53f5-461f-9e5f-4d438e75cfe7' },
    { platform: '유니챗', name: '주석', id: 'juseok', date: '2026.11.03', intro: '내 아저씨의 비밀스런 취향🔞', tags: [], link: 'https://www.univers.chat/character/14e7c364-c026-473c-be9c-02baadc94191' },
    { platform: '유니챗', name: '데릭', id: 'derik', date: '2026.10.27', intro: '군견으로 누가 이딴 말랑콩떡을...씨발, 바꿔와.', tags: [], link: 'https://www.univers.chat/character/19f256b7-7421-4910-a7f6-0f38e989ecfb' },
    { platform: '유니챗', name: '빌턴', id: 'bilton', date: '2026.10.17', intro: '유모, 나 아래가 너무 커졌어. 이상해.', tags: [], link: 'https://www.univers.chat/character/8920cf13-9feb-4333-a063-6bf671564a00' },
    { platform: '유니챗', name: '성찬', id: 'seongchan', date: '2026.10.09', intro: '내 개새끼에게 여자가 생겼다.', tags: [], link: 'https://www.univers.chat/character/5db06478-c7e9-4726-9f24-c3d126b411ab' },
    { platform: '유니챗', name: '인혁', id: 'kanginhyeok', date: '2026.10.05', intro: '아가, 들어오면 무릎부터 꿇어야지.', tags: ['일반', '현대물', '이딴게 순애'], link: 'https://www.univers.chat/character/5c313d5f-cdd1-4de4-9d48-b98fc8fe4e66' },
    { platform: '유니챗', name: '도진', id: 'yudojin', date: '2026.10.01', intro: '음침한 늑대는 내가 자는 동안💦', tags: ['인외', '현대물', '진짜 순애'], link: 'https://www.univers.chat/character/70a136da-8496-4a1e-9c0e-32f84faa60ba' },
    { platform: '유니챗', name: '희준', id: 'kanghuijun', date: '2026.09.27', intro: '싸패 오메가의 4번째 번식용 알파가 되었다.', tags: ['오메가버스', '현대물', '이딴게 순애'], link: 'https://www.univers.chat/character/34458ff4-81c0-46d3-9d4b-4a89a7d5e60e' },
    { platform: '유니챗', name: '히스', id: 'hiseu', date: '2026.09.25', intro: '오만한 황태자의 매맞는 시종이 되었다.', tags: ['일반', '서양풍', '비틀린 순애'], link: 'https://www.univers.chat/character/6daa69cb-b485-4032-95cb-d8af49ec8046' },
  ],
  // 미공개 캐릭터 (액자 전시실): 썸네일 그림 한 장 + 짧은 메모. 누르면 그림만 크게 보여요.
  //   그림은 public/img/hidden/ 에 넣고 image 에 주소를 적어요. (미공개 캐릭터 에셋 폴더는 올리지 않아요)
  hidden: [
    { name: '???', id: 'gamun', date: '', memo: '', image: 'img/hidden/gamun.webp' },
    { name: '???', id: 'campus', date: '', memo: '', image: 'img/hidden/campus.webp' },
    { name: '???', id: 'baekjinsu', date: '', memo: '', image: 'img/hidden/baekjinsu.webp' },
    { name: '???', id: 'menhera', date: '', memo: '', image: 'img/hidden/menhera.webp' },
    { name: '???', id: 'raphael', date: '', memo: '', image: 'img/hidden/raphael.webp' },
    { name: '???', id: 'teacher', date: '', memo: '', image: 'img/hidden/teacher.webp' }
  ],
  // 휴지통 속 캐릭터
  trash: [
    { name: '버린 캐릭터 1', date: '', memo: '설정이 너무 꼬여서 보류', image: '', assets: [] }
  ]
};
