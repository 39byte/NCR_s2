# 기존 Supabase 데이터 마이그레이션 가이드

기존 Supabase 프로젝트에 저장돼 있는 `Inventory`(장비 목록), `Rentals`(대여 내역)을 **새 Supabase 프로젝트**로 옮기는 방법. 상황에 맞게 A / B / C 중 하나를 고르면 된다.

> 사전 준비: 새 프로젝트에 먼저 [`../supabase/schema.sql`](../supabase/schema.sql) 을 SQL Editor에서 실행해 테이블(`Inventory`, `Rentals`, `Settings`)을 생성해 둘 것.

---

## 방법 A. CSV로 내보내고 가져오기 (가장 간단, 권장)

### 기존 프로젝트에서 내보내기
1. 기존 프로젝트 → **Table Editor** → `Inventory` 선택.
2. 우측 상단 `…` / **Export → Export as CSV** → CSV 다운로드.
3. `Rentals` 도 동일하게 내보낸다.

### 새 프로젝트로 가져오기
1. 새 프로젝트에 `schema.sql` 적용(테이블 생성)이 끝났는지 확인.
2. **Table Editor** → `Inventory` → **Insert → Import data from CSV** → 다운받은 CSV 업로드 → 컬럼 매핑 확인 후 import.
3. `Rentals` 도 동일.

### `id` 컬럼 주의
`id` 는 `generated always as identity` 라 CSV에 `id` 값이 있으면 시퀀스가 어긋난다. 둘 중 하나로 처리:

- **id를 유지**하고 싶으면, 가져온 뒤 SQL Editor에서 시퀀스 재설정:
  ```sql
  select setval(pg_get_serial_sequence('"Rentals"','id'),  (select coalesce(max(id),1) from "Rentals"));
  select setval(pg_get_serial_sequence('"Inventory"','id'), (select coalesce(max(id),1) from "Inventory"));
  ```
- **id가 새로 매겨져도 되면** CSV에서 `id` 열을 빼고 import. (이 앱은 대여 건이 장비를 텍스트(`장비명`)로 저장하므로 FK 참조 깨질 일은 없다.)

---

## 방법 B. SQL로 직접 옮기기

데이터가 적으면 기존 프로젝트 SQL Editor에서 `select * from "Inventory";` / `select * from "Rentals";` 결과를 보고 새 프로젝트에 `insert` 문으로 옮겨도 된다. 양이 많으면 방법 A(CSV) 또는 C(pg_dump)가 편하다.

---

## 방법 C. `pg_dump` / `psql` 로 통째 복사 (CLI에 익숙하면 최고)

각 프로젝트의 연결 문자열: **Project Settings → Database → Connection string** 에서 확인.

```bash
# 1) 기존 DB에서 데이터만 덤프 (스키마 제외)
pg_dump "postgresql://postgres:[OLD_PW]@db.[OLD_REF].supabase.co:5432/postgres" \
  --data-only --table='"Inventory"' --table='"Rentals"' --table='"Settings"' \
  > data.sql

# 2) 새 DB에 schema.sql 적용 후, 데이터 주입
psql "postgresql://postgres:[NEW_PW]@db.[NEW_REF].supabase.co:5432/postgres" -f data.sql

# 3) 시퀀스 재설정
psql "postgresql://postgres:[NEW_PW]@db.[NEW_REF].supabase.co:5432/postgres" -c \
"select setval(pg_get_serial_sequence('\"Rentals\"','id'),  (select coalesce(max(id),1) from \"Rentals\"));
 select setval(pg_get_serial_sequence('\"Inventory\"','id'), (select coalesce(max(id),1) from \"Inventory\"));"
```

- `Settings` 는 기존 `admin_password` 를 그대로 가져오고 싶을 때만 `--table` 에 포함.
  schema.sql이 이미 `admin_password = '1111'` 을 넣어두므로, 충돌 시에는 import 후 수동으로 덮어쓴다(아래 참고).

---

## 추천 흐름 (요약)
1. 새 프로젝트에 `supabase/schema.sql` 실행.
2. **방법 A(CSV)** 로 `Inventory` → `Rentals` 순서로 import (`id` 포함 → 시퀀스 재설정).
3. 관리자 비밀번호를 기존 값으로 쓰려면 SQL Editor에서:
   ```sql
   update "Settings" set value = '기존비번' where key = 'admin_password';
   ```
4. `.env.local` 에 **새 프로젝트**의 `NEXT_PUBLIC_SUPABASE_URL` / `SUPABASE_KEY`(anon) 입력 → `npm run dev` 로 데이터가 보이는지 확인.

---

## 자주 나는 오류
| 증상 | 원인 / 해결 |
|---|---|
| import 후 새 신청 시 `duplicate key value violates unique constraint "..._pkey"` | `id` 시퀀스 미재설정 → 위 `setval(...)` 실행 |
| 컬럼 매핑이 안 맞음 / import 실패 | `schema.sql` 을 따옴표 포함 그대로 실행했는지 확인(한글 컬럼명) |
| 데이터가 앱에 안 보임 | `.env.local` 이 새 프로젝트 값인지, anon 키인지, RLS를 켰다면 정책이 있는지 확인 (기본 schema.sql은 RLS off) |
| `admin_password` 가 `1111` 로 보임 | `Settings` 를 안 옮겼거나 schema.sql 기본값 그대로 — 위 `update` 문으로 변경 |
