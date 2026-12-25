
"use client";

import { useMoniqI18n } from "@/lib/moniq-language";

import TransactionFilters from "@/components/TransactionFilters";
import { dateForInput, formatTransactionDate } from "@/lib/transaction-date";
import BottomNav from "@/components/BottomNav";
import MoniqTools from "@/components/MoniqTools";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Income = {
  id: string;
  amount: number;
  currency: string;
  source: string;
  date: string;
  note: string;
};

export default function IncomePage() {
  const { msg, locale } = useMoniqI18n();
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);

  const [month, setMonth] = useState("");
  const [group, setGroup] = useState("");
  const filtersActive = Boolean(month || group);
  const months = [...new Set(incomes.map((item) => dateForInput(item.date).slice(0, 7)))]
    .filter((value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value))
    .sort((a, b) => b.localeCompare(a));
  const groups = [...new Set(incomes.map((item) => item.source))].sort();
  const filtered = useMemo(
    () => incomes.filter((item) =>
      (!month || dateForInput(item.date).slice(0, 7) === month) &&
      (!group || item.source === group)
    ),
    [incomes, month, group]
  );

  async function loadIncomes() {
    try {
      const res = await fetch("/api/income");
      const data = await res.json();

      if (res.ok) {
        setIncomes(data.incomes || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadIncomes();
  }, []);

  const totalIncome = useMemo(() => {
    const totals: Record<string, number> = {};

    for (const item of filtered) {
      const currency = item.currency || "EUR";
      totals[currency] = (totals[currency] || 0) + item.amount;
    }

    return Object.entries(totals)
      .map(([currency, amount]) =>
        new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
        }).format(amount)
      )
      .join(" · ") || "0 €";
  }, [filtered, locale]);

  async function handleDelete(id: string) {
    const res = await fetch(`/api/income/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setIncomes((prev) => prev.filter((item) => item.id !== id));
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
        fontFamily: "Inter, sans-serif",
        padding: "10px 0 var(--moniq-dock-clearance)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "510px",
          minWidth: 0,
          padding: "18px",
        }}
      >
        <header className="moniq-screen-header"><h1>{msg("Доходы")}</h1><div id="moniq-utility-slot" className="moniq-utility-slot"><MoniqTools /></div></header>

        <div
          style={{
            background: "var(--moniq-card)",
            border: "1px solid var(--moniq-border)",
            borderRadius: "19px",
            padding: "18px",
            marginBottom: "16px",
          }}
        >
          <div style={{ fontSize: "14px", color: "var(--moniq-muted)", marginBottom: "8px" }}>
            {filtersActive ? msg("Сумма доходов по фильтрам") : msg("Общая сумма доходов")}
          </div>
          <div style={{ fontSize: "32px", fontWeight: 800 }}>{totalIncome}</div>
        </div>

        <Link href="/income/new" style={{ textDecoration: "none" }}>
          <button
            style={{
              width: "100%",
              padding: "14px",
              background: "var(--moniq-accent)",
              border: "none",
              borderRadius: "15px",
              fontWeight: 800,
              color: "#20170d",
              cursor: "pointer",
              marginBottom: "16px",
            }}
          >
            {msg("+ Добавить доход")}
          </button>
        </Link>

        <div
          style={{
            background: "var(--moniq-card)",
            border: "1px solid var(--moniq-border)",
            borderRadius: "19px",
            padding: "18px",
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: "14px" }}>{msg("Список доходов")}</h3>

          <TransactionFilters
            month={month}
            months={months}
            setMonth={setMonth}
            group={group}
            setGroup={setGroup}
            groups={groups}
            groupLabel={msg("Источник")}
          />

          {loading ? (
            <p style={{ color: "var(--moniq-muted)", margin: 0 }}>{msg("Загрузка...")}</p>
          ) : filtered.length === 0 ? (
            <p style={{ color: "var(--moniq-muted)", margin: 0 }}>{filtersActive ? msg("Нет операций по выбранным фильтрам") : msg("Пока доходов нет")}</p>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {filtered.map((item) => (
                <div
                  key={item.id}
                  style={{
                    background: "var(--moniq-input)",
                    border: "1px solid var(--moniq-border)",
                    borderRadius: "15px",
                    padding: "14px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      marginBottom: "6px",
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{msg(item.source)}</div>
                    <div style={{ fontWeight: 700, color: "var(--moniq-accent-text)" }}>
                      +{new Intl.NumberFormat(locale, {
                        style: "currency",
                        currency: item.currency || "EUR",
                      }).format(item.amount)}
                    </div>
                  </div>

                  <div style={{ color: "var(--moniq-muted)", fontSize: "12px", marginBottom: "6px" }}>
                    {formatTransactionDate(item.date, locale)}
                  </div>

                  {item.note ? (
                    <div style={{ color: "var(--moniq-muted)", fontSize: "13px", marginBottom: "10px" }}>
                      {item.note}
                    </div>
                  ) : null}

                  <Link
                    href={`/income/${item.id}/edit`}
                    style={{
                      display: "inline-block",
                      padding: "8px 12px",
                      marginRight: "8px",
                      color: "var(--moniq-text)",
                      border: "1px solid var(--moniq-border)",
                      borderRadius: "10px",
                      textDecoration: "none",
                    }}
                  >
                    {msg("Изменить")}
                  </Link>
                  <button
                    onClick={() => handleDelete(item.id)}
                    style={{
                      background: "var(--moniq-input)",
                      border: "1px solid var(--moniq-border)",
                      color: "var(--moniq-text)",
                      borderRadius: "12px",
                      padding: "8px 12px",
                      cursor: "pointer",
                    }}
                  >
                    {msg("Удалить")}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <BottomNav />
      </div>
    </main>
  );
}