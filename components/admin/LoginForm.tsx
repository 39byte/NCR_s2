"use client";

import { useFormState } from "react-dom";
import { loginAction } from "@/lib/actions";

export default function LoginForm() {
  const [state, action] = useFormState(loginAction, null as { error: string } | null);
  return (
    <form action={action} className="card p-5 max-w-sm space-y-3">
      <div>
        <label className="block text-sm mb-1">집행부 비밀번호</label>
        <input
          type="password"
          name="password"
          className="field"
          placeholder="비밀번호를 입력해 주세요"
          required
        />
      </div>
      {state?.error && <p className="text-sm" style={{ color: "#FF5252" }}>{state.error}</p>}
      <button type="submit" className="btn-brand w-full">
        로그인
      </button>
    </form>
  );
}
