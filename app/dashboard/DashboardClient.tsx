
"use client";

import { useMoniqI18n } from "@/lib/moniq-language";

import BottomNav from "@/components/BottomNav";
import MoniqTools from "@/components/MoniqTools";
import MoniqIcon from "@/components/MoniqIcon";
import { formatTransactionDate } from "@/lib/transaction-date";

import Link from "next/link";
import type { ExchangeRates } from "@/lib/exchange-rates";
import { useEffect, useMemo, useState } from "react";

function totalsByCurrency(
  items: { amount: number; currency: string }[]
) {
  const totals: Record<string, number> = {};

  for (const item of items) {
    const currency = item.currency || "EUR";
    totals[currency] = (totals[currency] || 0) + item.amount;
  }

  return totals;
}

type Expense = {
  id: string;
  amount: number;
  currency: string;
  category: string;
  date: string;
  note: string;
};

type Income = {
  id: string;
  amount: number;
  currency: string;
  source: string;
  date: string;
  note: string;
};

type Goal = {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  currency: string;
};

type Props = {
  expenses: Expense[];
  incomes: Income[];
  goals: Goal[];
  primaryCurrency: string;
  exchangeRates: ExchangeRates | null;
};

export default function DashboardClient({
  expenses,
  incomes,
  goals,
  primaryCurrency,
  exchangeRates,
}: Props) {
  const { msg, locale } = useMoniqI18n();
  const formatMoney = (amount: number, currency = "EUR") =>
    new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount);
  const [aiAdvice, setAiAdvice] = useState(msg("Анализирую твои финансы..."));

  const expenseTotals = useMemo(
    () => totalsByCurrency(expenses),
    [expenses]
  );

  const incomeTotals = useMemo(
    () => totalsByCurrency(incomes),
    [incomes]
  );

  const balanceTotals = useMemo(() => {
    const result: Record<string, number> = {};

    for (const currency of new Set([
      ...Object.keys(incomeTotals),
      ...Object.keys(expenseTotals),
    ])) {
      result[currency] =
        (incomeTotals[currency] || 0) -
        (expenseTotals[currency] || 0);
    }

    return result;
  }, [incomeTotals, expenseTotals]);

  const convertAmount = (amount: number, currency: string) => {
    if (!exchangeRates || !Number.isFinite(amount)) return null;

    const rates = exchangeRates.rates;
    const from = currency as keyof typeof rates;
    const to = primaryCurrency as keyof typeof rates;

    if (!rates[from] || !rates[to]) return null;

    return (amount / rates[from]) * rates[to];
  };

  const convertTotal = (items: { amount: number; currency: string }[]) => {
    let total = 0;

    for (const item of items) {
      const converted = convertAmount(item.amount, item.currency || "EUR");

      if (converted === null || !Number.isFinite(converted)) {
        return null;
      }

      total += converted;
    }

    return total;
  };

  const convertedIncome =
    exchangeRates?.rates[
      primaryCurrency as keyof ExchangeRates["rates"]
    ]
      ? convertTotal(incomes)
      : null;

  const convertedExpense =
    exchangeRates?.rates[
      primaryCurrency as keyof ExchangeRates["rates"]
    ]
      ? convertTotal(expenses)
      : null;

  const convertedBalance =
    convertedIncome !== null && convertedExpense !== null
      ? convertedIncome - convertedExpense
      : null;

  // Деньги, зарезервированные на финансовые цели
  const convertedReserved =
    exchangeRates?.rates[
      primaryCurrency as keyof ExchangeRates["rates"]
    ]
      ? convertTotal(
          goals.map((goal) => ({
            amount: goal.savedAmount ?? 0,
            currency: goal.currency || "EUR",
          }))
        )
      : null;

  // Доступный остаток после резервирования
  const convertedAvailable =
    convertedBalance !== null && convertedReserved !== null
      ? convertedBalance - convertedReserved
      : null;

  const totalIncome = incomeTotals.EUR || 0;
  const totalExpense = expenseTotals.EUR || 0;
  const moneyLeft = balanceTotals.EUR || 0;

  const latestExpenses = [...expenses].slice(0, 4);
  const goal = goals[0] ?? null;

  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};

    for (const item of expenses.filter((item) => item.currency === "EUR")) {
      if (!map[item.category]) {
        map[item.category] = 0;
      }
      map[item.category] += item.amount;
    }

    return Object.entries(map)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  useEffect(() => {
    async function loadAdvice() {
      const currencies = new Set([
        ...Object.keys(incomeTotals),
        ...Object.keys(expenseTotals),
      ]);

      if (currencies.size > 1 || (currencies.size === 1 && !currencies.has("EUR"))) {
        setAiAdvice(
          msg("AI-анализ нескольких валют пока недоступен. ") +
          msg("Доходы и расходы отображаются отдельно без конвертации.")
        );
        return;
      }

      try {
        const res = await fetch("/api/ai-advice", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            income: totalIncome,
            expense: totalExpense,
            categories: categoryTotals,
          }),
        });

        const data = await res.json();

        if (res.ok && data.advice) {
          setAiAdvice(data.advice);
          return;
        }

        setAiAdvice(msg("Пока не удалось построить совет. Добавь ещё немного данных."));
      } catch {
        setAiAdvice(msg("Пока не удалось подключить финансовый совет. Попробуй позже."));
      }
    }

    loadAdvice();
  }, [totalIncome, totalExpense, categoryTotals, incomeTotals, expenseTotals]);

  async function handleLogout() {
    await fetch("/api/logout", {
      method: "POST",
    });

    window.location.href = "/login";
  }

  const goalSaved = goal?.savedAmount ?? 0;
  const goalTarget = goal?.targetAmount ?? 0;
  const goalCurrency = goal?.currency || "EUR";

  const formatGoalMoney = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: goalCurrency,
    }).format(amount);

  const goalPercent =
    goalTarget > 0
      ? Math.min(Math.round((goalSaved / goalTarget) * 100), 100)
      : 0;

  return (
    <main style={{
      minHeight: "100dvh", background: "var(--moniq-bg)", color: "var(--moniq-text)",
      display: "flex", justifyContent: "center", padding: "10px 0 var(--moniq-dock-clearance)",
    }}>
      <div className="moniq-screen moniq-dashboard">
        <header className="moniq-screen-header">
          <div>
            <div className="moniq-brand">moniq.</div>
            <h1>{msg("Главная")}</h1>
          </div>
          <div className="moniq-utility">
            <div id="moniq-utility-slot" className="moniq-utility-slot"><MoniqTools /></div>
            <details style={{ position: "relative" }}>
              <summary className="moniq-tool-button" aria-label={msg("Открыть меню")} style={{ listStyle: "none" }}>
                <MoniqIcon name="settings" width={21} height={21}/>
              </summary>
              <div style={{
                position: "absolute", top: 48, right: 0, width: 205,
                background: "var(--moniq-card)", border: "1px solid var(--moniq-border)",
                borderRadius: 14, padding: 6, zIndex: 50, boxShadow: "var(--moniq-dock-shadow)"
              }}>
                <Link href="/settings" style={{ display: "block", padding: 12, color: "var(--moniq-text)", textDecoration: "none", fontWeight: 600 }}>
                  {msg("⚙ Настройки")}
                </Link>
                <button onClick={handleLogout} style={{ display: "block", width: "100%", padding: 12, border: "none", borderTop: "1px solid var(--moniq-border)", background: "transparent", color: "var(--moniq-text)", textAlign: "left", cursor: "pointer", fontWeight: 600 }}>
                  {msg("↪ Выйти из аккаунта")}
                </button>
              </div>
            </details>
          </div>
        </header>

        <section className="moniq-balance">
          <div className="moniq-balance-label">{msg("Текущий остаток")}</div>
          <div className="moniq-balance-value">{convertedBalance !== null ? formatMoney(convertedBalance, primaryCurrency) : "—"}</div>
          <div className="moniq-balance-footnote">
            {exchangeRates
              ? msg("Конвертация по курсу ECB от {date}", { date: formatTransactionDate(exchangeRates.date, locale) })
              : msg("Не удалось получить курсы ECB")}
          </div>
          <div className="moniq-accounts">
            <div>
              <div className="moniq-balance-label">{msg("Доступно")}</div>
              <div className="moniq-amount" style={{color:"var(--moniq-accent-text)"}}>{convertedAvailable !== null ? formatMoney(convertedAvailable, primaryCurrency) : "—"}</div>
            </div>
            <div>
              <div className="moniq-balance-label">{msg("Зарезервировано")}</div>
              <div className="moniq-amount">{convertedReserved !== null ? formatMoney(convertedReserved, primaryCurrency) : "—"}</div>
            </div>
          </div>
          <div className="moniq-flows">
            <div>
              <span className="moniq-flow-icon" style={{color:"var(--moniq-positive)"}}><MoniqIcon name="arrow-down" width={20} height={20}/></span>
              <div style={{minWidth:0}}>
                <div className="moniq-balance-label">{msg("Доход")}</div>
                <div className="moniq-amount" style={{fontSize:16,color:"var(--moniq-positive)"}}>{convertedIncome !== null ? formatMoney(convertedIncome, primaryCurrency) : "—"}</div>
              </div>
            </div>
            <div>
              <span className="moniq-flow-icon"><MoniqIcon name="arrow-up" width={20} height={20}/></span>
              <div style={{minWidth:0}}>
                <div className="moniq-balance-label">{msg("Расход")}</div>
                <div className="moniq-amount" style={{fontSize:16}}>{convertedExpense !== null ? formatMoney(convertedExpense, primaryCurrency) : "—"}</div>
              </div>
            </div>
          </div>
        </section>

        <div className="moniq-actions">
          <Link className="moniq-action" href="/income"><MoniqIcon name="income" width={19} height={19}/>{msg("Доходы")}</Link>
          <Link className="moniq-action moniq-action--primary" href="/expenses/new"><MoniqIcon name="expenses" width={19} height={19}/>{msg("+ Расход")}</Link>
        </div>

        <section className="moniq-section">
          {!goal ? (
            <>
              <h2 className="moniq-section-title">{msg("Финансовая цель")}</h2>
              <p style={{ color: "var(--moniq-muted)", fontSize: 14, marginBottom: 12 }}>{msg("У тебя пока нет цели. Создай её, чтобы видеть прогресс прямо на главной.")}</p>
              <Link className="moniq-action moniq-action--primary" href="/goals/new">{msg("+ Создать цель")}</Link>
            </>
          ) : (
            <>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", gap:10, marginBottom:14, flexWrap:"wrap"}}>
                <Link href="/goals" className="moniq-section-title" style={{margin:0,color:"var(--moniq-text)",textDecoration:"none"}}>{goal.title}</Link>
                <span style={{color:"var(--moniq-muted)",fontSize:12, overflowWrap:"anywhere"}}>{formatGoalMoney(goalSaved)} / {formatGoalMoney(goalTarget)}</span>
              </div>
              <div role="progressbar" aria-label={goal.title} aria-valuenow={Math.max(0,goalPercent)} aria-valuemin={0} aria-valuemax={100} style={{height:8,background:"var(--moniq-input)",borderRadius:8,overflow:"hidden",marginBottom:8}}>
                <div style={{width: `${Math.max(0,goalPercent)}%`,height:"100%",background:"var(--moniq-accent)",borderRadius:8}}/>
              </div>
              <div style={{color:"var(--moniq-muted)",fontSize:12}}>{msg("Прогресс:")} {goalPercent}%</div>
            </>
          )}
        </section>

        <section className="moniq-section">
          <h2 className="moniq-section-title">{msg("Последние расходы")}</h2>
          {latestExpenses.length === 0 ? (
            <p style={{color:"var(--moniq-muted)",fontSize:14,margin:0}}>{msg("Пока расходов нет")}</p>
          ) : (
            <div>
              {latestExpenses.map((item) => (
                <div key={item.id} className="moniq-transaction-row">
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",gap:10}}>
                    <strong style={{fontSize:14}}>{msg(item.category)}</strong>
                    <strong style={{fontSize:15,fontVariantNumeric:"tabular-nums",textAlign:"right"}}>{formatMoney(item.amount,item.currency)}</strong>
                  </div>
                  <div style={{color:"var(--moniq-muted)",fontSize:12,marginTop:4}}>{formatTransactionDate(item.date,locale)}</div>
                  {item.note && <div style={{color:"var(--moniq-muted)",fontSize:13,marginTop:4,overflowWrap:"anywhere"}}>{item.note}</div>}
                </div>
              ))}
            </div>
          )}
        </section>
        <BottomNav />
      </div>
    </main>
  );
}
