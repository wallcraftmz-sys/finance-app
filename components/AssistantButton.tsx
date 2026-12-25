"use client";

import { useMoniqI18n } from "@/lib/moniq-language";
import { useRouter } from "next/navigation";
import MoniqIcon from "./MoniqIcon";

export default function AssistantButton() {
  const { msg } = useMoniqI18n();
  const router = useRouter();
  return <button type="button" className="moniq-tool-button moniq-tool-button--assistant" onClick={() => router.push("/assistant")} title={msg("AI помощник")} aria-label={msg("Открыть AI помощника")}>
    <MoniqIcon name="assistant" width={21} height={21}/>
  </button>;
}
