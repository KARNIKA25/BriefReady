import type { BriefSession } from "./types";

export const STORAGE_KEY = "briefready.session.v1";

export function loadSession(): BriefSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BriefSession>;
    if (
      !parsed ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.sources) ||
      !Array.isArray(parsed.items) ||
      !Array.isArray(parsed.questions) ||
      !parsed.brief?.sections
    ) {
      return null;
    }
    return {
      ...(parsed as BriefSession),
      pendingChanges: Array.isArray(parsed.pendingChanges)
        ? parsed.pendingChanges
        : [],
      preview: parsed.preview ?? null,
      contradictions: Array.isArray(parsed.contradictions)
        ? parsed.contradictions
        : [],
      sampleOutput: parsed.sampleOutput ?? null,
      mockupImage: parsed.mockupImage ?? null,
    };
  } catch {
    return null;
  }
}

export function saveSession(session: BriefSession): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    return true;
  } catch {
    return false;
  }
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access restrictions
  }
}
