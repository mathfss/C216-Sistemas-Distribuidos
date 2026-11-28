import { expect, test } from "@playwright/test";

function uniqueSuffix() {
  return `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

async function signUpAndOnboard(page) {
  const id = uniqueSuffix();
  const email = `e2e-${id}@taskflow.dev`;

  await page.goto("/signup");
  await expect(
    page.getByRole("heading", { name: "Criar uma conta" }),
  ).toBeVisible();

  await page.getByLabel("Nome completo").fill(`Equipe E2E ${id}`);
  await page.getByLabel("E-mail").fill(email);
  await page.getByLabel("Senha", { exact: true }).fill("TaskFlow2026");
  await page
    .getByLabel("Confirmação de senha", { exact: true })
    .fill("TaskFlow2026");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Criar conta" }).click();

  await expect(
    page.getByRole("heading", { name: "Configure seu workspace" }),
  ).toBeVisible();
  await page.getByLabel("Nome do workspace").fill(`Workspace ${id}`);
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByLabel("Nome do primeiro projeto").fill("Plataforma E2E");
  await page.getByRole("button", { name: "Continuar" }).click();

  await page.getByRole("button", { name: "Pular convites e entrar" }).click();
  await expect(page.getByRole("heading", { name: "TaskFlow" })).toBeVisible();
}

test.describe("TaskFlow E2E Full-stack", () => {
  test("executa cadastro, onboarding, ciclo CRUD completo e persiste alterações após recarregar", async ({
    page,
  }) => {
    const id = uniqueSuffix();
    const originalTitle = `Implementar cache ${id}`;
    const editedTitle = `Implementar cache distribuido ${id}`;

    await signUpAndOnboard(page);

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

    // 4. Prova de persistencia no PostgreSQL e da sessao apos reload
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
    const title = `Revisar pipeline CI ${uniqueSuffix()}`;

    await signUpAndOnboard(page);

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
