# CR_s2 진행 상황 (재개 앵커)

> 작업 재개 시 **이 파일 + `git log --oneline`** 만 읽으면 됨. PROJECT_SPEC.md 전체 재독 불필요.

## 스택
Next.js 15 (App Router) + TypeScript + Tailwind CSS + Supabase (@supabase/supabase-js, server-side).
원본 명세: `PROJECT_SPEC.md`. 기존 Streamlit 구현 참고용: `../camera_rental/{app.py,database.py,style.css,notifications.py}`.

## 핵심 요약 (명세 압축)
- 2개 화면: ① 부원용 `/` (캘린더 7 : 신청서 5 2단), ② 집행부 `/admin` (비밀번호 보호, 탭 5개: 승인대기/진행중/전체이력/장비목록/설정).
- DB 테이블: `Inventory`(구분,카테고리,브랜드,모델명,규격,상태), `Rentals`(id,신청자,연락처,장비명,대여시작일,반납예정일,대면시간,담당자,상태,비고,실제반납일,액세서리,추가요청,신청일시), `Settings`(key,value; admin_password 기본 1111).
- 상태 흐름: 대기 → 확정 → 반납완료 / 취소(반려). 캘린더엔 확정/대여중만 막대.
- 호환성 필터: 카테고리→바디→렌즈(같은 브랜드만, Canon은 Tamron 허용, 바디 FF면 FF 렌즈만). 바디·렌즈 최소 1개 필수.
- 중복예약 방지: 같은 장비 기간 겹치는 대기/확정/대여중 있으면 차단.
- 테마: 라이트/다크/시스템 3종.

## 단계 체크리스트
- [ ] 1. 프로젝트 스캐폴딩 (package.json, tsconfig, tailwind, next.config, app/layout)
- [ ] 2. Supabase 클라이언트 + 타입 정의 + SQL 스키마 파일(`supabase/schema.sql`)
- [ ] 3. 공통 레이아웃: 헤더(민트), 사이드바(테마/메뉴/새로고침/로그아웃), 푸터
- [ ] 4. 데이터 액세스 레이어 (lib/data.ts: inventory/rentals/settings CRUD + 캐싱)
- [ ] 5. 부원 페이지 - 캘린더 컴포넌트
- [ ] 6. 부원 페이지 - 신청서 (호환성 필터, 검증, 제출 server action)
- [ ] 7. 집행부 로그인 + 세션 (쿠키 기반)
- [ ] 8. 집행부 탭 ①승인대기 ②진행중(D-Day) ③전체이력 ④장비목록(editor) ⑤설정
- [ ] 9. 테마 토글 (CSS 변수), 다크모드 보정
- [ ] 10. README + 마무리, .env.example

## 다음 할 일
→ 단계 1 시작 (스캐폴딩)

## 메모
- (없음)
