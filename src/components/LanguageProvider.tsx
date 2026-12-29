"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  AI_OUTPUT_AUTO,
  getLanguage,
  isRtlLanguage,
} from "@/lib/i18n/languages";
import {
  BUILT_IN_MESSAGES,
  EN_MESSAGES,
  type UiMessages,
} from "@/lib/i18n/messages";

const LANG_PREFS_KEY = "briefready.lang.v1";
const TRANSLATION_CACHE_PREFIX = "briefready.i18n.";

interface LanguageContextValue {
  uiLanguage: string;
  outputLanguage: string;
  messages: UiMessages;
  isTranslating: boolean;
  translationError: string | null;
  setUiLanguage: (code: string) => void;
  setOutputLanguage: (code: string) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  uiLanguage: "en",
  outputLanguage: AI_OUTPUT_AUTO,
  messages: EN_MESSAGES,
  isTranslating: false,
  translationError: null,
  setUiLanguage: () => {},
  setOutputLanguage: () => {},
});

function loadCachedMessages(code: string): UiMessages | null {
  try {
    const raw = window.localStorage.getItem(`${TRANSLATION_CACHE_PREFIX}${code}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UiMessages>;
    if (!parsed || typeof parsed.intakeHeadline !== "string") return null;
    return { ...EN_MESSAGES, ...parsed };
  } catch {
    return null;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [uiLanguage, setUiLanguageState] = useState("en");
  const [outputLanguage, setOutputLanguageState] = useState(AI_OUTPUT_AUTO);
  const [messages, setMessages] = useState<UiMessages>(EN_MESSAGES);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  const applyLanguage = useCallback(async (code: string) => {
    const lang = getLanguage(code);
    setUiLanguageState(lang.code);
    setTranslationError(null);

    if (typeof document !== "undefined") {
      document.documentElement.lang = lang.code;
      document.documentElement.dir = isRtlLanguage(lang.code) ? "rtl" : "ltr";
    }

    const builtIn = BUILT_IN_MESSAGES[lang.code];
    if (builtIn) {
      setMessages(builtIn);
      return;
    }

    const cached = loadCachedMessages(lang.code);
    if (cached) {
      setMessages(cached);
      return;
    }

    setIsTranslating(true);
    try {
      const response = await fetch("/api/translate-ui", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetLanguage: lang.code }),
      });
      const payload = (await response.json().catch(() => null)) as {
        messages?: UiMessages;
        error?: string;
      } | null;

      if (!response.ok || !payload?.messages) {
        setTranslationError(
          payload?.error ??
            `Could not translate UI to ${lang.name}. Showing English labels.`
        );
        setMessages(EN_MESSAGES);
        return;
      }

      const merged: UiMessages = { ...EN_MESSAGES, ...payload.messages };
      try {
        window.localStorage.setItem(
          `${TRANSLATION_CACHE_PREFIX}${lang.code}`,
          JSON.stringify(merged)
        );
      } catch {
        // Ignore quota errors
      }
      setMessages(merged);
    } catch {
      setTranslationError(
        `Network error translating UI to ${lang.name}. Showing English labels.`
      );
      setMessages(EN_MESSAGES);
    } finally {
      setIsTranslating(false);
    }
  }, []);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LANG_PREFS_KEY);
      if (!raw) return;
      const prefs = JSON.parse(raw) as {
        uiLanguage?: string;
        outputLanguage?: string;
      };
      if (prefs.outputLanguage) {
        setOutputLanguageState(prefs.outputLanguage);
      }
      if (prefs.uiLanguage && prefs.uiLanguage !== "en") {
        void applyLanguage(prefs.uiLanguage);
      }
    } catch {
      // Ignore storage errors
    }
  }, [applyLanguage]);

  const setUiLanguage = useCallback(
    (code: string) => {
      try {
        window.localStorage.setItem(
          LANG_PREFS_KEY,
          JSON.stringify({ uiLanguage: code, outputLanguage })
        );
      } catch {
        // Ignore
      }
      void applyLanguage(code);
    },
    [applyLanguage, outputLanguage]
  );

  const setOutputLanguage = useCallback(
    (code: string) => {
      setOutputLanguageState(code);
      try {
        window.localStorage.setItem(
          LANG_PREFS_KEY,
          JSON.stringify({ uiLanguage, outputLanguage: code })
        );
      } catch {
        // Ignore
      }
    },
    [uiLanguage]
  );

  return (
    <LanguageContext.Provider
      value={{
        uiLanguage,
        outputLanguage,
        messages,
        isTranslating,
        translationError,
        setUiLanguage,
        setOutputLanguage,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
