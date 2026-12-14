// ===== 사이트 내용은 여기서만 고치면 돼요 =====
// image: 이미지 주소 (R2에 올린 뒤 주소를 넣으면 돼요). 비워 두면 색 칸으로 보여요.
// assets: 미공개 에셋 이미지 주소 목록. 비워 두면 예시 칸이 나와요.
window.SITE = {
  title: '얼레벌레 작업실',
  postype: 'https://www.postype.com/@negrita',

  // ===== 방 꾸미기 =====
  // 색은 '#' + 6자리 코드로 적어요. (예: '#f4e6d1') 색 코드는 구글에 "color picker" 검색하면 고를 수 있어요.
  room: {
    wallPattern: 'wood',            // 벽지 무늬: 'wood'(나무 판자) / 'stripe'(세로 줄) / 'check'(체크) / 'dots'(물방울) / 'flower'(작은 꽃) / 'plain'(무늬 없음)
    wallColors: ['#6e4630', '#5f3c29'], // 벽지 바탕색 두 가지 (나무 판자·줄무늬·체크에 번갈아 쓰여요)
    wallImage: '',                   // 직접 고른 벽지 그림을 쓰고 싶으면 public/img/ 폴더에 올리고 'img/파일이름.jpg' 처럼 적어요 (비우면 위 무늬 사용)
    wallAccent: '#c9704f',           // 벽지 점·꽃 색
    floor: '#c38a58',                // 마룻바닥 색
    curtain: '#8c3f3a',              // 커튼 색
    windowFrame: '#5c3b26',          // 창틀 색
    beam: '#8a5a3b',                 // 벽 아래 걸레받이·나무 기둥 색
    sign: '#a8754b'                  // 위쪽 나무 간판 색
  },
  // 왼쪽 벽 액자에 넣을 그림 (public/img/ 폴더에 올리고 'img/파일이름.jpg'처럼 적어요. 비우면 빈 액자)
  frames: [
    'img/frame1.webp',   // 큰 액자
    'img/frame2.webp',   // 작은 액자 (위)
    'img/frame3.webp'    // 작은 액자 (아래)
  ],
  // 오른쪽 가구 위 액자 그림: [벽 선반 위 세운 액자, 서랍장 위 액자]
  shelfFrames: [
    'img/frame4.webp',
    'img/frame5.webp'
  ],
  // wip: 폴더 맨 위 '지금 작업 중' 배너. name 을 비우면 배너가 안 나와요.
  //   memo: 한두 줄 소개, date: 공개 예정일, image: 그림 주소, id: 캐릭터 id 를 적으면 그 캐릭터 그림을 쓰고 누르면 그 화면으로 가요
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
  // intro(한 줄 소개)·link(대화 링크)·tags 만 채우면 돼요. postype: 그 캐릭터 포스타입 글 주소 (성인 에셋 버튼이 여기로 가요) cover: '003.webp' 처럼 적으면 그 그림이 대표 이미지가 돼요.
  characters: [
    { platform: '크랙', name: '두현', id: 'duhyeon', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23798907' },
    { platform: '크랙', name: '차유정', id: 'chayujeong', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23554516' },
    { platform: '크랙', name: '우겸', id: 'ugyeom', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23562414' },
    { platform: '크랙', name: '이히스', id: 'ihis', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23583378' },
    { platform: '크랙', name: '허니팟', id: 'honeypot', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23611901' },
    { platform: '크랙', name: '캔디팟', id: 'candypot', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23681154' },
    { platform: '크랙', name: '산타마을', id: 'santa', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@negrita/post/23841478' },
    { platform: '크랙', name: '기강현', id: 'gigh', date: '', intro: '', tags: [], link: '' },
    { platform: '크랙', name: '임한진', id: 'hanjin', date: '2026.08.22', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23704157' },
    { platform: '크랙', name: '허은성', id: 'heoeunseong', date: '2026.05.29', intro: '', tags: ['오메가버스', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23733103' },
    { platform: '케이브덕', name: '빌턴', id: 'bilton', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23237992' },
    { platform: '케이브덕', name: '루카', id: 'luka', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23348776' },
    { platform: '케이브덕', name: '구재겸', id: 'gujaegyeom', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23624390' },
    { platform: '케이브덕', name: '전남친들의 사정', id: 'exes', date: '2026.09.16', intro: '', tags: ['일반', '현대물', '기타'], link: '' },
    { platform: '케이브덕', name: '히스', id: 'hiseu', date: '2026.09.02', intro: '', tags: ['일반', '서양풍', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23219714' },
    { platform: '케이브덕', name: '임한진', id: 'hanjin', date: '2026.08.22', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23704157' },
    { platform: '케이브덕', name: '유우', id: 'yuu', date: '2026.08.19', intro: '', tags: ['인외', '현대물', '진짜 순애', 'GL'], link: '' },
    { platform: '케이브덕', name: '이 묵/류이현', id: 'leemuk', date: '2026.08.16', intro: '', tags: ['인외', '현대물', '기타'], link: '' },
    { platform: '케이브덕', name: '이 휘(徽)', id: 'leehwi', date: '2026.08.05', intro: '', tags: ['일반', '동양풍', '비틀린 순애'], link: '' },
    { platform: '케이브덕', name: '류도희', id: 'ryudohui', date: '2026.08.03', intro: '', tags: ['일반', '현대물', '진짜 순애', 'GL'], link: '' },
    { platform: '케이브덕', name: '레나르트', id: 'lennart', date: '2026.07.29', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: 'Obsidian', id: 'obsidian', date: '2026.07.23', intro: '', tags: ['시뮬레이션', '현대물', '시뮬레이션'], link: '' },
    { platform: '케이브덕', name: '강인혁', id: 'kanginhyeok', date: '2026.07.14', intro: '', tags: ['일반', '현대물', '이딴게 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23317411' },
    { platform: '케이브덕', name: '양지한', id: 'yangjihan', date: '2026.07.08', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '백서린', id: 'baekseorin', date: '2026.06.28', intro: '', tags: ['센티넬버스', '기타', '진짜 순애', 'GL'], link: '' },
    { platform: '케이브덕', name: '강대현', id: 'kangdaehyeon', date: '2026.06.27', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '바엘', id: 'bael', date: '2026.06.19', intro: '', tags: ['인외', '현대물', '비틀린 순애'], link: '' },
    { platform: '케이브덕', name: '[팡팡랜드] 인외의 숲', id: 'ppl-forest', date: '2026.06.17', intro: '', tags: ['시뮬레이션', '인외', '시뮬레이션'], link: '' },
    { platform: '케이브덕', name: '강희준', id: 'kanghuijun', date: '2026.06.10', intro: '', tags: ['오메가버스', '현대물', '이딴게 순애'], link: '' },
    { platform: '케이브덕', name: '류재호', id: 'ryujaeho', date: '2026.06.06', intro: '', tags: ['인외', '일반', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '허은성', id: 'heoeunseong', date: '2026.05.29', intro: '', tags: ['오메가버스', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23733103' },
    { platform: '케이브덕', name: '켄', id: 'ken', date: '2026.05.26', intro: '', tags: ['일반', '현대물', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23362413' },
    { platform: '케이브덕', name: '테오', id: 'teo', date: '2026.05.25', intro: '', tags: ['일반', '서양풍', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '카일로스', id: 'kylos', date: '2026.05.23', intro: '', tags: ['일반', '서양풍', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '유도진', id: 'yudojin', date: '2026.05.18', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23305554' },
    { platform: '케이브덕', name: '한재강', id: 'hanjaegang', date: '2026.05.06', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '강유건', id: 'kangyugeon', date: '2026.05.03', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '이강호', id: 'leekangho', date: '2026.04.26', intro: '', tags: ['인외', '동양풍', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '아벨', id: 'abel', date: '2026.04.15', intro: '', tags: ['인외', '서양풍', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '에반', id: 'evan', date: '2026.04.15', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '케이브덕', name: '레스 블랙우드', id: 'les', date: '2025.12.24', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '빌턴', id: 'bilton', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23237992' },
    { platform: '로판', name: '할로윈', id: 'halloween', date: '', intro: '', tags: [], link: '' },
    { platform: '로판', name: '데릭', id: 'derik', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23325779' },
    { platform: '로판', name: '성찬', id: 'seongchan', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23359544' },
    { platform: '로판', name: '주석', id: 'juseok', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23390167' },
    { platform: '로판', name: '유해온', id: 'yuhaeon', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23419091' },
    { platform: '로판', name: '레프', id: 'lef', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23455793' },
    { platform: '로판', name: '지찬', id: 'jichan', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23493115' },
    { platform: '로판', name: '구재겸', id: 'gujaegyeom', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23624390' },
    { platform: '로판', name: '은우재', id: 'eunujae', date: '2026.09.19', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '히스', id: 'hiseu', date: '2026.09.02', intro: '', tags: ['일반', '서양풍', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23219714' },
    { platform: '로판', name: '기해온', id: 'gihaeon', date: '2026.08.29', intro: '', tags: ['오메가버스', '현대물', '비틀린 순애'], link: '' },
    { platform: '로판', name: '임한진', id: 'hanjin', date: '2026.08.22', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23704157' },
    { platform: '로판', name: '이 묵/류이현', id: 'leemuk', date: '2026.08.16', intro: '', tags: ['인외', '현대물', '기타'], link: '' },
    { platform: '로판', name: '이 휘(徽)', id: 'leehwi', date: '2026.08.05', intro: '', tags: ['일반', '동양풍', '비틀린 순애'], link: '' },
    { platform: '로판', name: '[팡팡랜드] 사파리', id: 'ppl-safari', date: '2026.07.17', intro: '', tags: ['인외', '현대물', '시뮬레이션'], link: '' },
    { platform: '로판', name: '강인혁', id: 'kanginhyeok', date: '2026.07.14', intro: '', tags: ['일반', '현대물', '이딴게 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23317411' },
    { platform: '로판', name: '양지한', id: 'yangjihan', date: '2026.07.08', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '연신우', id: 'yeonsinu', date: '2026.07.01', intro: '', tags: ['오메가버스', '기타', '진짜 순애'], link: '' },
    { platform: '로판', name: '강대현', id: 'kangdaehyeon', date: '2026.06.27', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '하칸', id: 'hakan', date: '2026.06.24', intro: '', tags: ['인외', '기타', '진짜 순애'], link: '' },
    { platform: '로판', name: '정다운', id: 'jeongdaun', date: '2026.06.22', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '[팡팡랜드] 인외의 숲', id: 'ppl-forest', date: '2026.06.17', intro: '', tags: ['시뮬레이션', '인외', '시뮬레이션'], link: '' },
    { platform: '로판', name: '강희준', id: 'kanghuijun', date: '2026.06.10', intro: '', tags: ['오메가버스', '현대물', '이딴게 순애'], link: '' },
    { platform: '로판', name: 'PAIRING(페어링)', id: 'pairing', date: '2026.06.03', intro: '', tags: ['시뮬레이션', '현대물', '시뮬레이션'], link: '' },
    { platform: '로판', name: '허은성', id: 'heoeunseong', date: '2026.05.29', intro: '', tags: ['오메가버스', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23733103' },
    { platform: '로판', name: '켄', id: 'ken', date: '2026.05.26', intro: '', tags: ['일반', '현대물', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23362413' },
    { platform: '로판', name: '카일로스', id: 'kylos', date: '2026.05.23', intro: '', tags: ['일반', '서양풍', '진짜 순애'], link: '' },
    { platform: '로판', name: '유도진', id: 'yudojin', date: '2026.05.18', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23305554' },
    { platform: '로판', name: '한재강', id: 'hanjaegang', date: '2026.05.06', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '강유건', id: 'kangyugeon', date: '2026.05.03', intro: '', tags: ['일반', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '아벨', id: 'abel', date: '2026.04.15', intro: '', tags: ['인외', '서양풍', '진짜 순애'], link: '' },
    { platform: '로판', name: '에반', id: 'evan', date: '2026.04.15', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '칼튼 블랙우드', id: 'carlton', date: '2026.01.03', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '로판', name: '레스 블랙우드', id: 'les', date: '2025.12.24', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '' },
    { platform: '루모', name: '데릭', id: 'derik', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23325779' },
    { platform: '루모', name: '유해온', id: 'yuhaeon', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23419091' },
    { platform: '루모', name: '레프', id: 'lef', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23455793' },
    { platform: '루모', name: '히스', id: 'hiseu', date: '2026.09.02', intro: '', tags: ['일반', '서양풍', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23219714' },
    { platform: '루모', name: '강희준', id: 'kanghuijun', date: '2026.06.10', intro: '', tags: ['오메가버스', '현대물', '이딴게 순애'], link: '' },
    { platform: '루모', name: '허은성', id: 'heoeunseong', date: '2026.05.29', intro: '', tags: ['오메가버스', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@negrita/post/23733103' },
    { platform: '루모', name: '켄', id: 'ken', date: '2026.05.26', intro: '', tags: ['일반', '현대물', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23362413' },
    { platform: '유니챗', name: '빌턴', id: 'bilton', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23237992' },
    { platform: '유니챗', name: '데릭', id: 'derik', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23325779' },
    { platform: '유니챗', name: '성찬', id: 'seongchan', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23359544' },
    { platform: '유니챗', name: '주석', id: 'juseok', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23390167' },
    { platform: '유니챗', name: '레프', id: 'lef', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23455793' },
    { platform: '유니챗', name: '구재겸', id: 'gujaegyeom', date: '', intro: '', tags: [], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23624390' },
    { platform: '유니챗', name: '히스', id: 'hiseu', date: '2026.09.02', intro: '', tags: ['일반', '서양풍', '비틀린 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23219714' },
    { platform: '유니챗', name: '강인혁', id: 'kanginhyeok', date: '2026.07.14', intro: '', tags: ['일반', '현대물', '이딴게 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23317411' },
    { platform: '유니챗', name: '유도진', id: 'yudojin', date: '2026.05.18', intro: '', tags: ['인외', '현대물', '진짜 순애'], link: '', postype: 'https://www.postype.com/@holly-wow-molly/post/23305554' },
  ],
  // 미공개 캐릭터 (액자 전시실): 그림 + 짧은 메모
  hidden: [
    { name: '가문의 막내', id: 'gamun', date: '', memo: '', image: '' },
    { name: '웬수와 아기와 나', id: 'wensu', date: '', memo: '', image: '' },
    { name: '이안', id: 'ian', date: '', memo: '', image: '' },
    { name: '캠퍼스', id: 'campus', date: '', memo: '', image: '' },
    { name: '하루', id: 'haru', date: '', memo: '', image: '' },
    { name: '백진수', id: 'baekjinsu', date: '', memo: '', image: '' },
    { name: '멘헤라', id: 'menhera', date: '', memo: '', image: '' },
    { name: '라파엘', id: 'raphael', date: '', memo: '', image: '' },
    { name: '선생님', id: 'teacher', date: '', memo: '', image: '' }
  ],
  // 휴지통 속 캐릭터
  trash: [
    { name: '버린 캐릭터 1', date: '', memo: '설정이 너무 꼬여서 보류', image: '', assets: [] }
  ]
};
