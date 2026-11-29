import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "color-scheme";

function getSystemScheme() {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "dark";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredScheme() {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function writeStoredScheme(value) {
  if (typeof window === "undefined") return;
  try {
    if (value === "light" || value === "dark") {
      window.localStorage.setItem(STORAGE_KEY, value);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Aplica o tema na pagina mesmo se o storage estiver bloqueado
  }
}

function syncColorSchemeMeta(storedValue) {
  if (typeof document === "undefined") return;
  let meta = document.querySelector('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.setAttribute("name", "color-scheme");
    document.head.appendChild(meta);
  }
  meta.setAttribute("content", storedValue ?? "light dark");
}

export function useTheme() {
  const [storedScheme, setStoredScheme] = useState(readStoredScheme);
  const [systemScheme, setSystemScheme] = useState(getSystemScheme);

  const resolvedScheme = storedScheme ?? systemScheme;

  useEffect(() => {
    syncColorSchemeMeta(storedScheme);
  }, [storedScheme]);

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return undefined;
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    // Atualiza apenas o estado reativo do SO sem apagar override salvo
    function handleMediaChange(event) {
      setSystemScheme(event.matches ? "dark" : "light");
    }

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleMediaChange);
      return () => mediaQuery.removeEventListener("change", handleMediaChange);
    }
    mediaQuery.addListener(handleMediaChange);
    return () => mediaQuery.removeListener(handleMediaChange);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    function handleStorage(event) {
      if (event.key !== STORAGE_KEY) return;
      const next =
        event.newValue === "light" || event.newValue === "dark"
          ? event.newValue
          : null;
      setStoredScheme(next);
      syncColorSchemeMeta(next);
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSystem = getSystemScheme();
    const currentRendered = storedScheme ?? currentSystem;
    const target = currentRendered === "dark" ? "light" : "dark";

    // Se o alvo coincide com a preferencia atual do sistema, volta a seguir o SO
    const nextStored = target === currentSystem ? null : target;
    writeStoredScheme(nextStored);
    syncColorSchemeMeta(nextStored);
    setStoredScheme(nextStored);
  }, [storedScheme]);

  return {
    resolvedScheme,
    storedScheme,
    toggleTheme,
  };
}
