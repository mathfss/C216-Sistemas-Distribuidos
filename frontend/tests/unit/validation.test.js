import { describe, expect, it } from "vitest";
import { validateTask } from "../../src/validation";

describe("validateTask", () => {
  it("valida payload válido e normaliza campos vazios", () => {
    const result = validateTask({
      title: "  Ajustar cache  ",
      description: "   ",
      category: "backend",
      priority: "high",
      due_date: "",
      estimated_hours: "6",
    });

    expect(result.errors).toEqual({});
    expect(result.values).toEqual({
      title: "Ajustar cache",
      description: null,
      category: "backend",
      priority: "high",
      due_date: null,
      estimated_hours: 6,
    });
  });

  it("rejeita título vazio, curto ou longo demais", () => {
    expect(
      validateTask({ title: "   ", category: "backend" }).errors.title,
    ).toBe("O título é obrigatório.");

    expect(
      validateTask({ title: "ab", category: "backend" }).errors.title,
    ).toContain("pelo menos 3");

    expect(
      validateTask({ title: "a".repeat(121), category: "backend" }).errors
        .title,
    ).toContain("no máximo 120");
  });

  it("exige data limite para tarefas urgentes", () => {
    const result = validateTask({
      title: "Incidente em produção",
      category: "devops",
      priority: "urgent",
      due_date: "",
    });

    expect(result.errors.due_date).toBe(
      "Tarefas urgentes precisam de data limite.",
    );
  });

  it("valida faixa de horas estimadas", () => {
    const invalidLow = validateTask({
      title: "Revisar logs",
      category: "backend",
      estimated_hours: "0",
    });
    expect(invalidLow.errors.estimated_hours).toBeDefined();

    const invalidHigh = validateTask({
      title: "Revisar logs",
      category: "backend",
      estimated_hours: "201",
    });
    expect(invalidHigh.errors.estimated_hours).toBeDefined();
  });
});
