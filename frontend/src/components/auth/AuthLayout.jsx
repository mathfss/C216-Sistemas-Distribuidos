import { useEffect, useState } from "react";
import { TaskFlowLogo, TaskFlowWordmark } from "../TaskFlowLogo";
import { ThemeToggle } from "../ThemeToggle";

const SHOWCASE_SLIDES = [
  {
    line1: "Seu Fluxo Técnico,",
    line2: "Sem Atrito",
  },
  {
    line1: "Equipes Alinhadas,",
    line2: "Entregas Previsíveis",
  },
  {
    line1: "Do Backlog ao Deploy,",
    line2: "Tudo em Um Lugar",
  },
];

export const AUTH_INPUT =
  "h-11 w-full rounded-lg border border-white/[0.08] bg-[#1E1E2D] px-3.5 text-sm text-zinc-100 placeholder:text-[#787896] transition-colors hover:border-white/[0.15] focus:border-[#7C6AF7] focus:bg-[#191926] focus:ring-2 focus:ring-[#7C6AF7]/25 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export const AUTH_PRIMARY_BTN_BASE =
  "tf-btn-accent tf-interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#5E4FD4] via-[#6E5CEB] to-[#7C6AF7] px-4 py-2.5 text-sm font-medium whitespace-nowrap text-white shadow-sm shadow-[#7C6AF7]/25 transition-all hover:brightness-110 focus:ring-2 focus:ring-[#7C6AF7]/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-55";

export const AUTH_PRIMARY_BTN = `w-full ${AUTH_PRIMARY_BTN_BASE}`;

export const AUTH_SECONDARY_BTN_BASE =
  "tf-interactive inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/[0.1] bg-[#1A1A28] px-4 py-2.5 text-xs font-medium whitespace-nowrap text-zinc-200 transition-colors hover:border-white/[0.18] hover:bg-[#222234] focus:ring-2 focus:ring-[#7C6AF7]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export const AUTH_SECONDARY_BTN = `w-full ${AUTH_SECONDARY_BTN_BASE}`;

export function AuthSpinner() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className="h-4 w-4 animate-spin"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
      <path
        d="M14 8a6 6 0 0 0-6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function EyeIcon({ visible }) {
  if (visible) {
    return (
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d="M2.2 2.2 13.8 13.8" />
        <path d="M6.6 6.7a2 2 0 0 0 2.7 2.7" />
        <path d="M4.2 4.6C2.9 5.5 2 6.8 1.6 8c1 2.7 3.5 4.5 6.4 4.5 1.1 0 2.2-.3 3.1-.8" />
        <path d="M6.7 3.7c.4-.1.9-.2 1.3-.2 2.9 0 5.4 1.8 6.4 4.5-.3.9-.9 1.7-1.6 2.4" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4"
    >
      <path d="M1.6 8C2.6 5.3 5.1 3.5 8 3.5s5.4 1.8 6.4 4.5c-1 2.7-3.5 4.5-6.4 4.5S2.6 10.7 1.6 8Z" />
      <circle cx="8" cy="8" r="2" />
    </svg>
  );
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 18 18" aria-hidden="true" className="h-4 w-4 shrink-0">
      <path
        fill="#4285F4"
        d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62Z"
      />
      <path
        fill="#34A853"
        d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z"
      />
      <path
        fill="#FBBC05"
        d="M3.97 10.72a5.4 5.4 0 0 1 0-3.44V4.95H.96a9 9 0 0 0 0 8.1l3.01-2.33Z"
      />
      <path
        fill="#EA4335"
        d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58C13.46.89 11.43 0 9 0A9 9 0 0 0 .96 4.95l3.01 2.33C4.68 5.16 6.66 3.58 9 3.58Z"
      />
    </svg>
  );
}

function VioletWavesArtwork() {
  return (
    <svg
      viewBox="0 0 600 760"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <defs>
        <radialGradient
          id="auth-glow-top"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(460 150) rotate(132) scale(420 340)"
        >
          <stop offset="0%" stopColor="#6D48C8" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#2A1952" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#090812" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="auth-dune-1"
          x1="40"
          y1="140"
          x2="580"
          y2="460"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#261742" />
          <stop offset="48%" stopColor="#4F357E" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#120E20" />
        </linearGradient>
        <linearGradient
          id="auth-dune-2"
          x1="0"
          y1="280"
          x2="600"
          y2="560"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#5D418C" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#2B1C4C" />
          <stop offset="100%" stopColor="#0B0914" />
        </linearGradient>
        <linearGradient
          id="auth-dune-3"
          x1="580"
          y1="380"
          x2="20"
          y2="720"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#46306F" stopOpacity="0.9" />
          <stop offset="45%" stopColor="#1A122E" />
          <stop offset="100%" stopColor="#07060C" />
        </linearGradient>
        <linearGradient
          id="auth-ridge-highlight"
          x1="0"
          y1="340"
          x2="600"
          y2="340"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#9C7FFF" stopOpacity="0.06" />
          <stop offset="50%" stopColor="#C4B2FF" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#7C6AF7" stopOpacity="0.04" />
        </linearGradient>
      </defs>

      <rect width="600" height="760" fill="#0B0914" />
      <rect width="600" height="760" fill="url(#auth-glow-top)" />

      <path
        d="M-20 260C80 185 165 170 285 215C405 260 490 220 620 170V760H-20V260Z"
        fill="url(#auth-dune-1)"
      />
      <path
        d="M-20 345C95 290 190 280 310 345C425 408 515 355 620 295V760H-20V345Z"
        fill="url(#auth-dune-2)"
      />
      <path
        d="M-20 460C110 410 215 470 335 450C445 432 525 385 620 420V760H-20V460Z"
        fill="url(#auth-dune-3)"
      />
      <path
        d="M-20 535C110 565 210 625 340 600C465 576 540 520 620 555V760H-20V535Z"
        fill="#08070F"
        fillOpacity="0.92"
      />

      <path
        d="M-20 345C95 290 190 280 310 345C425 408 515 355 620 295"
        stroke="url(#auth-ridge-highlight)"
        strokeWidth="1.5"
      />
      <path
        d="M-20 460C110 410 215 470 335 450C445 432 525 385 620 420"
        stroke="url(#auth-ridge-highlight)"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function AuthLayout({
  title,
  subtitle,
  topActionLabel,
  onTopAction,
  activeSlideIndex,
  children,
  footer,
}) {
  const [slideIndex, setSlideIndex] = useState(activeSlideIndex ?? 0);

  useEffect(() => {
    if (typeof activeSlideIndex === "number") {
      setSlideIndex(activeSlideIndex);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeSlideIndex]);

  const currentSlide =
    SHOWCASE_SLIDES[slideIndex % SHOWCASE_SLIDES.length] ?? SHOWCASE_SLIDES[0];

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#07070D] p-3 text-zinc-100 sm:p-6">
      <div className="grid w-full max-w-[1140px] grid-cols-1 gap-4 lg:min-h-[680px] lg:grid-cols-2">
        <aside
          data-theme-surface="dark"
          aria-label="Apresentação do TaskFlow"
          className="relative hidden flex-col justify-between overflow-hidden rounded-[22px] border border-white/[0.07] bg-[#0B0914] p-7 lg:flex"
        >
          <VioletWavesArtwork />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <TaskFlowLogo size={26} />
              <TaskFlowWordmark className="text-[16px]" />
            </div>

            {topActionLabel && onTopAction && (
              <button
                type="button"
                onClick={onTopAction}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition-colors hover:bg-white/[0.14] hover:text-white"
              >
                <span>{topActionLabel}</span>
                <span aria-hidden="true">→</span>
              </button>
            )}
          </div>

          <div className="relative z-10 space-y-5">
            <div key={slideIndex} className="tf-slide-text space-y-1.5">
              <p className="font-display text-[30px] font-semibold leading-[1.25] tracking-tight text-white">
                {currentSlide.line1}
              </p>
              <p className="font-display text-[30px] font-semibold leading-[1.25] tracking-tight text-white/95">
                {currentSlide.line2}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {SHOWCASE_SLIDES.map((slide, idx) => (
                <button
                  key={slide.line1}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`Destaque ${idx + 1}`}
                  className={`h-1 rounded-full transition-all ${
                    idx === slideIndex
                      ? "w-10 bg-white"
                      : "w-7 bg-white/25 hover:bg-white/45"
                  }`}
                />
              ))}
            </div>
          </div>
        </aside>

        <section className="tf-auth-form-panel tf-card-enter relative flex flex-col justify-center rounded-[22px] border border-white/[0.07] bg-gradient-to-b from-[#131223] via-[#10101B] to-[#0C0C15] px-6 py-9 sm:px-14 sm:py-12">
          <div className="hidden lg:absolute lg:top-5 lg:right-5 lg:block">
            <ThemeToggle />
          </div>

          <div className="mb-8 flex items-center justify-between lg:hidden">
            <div className="flex items-center gap-2">
              <TaskFlowLogo size={24} />
              <TaskFlowWordmark className="text-[15px]" />
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              {topActionLabel && onTopAction && (
                <button
                  type="button"
                  onClick={onTopAction}
                  className="rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-1 text-xs text-zinc-300"
                >
                  {topActionLabel} →
                </button>
              )}
            </div>
          </div>

          <div className="mx-auto w-full max-w-[390px]">
            <header className="mb-6">
              <h1 className="font-display text-[28px] font-semibold tracking-tight text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-xs leading-relaxed text-[#8B8BA8]">
                  {subtitle}
                </p>
              )}
            </header>

            {children}

            {footer && <div className="mt-6 text-center">{footer}</div>}
          </div>
        </section>
      </div>
    </div>
  );
}
