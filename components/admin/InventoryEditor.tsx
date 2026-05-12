"use client";

import { useState, useTransition } from "react";
import { InventoryItem } from "@/lib/types";
import { saveInventoryAction } from "@/lib/actions";

const FIELDS: { key: keyof InventoryItem; label: string }[] = [
  { key: "구분", label: "구분" },
  { key: "카테고리", label: "카테고리" },
  { key: "브랜드", label: "브랜드" },
  { key: "모델명", label: "모델명" },
  { key: "규격", label: "규격" },
  { key: "상태", label: "상태" },
];

type Row = InventoryItem & { _key: string };

let counter = 0;
const freshKey = () => `new-${counter++}`;

export default function InventoryEditor({ initial }: { initial: InventoryItem[] }) {
  const [rows, setRows] = useState<Row[]>(
    initial.map((r, i) => ({ ...r, _key: r.id != null ? `id-${r.id}` : `i-${i}` }))
  );
  const [deletedIds, setDeletedIds] = useState<number[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function update(key: string, field: keyof InventoryItem, value: string) {
    setRows((rs) => rs.map((r) => (r._key === key ? { ...r, [field]: value } : r)));
  }
  function addRow() {
    setRows((rs) => [
      ...rs,
      { 구분: "Body", 카테고리: "", 브랜드: "", 모델명: "", 규격: "", 상태: "대여가능", _key: freshKey() },
    ]);
  }
  function removeRow(key: string) {
    setRows((rs) => {
      const target = rs.find((r) => r._key === key);
      if (target?.id != null) setDeletedIds((d) => [...d, target.id as number]);
      return rs.filter((r) => r._key !== key);
    });
  }

  function save() {
    setMsg(null);
    startTransition(async () => {
      try {
        const payload: InventoryItem[] = rows.map(({ _key, ...rest }) => {
          void _key;
          // id 가 없는 신규 행은 id 필드 제외
          if (rest.id == null) {
            const { id, ...noId } = rest;
            void id;
            return noId as InventoryItem;
          }
          return rest;
        });
        await saveInventoryAction(payload, deletedIds);
        setDeletedIds([]);
        setMsg("✅ 자산 정보가 성공적으로 업데이트되었습니다.");
      } catch (e) {
        setMsg(`⚠️ ${(e as Error).message}`);
      }
    });
  }

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="text-sm border-collapse w-full">
          <thead>
            <tr>
              {FIELDS.map((f) => (
                <th key={f.key} className="border px-2 py-1 text-left" style={{ borderColor: "var(--border-color)", background: "var(--calendar-header-bg)" }}>
                  {f.label}
                </th>
              ))}
              <th className="border px-2 py-1" style={{ borderColor: "var(--border-color)", background: "var(--calendar-header-bg)" }}>삭제</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r._key}>
                {FIELDS.map((f) => (
                  <td key={f.key} className="border p-0" style={{ borderColor: "var(--border-color)" }}>
                    <input
                      className="w-full bg-transparent px-2 py-1 outline-none"
                      style={{ color: "var(--text-color)" }}
                      value={(r[f.key] as string) ?? ""}
                      onChange={(e) => update(r._key, f.key, e.target.value)}
                    />
                  </td>
                ))}
                <td className="border px-2 py-1 text-center" style={{ borderColor: "var(--border-color)" }}>
                  <button type="button" onClick={() => removeRow(r._key)} title="행 삭제">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex gap-2">
        <button type="button" className="btn-brand" onClick={addRow}>+ 행 추가</button>
        <button type="button" className="btn-brand" onClick={save} disabled={pending}>
          {pending ? "저장 중…" : "자산 데이터 저장"}
        </button>
      </div>
      {msg && <p className="text-sm">{msg}</p>}
    </div>
  );
}
