import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../../src/App";

describe("App", () => {
  it("mostra o cabeçalho do TaskFlow", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: "TaskFlow" }),
    ).toBeInTheDocument();
  });
});
