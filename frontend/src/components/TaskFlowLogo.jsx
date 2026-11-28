import { useId } from "react";

export function TaskFlowLogo({ size = 24, className = "" }) {
  const id = useId();
  const foldId = `${id}-fold`;
  const upperId = `${id}-upper`;
  const lowerId = `${id}-lower`;
  const checkId = `${id}-check`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 drop-shadow-[0_0_8px_rgba(124,92,255,0.38)] ${className}`}
    >
      <defs>
        <linearGradient
          id={foldId}
          x1="10"
          y1="30"
          x2="24"
          y2="45"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#5B35D5" />
          <stop offset="100%" stopColor="#1E1148" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient
          id={upperId}
          x1="46"
          y1="12"
          x2="10"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#A182FF" />
          <stop offset="55%" stopColor="#7B52F4" />
          <stop offset="100%" stopColor="#5D36D6" />
        </linearGradient>
        <linearGradient
          id={lowerId}
          x1="18"
          y1="53"
          x2="52"
          y2="35"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#7F57F7" />
          <stop offset="55%" stopColor="#5B34D1" />
          <stop offset="100%" stopColor="#1F124A" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient
          id={checkId}
          x1="53"
          y1="20"
          x2="23"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#D1C0FF" />
          <stop offset="48%" stopColor="#9A78FF" />
          <stop offset="100%" stopColor="#764CF2" />
        </linearGradient>
      </defs>
      <path
        d="M10.5 31.5L18.5 39.5C20.2 41.2 22.6 41.2 24 39.6L26 37.2L17 28.2L10.5 31.5Z"
        fill={`url(#${foldId})`}
      />
      <path
        d="M8.8 30.2L24.5 13.4C26.4 11.4 29 10.4 31.8 10.6L44.8 11.7C47.7 12 49 15.3 47.1 17.5L43.5 21.5C42.6 22.5 41.3 23 40 23H30.2C28.8 23 27.5 23.6 26.5 24.6L16.2 35.1C14.7 36.6 12.2 36.7 10.6 35.2L9.2 33.9C7.8 32.7 7.6 31.4 8.8 30.2Z"
        fill={`url(#${upperId})`}
      />
      <path
        d="M17.2 45.4L21.5 41.2C22.8 40 24.9 40 26.2 41.3L31.4 46.5C32.4 47.5 34.1 47.5 35.1 46.5L49.4 32.4C50.6 31.2 52.6 31.8 53 33.5C53.4 35.2 52.9 37 51.6 38.2L39.6 50.6C37.6 52.7 34.7 53.7 31.9 53.4L20.4 52C16.7 51.5 14.7 47.9 17.2 45.4Z"
        fill={`url(#${lowerId})`}
      />
      <path
        d="M24.2 31.8L32.8 40.4L52.6 20.6"
        stroke={`url(#${checkId})`}
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TaskFlowWordmark({ className = "text-[15px]" }) {
  return (
    <span className={`font-sans font-bold tracking-tight ${className}`}>
      <span className="text-white">Task</span>
      <span className="bg-gradient-to-r from-[#7C5CFF] to-[#A78BFA] bg-clip-text text-transparent">
        Flow
      </span>
    </span>
  );
}
