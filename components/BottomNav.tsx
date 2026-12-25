"use client";

import Link from "next/link";
import { useMoniqI18n } from "@/lib/moniq-language";
import { usePathname } from "next/navigation";
import MoniqIcon, { type MoniqIconName } from "./MoniqIcon";

const links: { href: string; label: string; icon: MoniqIconName }[] = [
  { href: "/dashboard", label: "Главная", icon: "home" },
  { href: "/analytics", label: "Аналитика", icon: "analytics" },
  { href: "/goals", label: "Цели", icon: "goals" },
  { href: "/income", label: "Доходы", icon: "income" },
  { href: "/expenses", label: "Расходы", icon: "expenses" },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { msg } = useMoniqI18n();

  return (
    <nav className="moniq-dock" aria-label={msg("Основная навигация")}>
      {links.map((link) => {
        const active = pathname === link.href || pathname.startsWith(link.href + "/");
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className="moniq-dock-link"
          >
            <span className="moniq-dock-icon"><MoniqIcon name={link.icon} width={23} height={23}/></span>
            <span className="moniq-dock-label">{msg(link.label)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
