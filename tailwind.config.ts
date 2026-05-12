import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // 명세상 브랜드 컬러(민트). CSS 변수로 라이트/다크 전환.
        brand: "var(--main-brand-color)",
        surface: "var(--container-bg)",
        ink: "var(--text-color)",
      },
    },
  },
  plugins: [],
};
export default config;
