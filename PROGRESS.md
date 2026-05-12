# CR_s2 진행 상황 (재개 앵커)

> 작업 재개 시 **이 파일 + `git log --oneline`** 만 읽으면 됨. PROJECT_SPEC.md 전체 재독 불필요.

## 스택
Next.js 14 (App Router) + TypeScript + Tailwind CSS v3 + Supabase (@supabase/supabase-js, 서버 전용).
원본 명세: `PROJECT_SPEC.md`. 기존 Streamlit 구현 참고: `../camera_rental/{app.py,database.py,style.css}`.

## 상태: 1차 구현 완료 ✅ (빌드 통과 `npm run build` OK, commit 4836143)

## 단계 체크리스트
- [x] 1. 스캐폴딩 (package.json, tsconfig, tailwind, next.config, postcss, .gitignore, .env.example)
- [x] 2. Supabase 클라이언트(`lib/supabase.ts`) + 타입(`lib/types.ts`) + SQL 스키마(`supabase/schema.sql`)
- [x] 3. 공통 레이아웃: `app/layout.tsx` + `components/AppShell.tsx`(헤더/사이드바/푸터/테마토글)
- [x] 4. 데이터 액세스 + 비즈니스 로직 `lib/data.ts`, 서버 액션 `lib/actions.ts`
- [x] 5. 부원 캘린더 `components/Calendar.tsx` (월 이동, 확정/대여중만 막대, 툴팁)
- [x] 6. 부원 신청서 `components/RentalForm.tsx` (호환성 필터, 검증, 제출 액션) + `app/page.tsx`
- [x] 7. 집행부 로그인 `components/admin/LoginForm.tsx` + 쿠키(`admin_auth`) + `app/admin/page.tsx`
- [x] 8. 집행부 탭 `components/admin/AdminTabs.tsx`(승인대기/진행중 D-Day/전체이력/설정) + `InventoryEditor.tsx`
- [x] 9. 테마 3종 CSS 변수 `app/globals.css` + 다크 보정
- [x] 10. README + .env.example

## 다음 할 일 (후속 / 선택)
- 실제 Supabase 연결 후 동작 검증 (스키마 실행 → .env.local → `npm run dev`)
- (선택) Discord 웹훅 알림 / 반납 임박 리마인더 모듈 — 명세 4장 확장 항목, 미구현
- (선택) 모바일 반응형 미세 조정, 사이드바 기본 동작(현재 토글식, 명세는 "기본 접힘"이라 OK)
- (선택) 신청서 제출 성공 시 입력 필드 완전 리셋 (현재 select만 리셋, text는 안내만)

## 메모
- git repo: `C:/Users/User` 가 상위 repo여서 CR_s2 내부에 별도 `git init` 함 (격리). 커밋은 이 로컬 repo에.
- supabase-js 타입 파서가 한글 컬럼 `.select("대여시작일, ...")` 추론 실패 → `lib/data.ts` 에서 `as unknown as [...]` 캐스팅으로 우회.
- tsconfig: `target: es2020` + `downlevelIteration: true` 필요 (Set 스프레드 때문).
