import type { ReactNode } from "react";
import { getCurrentUser } from "@/lib/auth";
import FloatingButtonsClient from "@/components/FloatingButtonsClient";
import { MoniqToolsProvider } from "@/components/MoniqTools";

export default async function FloatingButtonsServer({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const isAdmin = !!user && user.email === process.env.ADMIN_EMAIL;
  return <MoniqToolsProvider isAdmin={isAdmin}>{children}<FloatingButtonsClient /></MoniqToolsProvider>;
}
