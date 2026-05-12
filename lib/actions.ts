"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  getAdminPassword,
  submitRental,
  hasRentalConflict,
  updateRentalStatus,
  updateSetting,
  upsertInventory,
  deleteInventory,
} from "./data";
import { InventoryItem, NewRental } from "./types";

// ── 인증 ───────────────────────────────────────────────
function assertAdmin() {
  if (cookies().get("admin_auth")?.value !== "1") {
    throw new Error("권한이 없습니다. 다시 로그인해 주세요.");
  }
}

export async function loginAction(_prev: unknown, formData: FormData) {
  const pwd = String(formData.get("password") ?? "");
  const real = await getAdminPassword();
  if (pwd !== real) return { error: "비밀번호가 올바르지 않습니다." };
  cookies().set("admin_auth", "1", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8, // 8시간
  });
  redirect("/admin");
}

export async function logoutAction() {
  cookies().delete("admin_auth");
  redirect("/admin");
}

// ── 부원: 신청서 제출 ─────────────────────────────────
export type SubmitState = { ok?: boolean; error?: string };

export async function submitRentalAction(
  _prev: SubmitState,
  formData: FormData
): Promise<SubmitState> {
  const name = String(formData.get("name") ?? "").trim();
  const contact = String(formData.get("contact") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim(); // 바디 모델명 or ""
  const lens = String(formData.get("lens") ?? "").trim(); // 렌즈 모델명 or ""
  const startDate = String(formData.get("startDate") ?? "");
  const endDate = String(formData.get("endDate") ?? "");
  const timeRent = String(formData.get("timeRent") ?? "").trim();
  const timeReturn = String(formData.get("timeReturn") ?? "").trim();
  const accessories = formData.getAll("accessories").map(String);
  const extra = String(formData.get("extra") ?? "").trim();

  if (!name || !contact) return { error: "성함과 연락처를 입력해 주세요." };
  if (!timeRent || !timeReturn)
    return { error: "대여 및 반납 가능 시간을 모두 입력해 주세요." };
  if (!body && !lens)
    return { error: "바디 또는 렌즈 중 최소 하나 이상의 물품을 선택해야 합니다." };
  if (!startDate || !endDate) return { error: "대여/반납 예정일을 선택해 주세요." };
  const sd = new Date(startDate);
  const ed = new Date(endDate);
  if (ed < sd) return { error: "반납예정일은 대여예정일 이후여야 합니다." };
  const diffDays = (ed.getTime() - sd.getTime()) / 86400000;
  if (diffDays > 7) return { error: "대여 기간은 최대 7일까지만 가능합니다." };

  if (body && (await hasRentalConflict(body, startDate, endDate)))
    return { error: `선택하신 바디(${body})는 해당 기간에 예약이 불가능합니다.` };
  if (lens && (await hasRentalConflict(lens, startDate, endDate)))
    return { error: `선택하신 렌즈(${lens})는 해당 기간에 예약이 불가능합니다.` };

  const now = new Date();
  const ts =
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;

  const rec: NewRental = {
    신청자: name,
    연락처: contact,
    장비명: `[${body || "바디없음"}] + [${lens || "선택 안 함"}]`,
    대여시작일: startDate,
    반납예정일: endDate,
    대면시간: `대여: ${timeRent} / 반납: ${timeReturn}`,
    담당자: "미지정",
    상태: "대기",
    비고: "",
    실제반납일: "",
    액세서리: accessories.length ? accessories.join(", ") : "없음",
    추가요청: extra || "없음",
    신청일시: ts,
  };

  try {
    await submitRental(rec);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/");
  return { ok: true };
}

// ── 집행부: 대여 상태 변경 ────────────────────────────
export async function approveRentalAction(formData: FormData) {
  assertAdmin();
  const id = Number(formData.get("id"));
  const staff = String(formData.get("staff") ?? "미지정");
  const remarks = String(formData.get("remarks") ?? "");
  await updateRentalStatus(id, { 상태: "확정", 담당자: staff, 비고: remarks });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function rejectRentalAction(formData: FormData) {
  assertAdmin();
  const id = Number(formData.get("id"));
  const staff = String(formData.get("staff") ?? "미지정");
  const remarks = String(formData.get("remarks") ?? "");
  await updateRentalStatus(id, {
    상태: "취소",
    담당자: staff,
    비고: `[반려] ${remarks}`.trim(),
  });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function restoreRentalAction(formData: FormData) {
  assertAdmin();
  const id = Number(formData.get("id"));
  const staff = String(formData.get("staff") ?? "미지정");
  const remarks = String(formData.get("remarks") ?? "");
  await updateRentalStatus(id, { 상태: "대기", 담당자: staff, 비고: remarks });
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function completeRentalAction(formData: FormData) {
  assertAdmin();
  const id = Number(formData.get("id"));
  const staff = String(formData.get("staff") ?? "미지정");
  const remarks = String(formData.get("remarks") ?? "");
  const now = new Date();
  const ts = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  await updateRentalStatus(id, {
    상태: "반납완료",
    담당자: staff,
    비고: remarks,
    실제반납일: ts,
  });
  revalidatePath("/admin");
  revalidatePath("/");
}

// ── 집행부: 장비/설정 ─────────────────────────────────
export async function saveInventoryAction(rows: InventoryItem[], deletedIds: number[]) {
  assertAdmin();
  await deleteInventory(deletedIds);
  await upsertInventory(rows);
  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true };
}

export async function changePasswordAction(formData: FormData) {
  assertAdmin();
  const next = String(formData.get("password") ?? "").trim();
  if (!next) throw new Error("비밀번호를 입력해 주세요.");
  await updateSetting("admin_password", next);
  revalidatePath("/admin");
}
