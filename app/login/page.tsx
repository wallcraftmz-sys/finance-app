"use client";

import LanguageSelector from "@/app/settings/LanguageSelector";
import { useState } from "react";
import { translate, useMoniqI18n } from "@/lib/moniq-language";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const { language, errorMessage } = useMoniqI18n();
  const t = (ru: string, en: string, lv: string) => translate(language, ru, en, lv);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin() {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(errorMessage(data.error, t("Ошибка входа", "Sign-in failed", "Pieteikšanās kļūda")));
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(t("Ошибка сети", "Network error", "Tīkla kļūda"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--moniq-bg)",
        color: "var(--moniq-text)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "Inter, sans-serif",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "100%", maxWidth: "430px",
          background: "var(--moniq-card)",
          border: "1px solid var(--moniq-border)",
          borderRadius: "22px",
          padding: "22px",
        }}
      >
        <LanguageSelector />
        <h1 style={{ fontSize: "28px", marginTop: 0, marginBottom: "18px" }}>
          {t("Вход", "Sign in", "Pieteikšanās")}
        </h1>

        <div style={{ display: "grid", gap: "12px" }}>
          <input
            type="email"
            placeholder={t("Электронная почта", "Email address", "E-pasta adrese")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{
              padding: "14px",
              borderRadius: "14px",
              border: "1px solid var(--moniq-border)",
              background: "var(--moniq-input)",
              color: "var(--moniq-text)",
            }}
          />

          <input
            type="password"
            placeholder={t("Пароль", "Password", "Parole")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{
              padding: "14px",
              borderRadius: "14px",
              border: "1px solid var(--moniq-border)",
              background: "var(--moniq-input)",
              color: "var(--moniq-text)",
            }}
          />

          {error ? (
            <div
              style={{
                color: "#ff8a8a",
                fontSize: "14px",
                background: "#2a1414",
                border: "1px solid #5a2a2a",
                padding: "10px 12px",
                borderRadius: "12px",
              }}
            >
              {error}
            </div>
          ) : null}

          <button
            onClick={handleLogin}
            disabled={loading}
            style={{
              width: "100%",
              padding: "14px",
              background: "var(--moniq-accent)",
              border: "none",
              borderRadius: "16px",
              fontWeight: 800,
              color: "#111",
              cursor: "pointer",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? t("Вход...", "Signing in...", "Notiek pieteikšanās...") : t("Войти", "Sign in", "Pieteikties")}
          </button>

          <div style={{ textAlign: "right", marginTop: "4px" }}>
            <a
              href="/forgot-password"
              style={{
                color: "#fbbf24",
                fontSize: "14px",
                textDecoration: "none",
              }}
            >
              {t("Забыли пароль?", "Forgot password?", "Aizmirsāt paroli?")}
            </a>
          </div>

          <div
            style={{
              marginTop: "14px",
              textAlign: "center",
              color: "#a0a0a8",
              fontSize: "14px",
            }}
          >
            {t("Если нет аккаунта, можете", "Don’t have an account?", "Nav konta?")}{" "}
            <a
              href="/register"
              style={{
                color: "#fbbf24",
                textDecoration: "none",
                fontWeight: 700,
              }}
            >
              {t("зарегистрироваться", "Register", "Reģistrēties")}
            </a>
          </div>

          <div style={{ marginTop: "16px", textAlign: "center" }}>
            <a
              href="/privacy"
              style={{
                color: "#a0a0a8",
                textDecoration: "none",
                fontSize: "13px",
              }}
            >
              {t("Политика конфиденциальности", "Privacy policy", "Privātuma politika")}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}