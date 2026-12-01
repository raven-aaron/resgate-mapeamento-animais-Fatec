"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AtualizarPainelAdmin() {
  const router = useRouter();
  useEffect(() => {
    const atualizar = () => {
      if (document.visibilityState === "visible") router.refresh();
    };
    const intervalo = window.setInterval(atualizar, 15000);
    window.addEventListener("focus", atualizar);
    document.addEventListener("visibilitychange", atualizar);
    return () => {
      window.clearInterval(intervalo);
      window.removeEventListener("focus", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
    };
  }, [router]);
  return null;
}
