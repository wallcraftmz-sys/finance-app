import type { SVGProps } from "react";

export type MoniqIconName = "home" | "analytics" | "goals" | "income" | "expenses" | "assistant" | "support" | "inbox" | "settings" | "arrow-up" | "arrow-down";

export default function MoniqIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: MoniqIconName }) {
  const shape = {
    home: <><path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z"/></>,
    analytics: <><path d="M4 20h16M6 17v-6m6 6V5m6 12v-9"/></>,
    goals: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></>,
    income: <><path d="M12 5v14M5 12h14"/><circle cx="12" cy="12" r="10"/></>,
    expenses: <><path d="M5 12h14"/><circle cx="12" cy="12" r="10"/></>,
    assistant: <><path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z"/><path d="M19 3v4m-2-2h4"/></>,
    support: <><path d="M4 13v-1a8 8 0 0 1 16 0v1M4 13h2a2 2 0 0 1 2 2v3H6a2 2 0 0 1-2-2Zm16 0h-2a2 2 0 0 0-2 2v3h2a2 2 0 0 0 2-2Zm-4 5c0 2-2 3-4 3"/></>,
    inbox: <><path d="M4 4h16v16H4zM4 14h5l1 2h4l1-2h5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/></>,
    "arrow-up": <><path d="M7 17 17 7M7 7h10v10"/></>,
    "arrow-down": <><path d="M7 7 17 17M7 17h10V7"/></>,
  }[name];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>{shape}</svg>;
}
