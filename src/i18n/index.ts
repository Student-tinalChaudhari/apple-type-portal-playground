import { useCallback } from "react";
import { useDb } from "@/data/store";
import { MR } from "./mr";

/**
 * English text is the key. Marathi comes from the dictionary in ./mr.ts and
 * falls back to English when a phrase has not been translated yet.
 */
export function useT() {
  const lang = useDb().session.lang;
  return useCallback((s: string) => (lang === "mr" ? (MR[s] ?? s) : s), [lang]);
}
