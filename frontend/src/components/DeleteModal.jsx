import { useEffect, useState } from "react";
import {
  UI_ALERT_ERROR,
  UI_BACKDROP,
  UI_BTN_DANGER,
  UI_BTN_SECONDARY,
  UI_MODAL_SURFACE,
} from "../styles/ui";

export function DeleteModal({ task, onConfirm, onClose }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !isDeleting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDeleting, onClose]);

  async function handleConfirm() {
    setError("");
    setIsDeleting(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className={`${UI_BACKDROP} flex items-center justify-center p-4`}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className={`${UI_MODAL_SURFACE} w-full max-w-md overflow-hidden`}
      >
        <div className="flex items-start gap-3 px-5 pt-5 pb-4">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-400/25 bg-rose-500/12 text-rose-300"
          >
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M3 4.5h10M6 4.5V3.25A.75.75 0 0 1 6.75 2.5h2.5a.75.75 0 0 1 .75.75V4.5M5 4.5l.5 8.25a1 1 0 0 0 1 .95h3a1 1 0 0 0 1-.95L11 4.5" />
            </svg>
          </span>

          <div className="min-w-0 flex-1">
            <h2
              id="delete-modal-title"
              className="text-sm font-semibold text-zinc-100"
            >
              Excluir tarefa
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#8A8AA6]">
              Tem certeza que deseja excluir{" "}
              <span className="font-medium text-zinc-100">{task.title}</span>?
              Essa ação não pode ser desfeita.
            </p>
            {error && (
              <p role="alert" className={`${UI_ALERT_ERROR} mt-3`}>
                {error}
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[#242536] bg-[#12131C] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className={UI_BTN_SECONDARY}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className={UI_BTN_DANGER}
          >
            {isDeleting ? "Excluindo..." : "Confirmar exclusão"}
          </button>
        </div>
      </div>
    </div>
  );
}
