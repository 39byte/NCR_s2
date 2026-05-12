"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { logoutAction } from "@/lib/actions";

type ThemeMode = "system" | "light" | "dark";
const THEME_LABEL: Record<ThemeMode, string> = {
  system: "시스템 설정",
  light: "라이트",
  dark: "다크",
};

export default function AppShell({
  isAdmin,
  children,
}: {
  isAdmin: boolean;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeMode>("system");

  useEffect(() => {
    const saved = (localStorage.getItem("cr-theme") as ThemeMode) || "system";
    setTheme(saved);
    document.documentElement.setAttribute("data-theme", saved);
  }, []);

  function changeTheme(t: ThemeMode) {
    setTheme(t);
    localStorage.setItem("cr-theme", t);
    document.documentElement.setAttribute("data-theme", t);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* 브랜드 헤더 바 */}
      <header className="brand-bar flex items-center px-4 gap-3">
        <button
          aria-label="메뉴 열기"
          onClick={() => setOpen((v) => !v)}
          className="text-xl leading-none"
          style={{ color: "var(--button-text)" }}
        >
          ☰
        </button>
        <span className="font-bold" style={{ color: "var(--button-text)" }}>
          📸 누리예 카메라 대여 시스템
        </span>
      </header>

      <div className="flex flex-1">
        {/* 사이드바 */}
        {open && (
          <aside
            className="w-64 shrink-0 p-4 space-y-5 border-r"
            style={{ borderColor: "var(--border-color)", background: "var(--bg-color)" }}
          >
            <div>
              <label className="block text-sm mb-1 font-medium">테마 선택</label>
              <select
                className="field"
                value={theme}
                onChange={(e) => changeTheme(e.target.value as ThemeMode)}
              >
                {(Object.keys(THEME_LABEL) as ThemeMode[]).map((t) => (
                  <option key={t} value={t}>
                    {THEME_LABEL[t]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="block text-sm mb-1 font-medium">메뉴 선택</div>
              <nav className="flex flex-col gap-2">
                <Link href="/" className="btn-brand text-center text-sm" onClick={() => setOpen(false)}>
                  📸 대여 신청 및 현황
                </Link>
                <Link href="/admin" className="btn-brand text-center text-sm" onClick={() => setOpen(false)}>
                  🛠️ 집행부 전용 관리
                </Link>
              </nav>
            </div>

            <button className="btn-brand w-full text-sm" onClick={() => router.refresh()}>
              데이터 새로고침
            </button>

            {isAdmin && (
              <form action={logoutAction}>
                <button className="btn-brand w-full text-sm" type="submit">
                  로그아웃
                </button>
              </form>
            )}
          </aside>
        )}

        {/* 본문 */}
        <main className="flex-1">
          <div className="mx-auto w-full max-w-[950px] px-4 py-6">{children}</div>
        </main>
      </div>

      {/* 푸터 */}
      <footer
        className="text-center text-xs py-4 mt-8 border-t opacity-70 leading-relaxed"
        style={{ borderColor: "var(--border-color)" }}
      >
        <b>제작</b> | 45-1기 암실차장 한지원 - Finance&AI융합학부
        <br />
        <b>위치</b> | 경기도 용인시 처인구 모현읍 외대로 81, 학생회관 414호
      </footer>
    </div>
  );
}
