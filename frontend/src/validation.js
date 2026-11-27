export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 120;
export const DESCRIPTION_MAX_LENGTH = 1000;
export const HOURS_MIN = 1;
export const HOURS_MAX = 200;

export function validateTask({
  title,
  description,
  category,
  priority = "medium",
  status,
  due_date,
  estimated_hours,
}) {
  const errors = {};
  const trimmedTitle = (title || "").trim();
  const trimmedDescription = (description || "").trim();

  if (!trimmedTitle) {
    errors.title = "O título é obrigatório.";
  } else if (trimmedTitle.length < TITLE_MIN_LENGTH) {
    errors.title = `O título deve ter pelo menos ${TITLE_MIN_LENGTH} caracteres.`;
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `O título deve ter no máximo ${TITLE_MAX_LENGTH} caracteres.`;
  }

  if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = `A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`;
  }

  if (!category) {
    errors.category = "Selecione uma categoria.";
  }

  if (priority === "urgent" && !due_date) {
    errors.due_date = "Tarefas urgentes precisam de data limite.";
  }

  let parsedHours = null;
  if (
    estimated_hours !== "" &&
    estimated_hours !== null &&
    estimated_hours !== undefined
  ) {
    const numeric = Number(estimated_hours);
    if (
      !Number.isInteger(numeric) ||
      numeric < HOURS_MIN ||
      numeric > HOURS_MAX
    ) {
      errors.estimated_hours = `As horas estimadas devem ficar entre ${HOURS_MIN} e ${HOURS_MAX}.`;
    } else {
      parsedHours = numeric;
    }
  }

  const values = {
    title: trimmedTitle,
    description: trimmedDescription || null,
    category,
    priority,
    due_date: due_date || null,
    estimated_hours: parsedHours,
  };

  if (status !== undefined) {
    values.status = status;
  }

  return { errors, values };
}
