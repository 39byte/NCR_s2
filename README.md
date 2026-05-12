# 누리예 카메라 대여 시스템 (CR_s2)

동아리 카메라/렌즈 대여 신청·관리 웹앱. Streamlit 버전의 재구축(시즌2)으로, **Next.js 14 + TypeScript + Tailwind + Supabase** 스택입니다.

기능 명세 원문: [`PROJECT_SPEC.md`](./PROJECT_SPEC.md)

## 화면
- `/` — 부원용: 월간 대여 현황 캘린더 + 스마트 대여 신청서(호환성 자동 필터, 중복 예약 방지).
- `/admin` — 집행부용(비밀번호 보호): 승인 대기 / 진행 중 대여(D-Day) / 전체 이력 / 장비 목록 편집 / 설정.

## 설정 & 실행
1. Supabase 프로젝트 생성 후, SQL Editor 에서 [`supabase/schema.sql`](./supabase/schema.sql) 실행.
2. 환경변수 설정:
   ```bash
   cp .env.example .env.local
   # NEXT_PUBLIC_SUPABASE_URL, SUPABASE_KEY 채우기
   ```
3. 의존성 설치 & 실행:
   ```bash
   npm install
   npm run dev      # http://localhost:3000
   npm run build && npm start   # 프로덕션
   ```

## 배포
Vercel 권장. 환경변수 2개(`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_KEY`)를 프로젝트 설정에 등록하면 됩니다.

## 구조
```
app/
  layout.tsx           # 루트 레이아웃 + 테마 초기화 스크립트
  page.tsx             # 부원 페이지 (캘린더 + 신청서)
  admin/page.tsx       # 집행부 페이지 (로그인 / 대시보드)
  globals.css          # 테마 CSS 변수 + 컴포넌트 스타일
components/
  AppShell.tsx         # 헤더 / 사이드바(테마·메뉴·새로고침·로그아웃) / 푸터
  Calendar.tsx         # 월간 캘린더 (클라이언트, 월 이동)
  RentalForm.tsx       # 대여 신청서 (클라이언트, 호환성 필터 + 검증)
  admin/LoginForm.tsx
  admin/AdminTabs.tsx       # 탭 5개
  admin/InventoryEditor.tsx # 장비 목록 편집기
lib/
  types.ts             # DB 타입 + 상수(STAFF_LIST, 액세서리 등)
  supabase.ts          # 서버 전용 Supabase 클라이언트
  data.ts              # 데이터 액세스 + 비즈니스 로직(중복 검사 등)
  actions.ts           # 서버 액션 (로그인/제출/승인/반려/반납/장비저장/비번변경)
supabase/schema.sql    # DB 스키마
```

## 비고
- 인증은 단순 쿠키(`admin_auth`) 기반 — 내부 동아리 도구 수준의 보호.
- RLS 미사용 가정. 공개 배포 시 Supabase RLS + 정책 추가 권장.
- 캘린더에는 `확정`/`대여중` 상태만 막대로 표시. 중복 예약은 `대기/확정/대여중`이 기간 겹치면 차단.
