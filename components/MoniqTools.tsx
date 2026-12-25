"use client";

import { createContext, useContext, type ReactNode } from "react";
import AssistantButton from "@/components/AssistantButton";
import AdminSupportInboxButton from "@/components/AdminSupportInboxButton";
import SupportButton from "@/components/SupportButton";

const ToolsContext = createContext(false);

export function MoniqToolsProvider({ isAdmin, children }: { isAdmin: boolean; children: ReactNode }) {
  return <ToolsContext.Provider value={isAdmin}>{children}</ToolsContext.Provider>;
}

export default function MoniqTools() {
  const isAdmin = useContext(ToolsContext);
  return <div className="moniq-utility">{isAdmin ? <AdminSupportInboxButton /> : <SupportButton />}<AssistantButton /></div>;
}
