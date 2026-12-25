"use client";

import { usePathname } from "next/navigation";
import MoniqTools from "./MoniqTools";

export default function FloatingButtonsClient() {
  const pathname = usePathname();
  const hideOnRoutes = ["/", "/login", "/register", "/forgot-password", "/reset-password", "/admin/support", "/assistant", "/support", "/maintenance", "/dashboard", "/analytics", "/goals", "/income", "/expenses"];
  const isTransactionForm = /^\/(income|expenses)\/(new|[^/]+\/edit)$/.test(pathname);
  if (hideOnRoutes.includes(pathname) || isTransactionForm) return null;
  return <div className="moniq-utility-fallback"><MoniqTools /></div>;
}
