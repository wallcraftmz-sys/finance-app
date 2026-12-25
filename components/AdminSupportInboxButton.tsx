"use client";

import { useMoniqI18n } from "@/lib/moniq-language";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MoniqIcon from "./MoniqIcon";

export default function AdminSupportInboxButton() {
  const { msg } = useMoniqI18n();
  const router = useRouter();
  const [count, setCount] = useState(0);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const res = await fetch("/api/admin/support/unread-count", {
          cache: "no-store",
        });

        if (!res.ok) return;

        const data = await res.json();

        if (mounted) {
          setCount(Number(data.count || 0));
        }
      } catch {}
    };

    load();
    const id = setInterval(load, 10000);

    return () => {
      mounted = false;
      clearInterval(id);
    };
  }, []);

  return (
    <button type="button" className="moniq-tool-button"
      onClick={() => router.push("/admin/support")}
      title={msg("Вопросы поддержки")}
      aria-label={msg("Открыть вопросы поддержки")}>
      <MoniqIcon name="inbox" width={21} height={21}/>
      {count > 0 && <span className="moniq-tool-count">{count > 99 ? "99+" : count}</span>}
    </button>
  );
}
