"use client";

import { useMemo, useState } from "react";
import { Rental } from "@/lib/types";

const COLORS = ["#FF5252", "#448AFF", "#4CAF50", "#FFC107", "#9C27B0", "#00BCD4", "#E91E63"];
const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

function ymd(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** rentals: 이미 '확정'/'대여중'만 필터링되어 전달됨 */
export default function Calendar({
  rentals,
  isAdmin = false,
}: {
  rentals: Rental[];
  isAdmin?: boolean;
}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1); // 1-12
  const todayStr = ymd(now);

  // 월 단위 셀 구성 (일요일 시작)
  const cells = useMemo(() => {
    const first = new Date(year, month - 1, 1);
    const startPad = first.getDay(); // 0=일
    const daysInMonth = new Date(year, month, 0).getDate();
    const arr: (number | null)[] = [];
    for (let i = 0; i < startPad; i++) arr.push(null);
    for (let d = 1; d <= daysInMonth; d++) arr.push(d);
    while (arr.length % 7 !== 0) arr.push(null);
    return arr;
  }, [year, month]);

  // 해당 월에 걸치는 대여건만 미리 추림 (셀마다 전체 스캔 방지)
  const monthRentals = useMemo(() => {
    const monthStart = ymd(new Date(year, month - 1, 1));
    const monthEnd = ymd(new Date(year, month, 0));
    return rentals
      .filter((r) => r.대여시작일 <= monthEnd && r.반납예정일 >= monthStart)
      .map((r) => ({ ...r, _s: r.대여시작일, _e: r.반납예정일 }));
  }, [rentals, year, month]);

  function prevMonth() {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else setMonth((m) => m - 1);
  }
  function nextMonth() {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else setMonth((m) => m + 1);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <button className="btn-brand" onClick={prevMonth} aria-label="이전 달">
          ◀
        </button>
        <h3 className="text-xl font-bold text-center">
          {year}년 {month}월 대여 현황
        </h3>
        <button className="btn-brand" onClick={nextMonth} aria-label="다음 달">
          ▶
        </button>
      </div>

      <div className="calendar-container">
        <div className="calendar-grid">
          {WEEKDAYS.map((w) => (
            <div key={w} className="calendar-header">
              {w}
            </div>
          ))}
          {cells.map((day, idx) => {
            if (day === null) return <div key={idx} className="calendar-day empty" />;
            const dateStr = ymd(new Date(year, month - 1, day));
            const matches = monthRentals.filter((r) => r._s <= dateStr && r._e >= dateStr);
            const isToday = dateStr === todayStr;
            return (
              <div key={idx} className={`calendar-day${isToday ? " today" : ""}`}>
                <b>{day}</b>
                {matches.slice(0, 3).map((r, i) => {
                  const acc = r.액세서리 || "없음";
                  const remInfo = isAdmin && r.비고 ? ` | 비고: ${r.비고}` : "";
                  const tip = `${r.신청자} / ${r.장비명} / 액세서리: ${acc}${remInfo}`;
                  return (
                    <div
                      key={r.id}
                      className="rental-line"
                      style={{ background: COLORS[i % COLORS.length] }}
                      data-tooltip={tip}
                    />
                  );
                })}
                {matches.length > 3 && (
                  <div className="text-[0.6rem] font-bold mt-0.5">+ {matches.length - 3}건</div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
