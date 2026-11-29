import { useTheme } from "../hooks/useTheme";

export function ThemeToggle({ className = "" }) {
  const { resolvedScheme, toggleTheme } = useTheme();
  const isDark = resolvedScheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? "Alternar para tema claro" : "Alternar para tema escuro"}
      className={`inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-zinc-100 focus:ring-2 focus:ring-[#7C6AF7]/35 focus:outline-none ${className}`}
    >
      <span className="theme-show-when-dark items-center justify-center">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-[15px] w-[15px]"
        >
          <circle cx="8" cy="8" r="3" />
          <path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.58 3.58l1.06 1.06M11.36 11.36l1.06 1.06M12.42 3.58l-1.06 1.06M4.64 11.36l-1.06 1.06" />
        </svg>
        <span className="sr-only">Alternar para tema claro</span>
      </span>

      <span className="theme-show-when-light items-center justify-center">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-[15px] w-[15px]"
        >
          <path d="M13.25 9.85A5.5 5.5 0 0 1 6.15 2.75a5.5 5.5 0 1 0 7.1 7.1Z" />
        </svg>
        <span className="sr-only">Alternar para tema escuro</span>
      </span>
    </button>
  );
}
