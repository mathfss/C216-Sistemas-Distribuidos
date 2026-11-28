import { expect, test } from "@playwright/test";

function uniqueTitle(prefix) {
  return `${prefix} ${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

test.describe("TaskFlow E2E Full-stack", () => {
  test("executa ciclo CRUD completo e persiste alterações após recarregar a página", async ({
    page,
  }) => {
    const originalTitle = uniqueTitle("Implementar cache");
    const editedTitle = uniqueTitle("Implementar cache distribuido");

    await page.goto("/");
    await expect(page.getByRole("heading", { name: "TaskFlow" })).toBeVisible();

    // 1. Criacao
    await page.getByRole("button", { name: "+ Nova tarefa" }).click();
    const createDialog = page.getByRole("dialog");
    await createDialog.getByLabel("Título").fill(originalTitle);
    await createDialog
      .getByLabel("Descrição")
      .fill("Validar persistencia real no PostgreSQL");
    await createDialog.getByLabel("Categoria").selectOption("backend");
    await createDialog.getByLabel("Prioridade").selectOption("high");
    await createDialog.getByLabel("Horas estimadas").fill("4");
    await createDialog.getByRole("button", { name: "Criar tarefa" }).click();

    const createdCard = page
      .getByRole("listitem")
      .filter({ hasText: originalTitle });
    await expect(createdCard).toBeVisible();
    await expect(createdCard).toContainText("Pendente");

    // 2. Edicao
    await createdCard.getByRole("button", { name: "Editar" }).click();
    const editDialog = page.getByRole("dialog");
    await editDialog.getByLabel("Título").fill(editedTitle);
    await editDialog.getByRole("button", { name: "Salvar alterações" }).click();

    const editedCard = page
      .getByRole("listitem")
      .filter({ hasText: editedTitle });
    await expect(editedCard).toBeVisible();

    // 3. Mudanca rapida de status
    await editedCard.getByRole("button", { name: "Iniciar" }).click();
    await expect(editedCard).toContainText("Em progresso");

    await editedCard.getByRole("button", { name: "Concluir" }).click();
    await expect(editedCard).toContainText("Concluída");

    // 4. Prova de persistencia no PostgreSQL apos reload
    await page.reload();
    await expect(editedCard).toBeVisible();
    await expect(editedCard).toContainText("Concluída");

    // 5. Exclusao com confirmacao
    await editedCard.getByRole("button", { name: "Excluir" }).click();
    const deleteDialog = page.getByRole("dialog");
    await deleteDialog
      .getByRole("button", { name: "Confirmar exclusão" })
      .click();
    await expect(editedCard).toBeHidden();

    await page.reload();
    await expect(editedCard).toBeHidden();
  });

  test("bloqueia tarefa ativa duplicada na mesma categoria e preserva o formulário", async ({
    page,
  }) => {
    const title = uniqueTitle("Revisar pipeline CI");

    await page.goto("/");

    // Primeiro cadastro
    await page.getByRole("button", { name: "+ Nova tarefa" }).click();
    let dialog = page.getByRole("dialog");
    await dialog.getByLabel("Título").fill(title);
    await dialog.getByLabel("Categoria").selectOption("devops");
    await dialog.getByRole("button", { name: "Criar tarefa" }).click();

    const card = page.getByRole("listitem").filter({ hasText: title });
    await expect(card).toBeVisible();

    // Tentativa duplicada na mesma categoria
    await page.getByRole("button", { name: "+ Nova tarefa" }).click();
    dialog = page.getByRole("dialog");
    await dialog.getByLabel("Título").fill(title);
    await dialog.getByLabel("Categoria").selectOption("devops");
    await dialog.getByRole("button", { name: "Criar tarefa" }).click();

    await expect(dialog.getByRole("alert")).toHaveText(
      "Já existe uma tarefa ativa com esse título nessa categoria",
    );
    await expect(dialog.getByLabel("Título")).toHaveValue(title);

    await dialog.getByRole("button", { name: "Cancelar" }).click();

    // Limpa a tarefa criada
    await card.getByRole("button", { name: "Excluir" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Confirmar exclusão" })
      .click();
    await expect(card).toBeHidden();
  });
});
