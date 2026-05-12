import { getSupabase } from "./supabase";
import {
  InventoryItem,
  Rental,
  NewRental,
  BLOCKING_STATUSES,
} from "./types";

// ── READ ───────────────────────────────────────────────
// Next.js 캐시: revalidate 300초. 쓰기 후 revalidatePath 로 무효화.

export async function getInventory(): Promise<InventoryItem[]> {
  const sb = getSupabase();
  const { data, error } = await sb.from("Inventory").select("*");
  if (error) {
    console.error("장비 목록 로드 오류:", error.message);
    return [];
  }
  // 컬럼명 공백 정리
  return (data ?? []).map((row: Record<string, unknown>) => {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) clean[k.trim()] = v;
    return clean as unknown as InventoryItem;
  });
}

export async function getRentals(): Promise<Rental[]> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("Rentals")
    .select("*")
    .order("id", { ascending: false });
  if (error) {
    console.error("대여 이력 로드 오류:", error.message);
    return [];
  }
  return (data ?? []) as Rental[];
}

export async function getSettings(): Promise<Record<string, string>> {
  const fallback = { admin_password: "1111" };
  try {
    const sb = getSupabase();
    const { data, error } = await sb.from("Settings").select("key, value");
    if (error || !data) return fallback;
    const map: Record<string, string> = {};
    for (const item of data) map[item.key] = item.value;
    return { ...fallback, ...map };
  } catch {
    return fallback;
  }
}

export async function getAdminPassword(): Promise<string> {
  const s = await getSettings();
  return s.admin_password ?? "1111";
}

// ── WRITE ──────────────────────────────────────────────

export async function submitRental(data: NewRental): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("Rentals").insert(data);
  if (error) throw new Error(`신청서 제출 실패: ${error.message}`);
}

export async function updateRentalStatus(
  id: number,
  patch: Partial<Pick<Rental, "상태" | "담당자" | "비고" | "실제반납일">>
): Promise<void> {
  const sb = getSupabase();
  const { error } = await sb.from("Rentals").update(patch).eq("id", id);
  if (error) throw new Error(`상태 업데이트 실패: ${error.message}`);
}

export async function updateSetting(key: string, value: string): Promise<void> {
  const sb = getSupabase();
  // 없으면 insert, 있으면 update
  const { error } = await sb.from("Settings").upsert({ key, value }, { onConflict: "key" });
  if (error) throw new Error(`설정 저장 실패: ${error.message}`);
}

export async function upsertInventory(rows: InventoryItem[]): Promise<void> {
  const sb = getSupabase();
  // 빈 값 -> null 정제
  const clean = rows.map((r) => {
    const o: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r)) {
      o[k] = v === "" || v === undefined ? null : v;
    }
    return o;
  });
  if (clean.length === 0) return;
  const { error } = await sb.from("Inventory").upsert(clean);
  if (error) throw new Error(`자산 업데이트 실패: ${error.message}`);
}

export async function deleteInventory(ids: number[]): Promise<void> {
  if (ids.length === 0) return;
  const sb = getSupabase();
  const { error } = await sb.from("Inventory").delete().in("id", ids);
  if (error) throw new Error(`자산 삭제 실패: ${error.message}`);
}

// ── 비즈니스 로직 ──────────────────────────────────────

/** 지정 기간에 해당 장비명이 이미 예약(대기/확정/대여중)되어 있는지 */
export async function hasRentalConflict(
  equipmentName: string,
  startDate: string,
  endDate: string
): Promise<boolean> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("Rentals")
    .select("대여시작일, 반납예정일")
    .ilike("장비명", `%${equipmentName}%`)
    .in("상태", BLOCKING_STATUSES);
  if (error || !data) return false;
  const rows = data as unknown as Array<{ 대여시작일: string; 반납예정일: string }>;
  const s = new Date(startDate);
  const e = new Date(endDate);
  return rows.some((row) => {
    const rs = new Date(row.대여시작일);
    const re = new Date(row.반납예정일);
    return s <= re && e >= rs;
  });
}
