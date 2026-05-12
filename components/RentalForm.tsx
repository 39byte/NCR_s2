"use client";

import { useEffect, useMemo, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { InventoryItem, ACCESSORY_ITEMS } from "@/lib/types";
import { submitRentalAction, SubmitState } from "@/lib/actions";

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function addDaysISO(iso: string, n: number) {
  const d = new Date(iso);
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const norm = (s: unknown) => String(s ?? "").trim();

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-brand w-full" disabled={disabled || pending}>
      {pending ? "제출 중…" : "신청서 제출하기"}
    </button>
  );
}

export default function RentalForm({ inventory }: { inventory: InventoryItem[] }) {
  const [state, formAction] = useFormState<SubmitState, FormData>(submitRentalAction, {});

  const [category, setCategory] = useState("");
  const [bodyModel, setBodyModel] = useState("");
  const [lensModel, setLensModel] = useState("");
  const [startDate, setStartDate] = useState(todayISO());
  const [endDate, setEndDate] = useState(todayISO());

  // 제출 성공 시 폼 리셋
  useEffect(() => {
    if (state.ok) {
      setCategory("");
      setBodyModel("");
      setLensModel("");
      // 입력 필드는 form.reset 으로 처리하기 어려우므로 key 리마운트 대신 안내만.
    }
  }, [state.ok]);

  const bodies = useMemo(() => inventory.filter((i) => norm(i.구분) === "Body"), [inventory]);
  const lensesAll = useMemo(
    () => inventory.filter((i) => norm(i.구분) === "Lens" && norm(i.상태) === "대여가능"),
    [inventory]
  );

  const categories = useMemo(() => {
    const set = new Set(
      bodies.map((b) => norm(b.카테고리).replace("DSLR(크롭)", "DSLR (크롭)")).filter(Boolean)
    );
    return [...set].sort();
  }, [bodies]);

  const bodyModels = useMemo(
    () =>
      bodies.filter(
        (b) => norm(b.카테고리).replace("DSLR(크롭)", "DSLR (크롭)") === category
      ),
    [bodies, category]
  );

  const selectedBody = useMemo(
    () => bodyModels.find((b) => norm(b.모델명) === bodyModel) ?? null,
    [bodyModels, bodyModel]
  );
  const bodyIsFF = selectedBody ? norm(selectedBody.규격) === "FF" : false;

  const lenses = useMemo(() => {
    if (!selectedBody) return lensesAll;
    const brand = norm(selectedBody.브랜드);
    const compat = brand === "Canon" ? ["Canon", "Tamron"] : [brand];
    let arr = lensesAll.filter((l) => compat.includes(norm(l.브랜드)));
    if (bodyIsFF) arr = arr.filter((l) => norm(l.규격) === "FF");
    return arr;
  }, [lensesAll, selectedBody, bodyIsFF]);

  // 바디·렌즈 둘 다 미선택이면 제출 불가
  const canSubmit = Boolean(bodyModel) || Boolean(lensModel);

  if (inventory.length === 0) {
    return (
      <p className="card p-4 text-sm">현재 대여 가능한 장비 목록을 불러올 수 없습니다.</p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      {/* (1) 장비 선택 */}
      <div>
        <label className="block text-sm mb-1">1. 카메라 카테고리</label>
        <select
          className="field"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setBodyModel("");
            setLensModel("");
          }}
        >
          <option value="">선택 안 함</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm mb-1">2. 카메라 모델</label>
        <select
          className="field"
          value={bodyModel}
          name="body"
          disabled={!category}
          onChange={(e) => {
            setBodyModel(e.target.value);
            setLensModel("");
          }}
        >
          <option value="">바디 미선택 시 렌즈만 대여 가능</option>
          {bodyModels.map((b, i) => (
            <option key={i} value={norm(b.모델명)}>
              [{norm(b.브랜드)}] {norm(b.모델명)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm mb-1">3. 렌즈 모델</label>
        <select
          className="field"
          value={lensModel}
          name="lens"
          onChange={(e) => setLensModel(e.target.value)}
        >
          <option value="">선택 안 함</option>
          {lenses.map((l, i) => (
            <option key={i} value={norm(l.모델명)}>
              [{norm(l.브랜드)}] {norm(l.모델명)}
            </option>
          ))}
        </select>
        {bodyIsFF && (
          <p className="text-xs opacity-70 mt-1">
            풀프레임(FF) 바디는 FF 전용 렌즈만 신청 가능합니다.
          </p>
        )}
      </div>

      {/* (2) 액세서리 / 요청사항 */}
      <div>
        <div className="text-sm mb-1">엑세서리 추가 (선택)</div>
        <div className="grid grid-cols-2 gap-2">
          {ACCESSORY_ITEMS.map((a) => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="accessories" value={a} />
              {a}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-sm mb-1">추가 요청사항 (선택)</label>
        <input className="field" name="extra" placeholder="추가 요청사항을 입력해주세요" />
      </div>

      {/* (3) 예약 상세 */}
      <div className="card p-4 space-y-3" style={{ boxShadow: "none" }}>
        <div>
          <label className="block text-sm mb-1">이름</label>
          <input className="field" name="name" placeholder="이름을 입력해 주세요" required />
        </div>
        <div>
          <label className="block text-sm mb-1">연락처</label>
          <input className="field" name="contact" placeholder="010-XXXX-XXXX" required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">대여예정일</label>
            <input
              type="date"
              className="field"
              name="startDate"
              min={todayISO()}
              value={startDate}
              onChange={(e) => {
                const v = e.target.value;
                setStartDate(v);
                if (endDate < v || endDate > addDaysISO(v, 7)) setEndDate(v);
              }}
              required
            />
          </div>
          <div>
            <label className="block text-sm mb-1">반납예정일</label>
            <input
              type="date"
              className="field"
              name="endDate"
              min={startDate}
              max={addDaysISO(startDate, 7)}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm mb-1">대여 가능 시간 (단위: 시)</label>
            <input className="field" name="timeRent" placeholder="N~M" required />
          </div>
          <div>
            <label className="block text-sm mb-1">반납 가능 시간 (단위: 시)</label>
            <input className="field" name="timeReturn" placeholder="N~M" required />
          </div>
        </div>
      </div>

      {!canSubmit && (
        <p className="text-xs opacity-70">바디 또는 렌즈 중 최소 하나를 선택해야 제출할 수 있습니다.</p>
      )}
      {state.error && <p className="text-sm" style={{ color: "#FF5252" }}>⚠️ {state.error}</p>}
      {state.ok && (
        <p className="text-sm" style={{ color: "#4CAF50" }}>
          ✅ 대여 신청이 성공적으로 완료되었습니다! (목록 갱신됨)
        </p>
      )}

      <SubmitButton disabled={!canSubmit} />
    </form>
  );
}
