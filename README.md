# 므엉의 3D 작업실 홈페이지

## 폴더 구성
- `index.html` : 홈페이지 본체 (3D 방, 메뉴, 갤러리, ASK)
- `site-data.js` : **사이트 내용 (캐릭터, 미공개, 휴지통, 플랫폼 링크)** ← 평소엔 이것만 고치면 돼요
- `models/` : 3D 가구 (KayKit, CC0 무료 에셋)
- `functions/` : ASK 게시판 서버 코드 (Cloudflare가 자동으로 실행)
- `schema.sql` : 게시판 저장소(D1) 처음 만들 때 한 번 실행하는 코드

## 처음 배포하기
1. **GitHub**: New repository → 이름 `workroom` → Public → Create
   → "uploading an existing file" 클릭 → 이 폴더 안의 파일·폴더를 전부 끌어다 놓기 → Commit changes
2. **Cloudflare Pages**: Workers & Pages → Create → Pages → Connect to Git
   → GitHub 연결 → `workroom` 선택
   → Framework preset: None / Build command: 비워 두기 / Build output directory: `/`
   → Save and Deploy → `프로젝트이름.pages.dev` 주소가 생겨요
3. **게시판 저장소(D1)**: Storage & Databases → D1 → Create → 이름 `workroom-db`
   → 만든 DB 열기 → Console → `schema.sql` 내용을 붙여 넣고 Execute
4. **연결**: Pages 프로젝트 → Settings → Bindings → Add → D1 database
   → Variable name `DB` → `workroom-db` 선택 → Save
5. **관리자 비밀번호**: Settings → Variables and Secrets → Add
   → Type: Secret / Name: `ADMIN_PASSWORD` / Value: 나만 아는 비밀번호 → Save
6. Deployments → 최신 배포 → Retry deployment (설정 반영)

※ Cloudflare 화면의 메뉴 이름은 조금씩 바뀔 수 있어요.

## 내용 고치기
GitHub에서 `site-data.js` 열기 → 연필(Edit) → 고치고 Commit → 1~2분 뒤 홈페이지에 자동 반영.

## 크레딧
3D 가구: KayKit Furniture Bits by Kay Lousberg (CC0) — www.kaylousberg.com
