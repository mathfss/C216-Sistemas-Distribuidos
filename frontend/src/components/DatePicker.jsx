import { useEffect, useMemo, useRef, useState } from "react";

const MONTHS_PT = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const MONTHS_SHORT_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const WEEKDAYS_PT = [
  { key: "dom", label: "D" },
  { key: "seg", label: "S" },
  { key: "ter", label: "T" },
  { key: "qua", label: "Q" },
  { key: "qui", label: "Q" },
  { key: "sex", label: "S" },
  { key: "sab", label: "S" },
];

function parseIsoDate(iso) {
  if (!iso || typeof iso !== "string") return null;
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return { year, month: month - 1, day };
}

function toIsoDate(year, monthIndex, day) {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

function formatDisplayDate(iso) {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "";
  const day = String(parsed.day).padStart(2, "0");
  const month = MONTHS_SHORT_PT[parsed.month] ?? "";
  return `${day} ${month}, ${parsed.year}`;
}

function getTodayIso() {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDaysIso(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return toIsoDate(d.getFullYear(), d.getMonth(), d.getDate());
}

export function DatePicker({
  id,
  value = "",
  onChange,
  disabled = false,
  placeholder = "Definir prazo",
  invalid = false,
  describedBy,
  align = "left",
  className = "",
}) {
  const containerRef = useRef(null);
  const parsedValue = parseIsoDate(value);
  const now = new Date();

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(
    parsedValue?.year ?? now.getFullYear(),
  );
  const [viewMonth, setViewMonth] = useState(
    parsedValue?.month ?? now.getMonth(),
  );

  useEffect(() => {
    const next = parseIsoDate(value);
    if (next) {
      setViewYear(next.year);
      setViewMonth(next.month);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return undefined;

    function handleClickOutside(event) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [open]);

  const years = useMemo(() => {
    const base = now.getFullYear();
    const list = [];
    for (let y = base - 2; y <= base + 6; y += 1) {
      list.push(y);
    }
    if (viewYear && !list.includes(viewYear)) {
      list.push(viewYear);
      list.sort((a, b) => a - b);
    }
    return list;
  }, [now, viewYear]);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push({ empty: true, key: `${viewYear}-${viewMonth}-pad-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({
        empty: false,
        day,
        iso: toIsoDate(viewYear, viewMonth, day),
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const todayIso = getTodayIso();

  function shiftMonth(delta) {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 0) {
      nextMonth = 11;
      nextYear -= 1;
    } else if (nextMonth > 11) {
      nextMonth = 0;
      nextYear += 1;
    }
    setViewMonth(nextMonth);
    setViewYear(nextYear);
  }

  function handleSelectDate(iso) {
    onChange(iso);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="flex items-center gap-1">
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-invalid={invalid ? "true" : "false"}
          aria-describedby={describedBy}
          onClick={() => setOpen((prev) => !prev)}
          className={`tf-interactive inline-flex h-8 w-full items-center justify-between gap-2 rounded-md border bg-[#1D1E2C] px-2.5 text-xs font-medium transition-colors hover:border-[#3E405E] hover:bg-[#232436] focus:border-[#7C6AF7]/70 focus:ring-2 focus:ring-[#7C6AF7]/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
            invalid
              ? "border-rose-400/45 text-rose-200"
              : value
                ? "border-[#2B2C42] text-zinc-100"
                : "border-[#2B2C42] text-[#7C7C96]"
          }`}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className={`h-3.5 w-3.5 shrink-0 ${
                value ? "text-[#A79BFF]" : "text-zinc-500"
              }`}
            >
              <rect x="2.25" y="3.25" width="11.5" height="10.5" rx="1.75" />
              <path d="M5.25 1.75v2.5M10.75 1.75v2.5M2.25 6.75h11.5" />
            </svg>
            <span className="truncate tabular-nums">
              {value ? formatDisplayDate(value) : placeholder}
            </span>
          </span>
        </button>

        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Limpar data limite"
            title="Limpar data"
            className="tf-interactive flex h-8 w-7 shrink-0 items-center justify-center rounded-md border border-[#2B2C42] bg-[#1D1E2C] text-xs text-zinc-400 transition-colors hover:border-rose-400/35 hover:text-rose-300"
          >
            ×
          </button>
        )}
      </div>

      {open && (
        <div
          role="dialog"
          aria-label="Selecionar data"
          className={`tf-pop-in absolute top-full z-50 mt-1.5 w-[272px] rounded-xl border border-[#2E3048] bg-[#141521] p-3 text-zinc-100 shadow-2xl shadow-black/45 ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          <div className="mb-2.5 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Mês anterior"
              className="tf-interactive flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#28293D] bg-[#1B1C2B] text-zinc-300 hover:border-[#3E405E] hover:text-white"
            >
              ‹
            </button>

            <div className="flex min-w-0 flex-1 items-center gap-1">
              <select
                aria-label="Mês"
                value={viewMonth}
                onChange={(event) => setViewMonth(Number(event.target.value))}
                className="tf-select h-7 min-w-0 flex-1 rounded-md border border-[#28293D] bg-[#1B1C2B] px-2 text-[11px] font-medium text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none"
              >
                {MONTHS_PT.map((label, idx) => (
                  <option key={label} value={idx}>
                    {label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Ano"
                value={viewYear}
                onChange={(event) => setViewYear(Number(event.target.value))}
                className="tf-select h-7 w-[72px] shrink-0 rounded-md border border-[#28293D] bg-[#1B1C2B] px-2 text-[11px] font-medium tabular-nums text-zinc-100 focus:border-[#7C6AF7]/70 focus:outline-none"
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Próximo mês"
              className="tf-interactive flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#28293D] bg-[#1B1C2B] text-zinc-300 hover:border-[#3E405E] hover:text-white"
            >
              ›
            </button>
          </div>

          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-[#7C7C96]">
            {WEEKDAYS_PT.map(({ key, label }) => (
              <span key={key} className="py-1">
                {label}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-0.5">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <span key={cell.key} className="h-7" />;
              }
              const isSelected = cell.iso === value;
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => handleSelectDate(cell.iso)}
                  aria-pressed={isSelected}
                  className={`tf-interactive flex h-7 w-full items-center justify-center rounded-md text-[11px] font-medium tabular-nums transition-colors ${
                    isSelected
                      ? "tf-btn-accent bg-[#7C6AF7] font-semibold text-white shadow-sm shadow-[#7C6AF7]/35"
                      : isToday
                        ? "border border-[#7C6AF7]/50 bg-[#7C6AF7]/12 text-[#C4BAFF] hover:bg-[#7C6AF7]/22"
                        : "text-zinc-300 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-[#242536] pt-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectDate(todayIso)}
                className="tf-interactive rounded-md bg-white/[0.05] px-2 py-1 font-medium text-zinc-300 hover:bg-[#7C6AF7]/20 hover:text-white"
              >
                Hoje
              </button>
              <button
                type="button"
                onClick={() => handleSelectDate(addDaysIso(7))}
                className="tf-interactive rounded-md bg-white/[0.05] px-2 py-1 font-medium text-zinc-300 hover:bg-[#7C6AF7]/20 hover:text-white"
              >
                +7 dias
              </button>
            </div>
            {value && (
              <button
                type="button"
                onClick={() => handleSelectDate("")}
                className="rounded-md px-1.5 py-1 text-zinc-400 transition-colors hover:text-rose-300"
              >
                Limpar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
