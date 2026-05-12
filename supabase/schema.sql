-- 누리예 카메라 대여 시스템 — Supabase 스키마
-- Supabase SQL Editor 에서 실행하세요. (한글 컬럼명 사용)

create table if not exists "Inventory" (
  id bigint generated always as identity primary key,
  "구분" text,            -- 'Body' | 'Lens'
  "카테고리" text,
  "브랜드" text,
  "모델명" text,
  "규격" text,            -- 'FF' | '크롭' 등
  "상태" text             -- '대여가능' 등
);

create table if not exists "Rentals" (
  id bigint generated always as identity primary key,
  "신청자" text not null,
  "연락처" text not null,
  "장비명" text not null,
  "대여시작일" date not null,
  "반납예정일" date not null,
  "대면시간" text,
  "담당자" text default '미지정',
  "상태" text not null default '대기',   -- 대기 → 확정 → 반납완료 / 취소
  "비고" text,
  "실제반납일" text,
  "액세서리" text default '없음',
  "추가요청" text default '없음',
  "신청일시" text
);

create table if not exists "Settings" (
  key text primary key,
  value text
);

insert into "Settings" (key, value) values ('admin_password', '1111')
on conflict (key) do nothing;

-- 내부 도구이므로 RLS 미사용. (필요 시 활성화 후 정책 추가)
-- alter table "Inventory" enable row level security;
-- alter table "Rentals" enable row level security;
-- alter table "Settings" enable row level security;
