import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DatePicker } from "../../src/components/DatePicker";

describe("DatePicker", () => {
  it("abre o calendário, troca mês/ano pelos selects e seleciona uma data", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<DatePicker id="due" value="" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Definir prazo" }));
    expect(
      screen.getByRole("dialog", { name: "Selecionar data" }),
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Mês"), "11");
    await user.selectOptions(screen.getByLabelText("Ano"), "2026");
    await user.click(screen.getByRole("button", { name: "15" }));

    expect(onChange).toHaveBeenCalledWith("2026-12-15");
  });

  it("permite limpar uma data selecionada pelo botão rápido", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<DatePicker id="due" value="2026-12-20" onChange={onChange} />);

    expect(screen.getByText("20 dez, 2026")).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: "Limpar data limite" }),
    );

    expect(onChange).toHaveBeenCalledWith("");
  });
});
