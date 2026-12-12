# 므엉의 3D 작업실 홈페이지

## 폴더 구성
- `public/index.html` : 홈페이지 본체 (3D 방, 메뉴, 갤러리, ASK)
- `public/site-data.js` : **사이트 내용 (캐릭터, 미공개, 휴지통, 플랫폼 링크)** ← 평소엔 이것만 고치면 돼요
- `public/models/` : 3D 가구 (KayKit, CC0 무료 에셋)
- `src/worker.js` : ASK 게시판 서버 (Cloudflare Workers)
- `wrangler.jsonc` : Cloudflare 설정 (게시판 저장소 D1 연결)

## 관리자 비밀번호
Cloudflare → Workers 및 Pages → workroom → 설정 → 변수 및 비밀 → 추가
→ 유형: 비밀(Secret) / 이름: `ADMIN_PASSWORD` / 값: 나만 아는 비밀번호

## 내용 고치기
GitHub에서 `public/site-data.js` 열기 → 연필(Edit) → 고치고 Commit → 1~2분 뒤 홈페이지에 자동 반영.

## 크레딧
3D 가구: KayKit Furniture Bits by Kay Lousberg (CC0) — www.kaylousberg.com
