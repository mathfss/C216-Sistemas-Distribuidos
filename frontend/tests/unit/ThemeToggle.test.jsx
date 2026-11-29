import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "../../src/components/ThemeToggle";

function mockMatchMedia(prefersDark) {
  const listeners = new Set();
  const mq = {
    matches: prefersDark,
    media: "(prefers-color-scheme: dark)",
    addEventListener: (_event, cb) => listeners.add(cb),
    removeEventListener: (_event, cb) => listeners.delete(cb),
    dispatch: (nextDark) => {
      mq.matches = nextDark;
      for (const cb of listeners) {
        cb({ matches: nextDark });
      }
    },
  };
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => mq),
  );
  return mq;
}

describe("ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    let meta = document.querySelector('meta[name="color-scheme"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "color-scheme");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "light dark");
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("alterna para tema claro, persiste override e volta ao padrão do sistema ao reverter", async () => {
    const user = userEvent.setup();
    mockMatchMedia(true);

    render(<ThemeToggle />);
    const meta = document.querySelector('meta[name="color-scheme"]');
    expect(meta).toHaveAttribute("content", "light dark");

    const toggleBtn = screen.getByRole("button");
    await user.click(toggleBtn);

    expect(window.localStorage.getItem("color-scheme")).toBe("light");
    expect(meta).toHaveAttribute("content", "light");

    await user.click(toggleBtn);

    expect(window.localStorage.getItem("color-scheme")).toBeNull();
    expect(meta).toHaveAttribute("content", "light dark");
  });

  it("sincroniza alteração de tema disparada por outra aba via storage event", () => {
    mockMatchMedia(true);
    render(<ThemeToggle />);

    const meta = document.querySelector('meta[name="color-scheme"]');
    expect(meta).toHaveAttribute("content", "light dark");

    act(() => {
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "color-scheme",
          newValue: "light",
        }),
      );
    });

    expect(meta).toHaveAttribute("content", "light");
  });
});
