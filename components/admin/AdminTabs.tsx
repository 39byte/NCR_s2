"use client";

import { useState } from "react";
import { InventoryItem, Rental, STAFF_LIST } from "@/lib/types";
import {
  approveRentalAction,
  rejectRentalAction,
  restoreRentalAction,
  completeRentalAction,
  changePasswordAction,
} from "@/lib/actions";
import InventoryEditor from "./InventoryEditor";

const TABS = ["승인 대기", "진행 중 대여", "전체 이력", "장비 목록", "설정"] as const;

export default function AdminTabs({
  rentals,
  inventory,
  currentPassword,
}: {
  rentals: Rental[];
  inventory: InventoryItem[];
  currentPassword: string;
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("승인 대기");
  const pending = rentals.filter((r) => r.상태 === "대기");
  const ongoing = rentals.filter((r) => r.상태 === "확정");

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-5 border-b" style={{ borderColor: "var(--border-color)" }}>
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className="px-3 py-2 text-sm font-medium -mb-px border-b-2"
            style={{
              borderColor: tab === t ? "var(--main-brand-color)" : "transparent",
              opacity: tab === t ? 1 : 0.6,
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "승인 대기" && <PendingPanel items={pending} />}
      {tab === "진행 중 대여" && <OngoingPanel items={ongoing} />}
      {tab === "전체 이력" && <HistoryPanel items={rentals} />}
      {tab === "장비 목록" && <InventoryEditor initial={inventory} />}
      {tab === "설정" && <SettingsPanel currentPassword={currentPassword} />}
    </div>
  );
}

/* ── 탭 ① 승인 대기 ───────────────────────────────── */
function PendingPanel({ items }: { items: Rental[] }) {
  if (items.length === 0) return <p className="text-sm opacity-70">새로운 대여 신청이 없습니다.</p>;
  return (
    <div className="space-y-3">
      {items.map((r) => (
        <details key={r.id} className="card p-4">
          <summary className="cursor-pointer font-medium">
            신청: {r.신청자} - {r.장비명}
          </summary>
          <div className="mt-3 space-y-2 text-sm">
            <p><b>기간:</b> {r.대여시작일} ~ {r.반납예정일}</p>
            <p><b>연락처:</b> {r.연락처} &nbsp; <b>대면시간:</b> {r.대면시간}</p>
            <p><b>액세서리:</b> {r.액세서리} &nbsp; <b>요청사항:</b> {r.추가요청}</p>
            <p><b>신청일시:</b> {r.신청일시}</p>
            <form className="space-y-2 mt-2">
              <input type="hidden" name="id" value={r.id} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select name="staff" className="field" defaultValue={STAFF_LIST[0]}>
                  {STAFF_LIST.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <input name="remarks" className="field" placeholder="상세 비고 (집행부용)" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button formAction={approveRentalAction} className="btn-brand">✅ 승인(확정)</button>
                <button formAction={rejectRentalAction} className="btn-brand">❌ 반려(거절)</button>
              </div>
            </form>
          </div>
        </details>
      ))}
    </div>
  );
}

/* ── 탭 ② 진행 중 대여 ────────────────────────────── */
function dDay(returnDate: string): { label: string; urgent: boolean } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(returnDate);
  target.setHours(0, 0, 0, 0);
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  const label = diff > 0 ? `D-${diff}` : diff === 0 ? "D-day" : `D+${Math.abs(diff)}`;
  return { label, urgent: diff <= 1 };
}

function OngoingPanel({ items }: { items: Rental[] }) {
  if (items.length === 0) return <p className="text-sm opacity-70">현재 대여 중인 장비가 없습니다.</p>;
  return (
    <div className="space-y-3">
      {items.map((r) => {
        const dd = dDay(r.반납예정일);
        return (
          <details key={r.id} className="card p-4">
            <summary className="cursor-pointer font-medium">
              {r.신청자} | {r.장비명} | {r.대여시작일} ~ {r.반납예정일}{" "}
              <span style={{ color: dd.urgent ? "#FF5252" : "var(--text-color)" }}>({dd.label})</span>
            </summary>
            <div className="mt-3 space-y-2 text-sm">
              <p><b>연락처:</b> {r.연락처} &nbsp; <b>담당자:</b> {r.담당자}</p>
              <p><b>대면시간:</b> {r.대면시간}</p>
              <p><b>액세서리:</b> {r.액세서리} &nbsp; <b>요청사항:</b> {r.추가요청}</p>
              <p><b>비고:</b> {r.비고 || "(없음)"}</p>
              <form className="space-y-2 mt-2">
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="staff" value={r.담당자} />
                <input name="remarks" className="field" defaultValue={r.비고 ?? ""} placeholder="비고 수정" />
                <div className="grid grid-cols-2 gap-2">
                  <button formAction={restoreRentalAction} className="btn-brand">대기 복원</button>
                  <button formAction={completeRentalAction} className="btn-brand">반납 완료</button>
                </div>
              </form>
            </div>
          </details>
        );
      })}
    </div>
  );
}

/* ── 탭 ③ 전체 이력 ───────────────────────────────── */
function HistoryPanel({ items }: { items: Rental[] }) {
  const cols: (keyof Rental)[] = [
    "id", "신청자", "연락처", "장비명", "대여시작일", "반납예정일",
    "대면시간", "담당자", "상태", "비고", "실제반납일", "액세서리", "추가요청", "신청일시",
  ];
  return (
    <div className="overflow-x-auto">
      <table className="text-xs border-collapse w-full">
        <thead>
          <tr>
            {cols.map((c) => (
              <th key={c} className="border px-2 py-1 text-left whitespace-nowrap" style={{ borderColor: "var(--border-color)", background: "var(--calendar-header-bg)" }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((r) => (
            <tr key={r.id}>
              {cols.map((c) => (
                <td key={c} className="border px-2 py-1 whitespace-nowrap" style={{ borderColor: "var(--border-color)" }}>
                  {String(r[c] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── 탭 ⑤ 설정 ────────────────────────────────────── */
function SettingsPanel({ currentPassword }: { currentPassword: string }) {
  return (
    <div className="card p-5 max-w-sm space-y-3">
      <h2 className="text-lg font-bold">시스템 설정</h2>
      <form action={changePasswordAction} className="space-y-3">
        <div>
          <label className="block text-sm mb-1">새 관리자 비밀번호</label>
          <input name="password" className="field" defaultValue={currentPassword} required />
        </div>
        <button type="submit" className="btn-brand w-full">비밀번호 변경 저장</button>
      </form>
    </div>
  );
}
