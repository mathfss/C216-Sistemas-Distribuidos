import { useEffect, useState } from "react";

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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className="w-full max-w-md rounded-lg border border-white/[0.1] bg-[#141518] p-5 text-zinc-100"
      >
        <h2
          id="delete-modal-title"
          className="text-base font-semibold text-zinc-100"
        >
          Excluir tarefa
        </h2>

        <p className="mt-2 text-[13px] text-zinc-400">
          Tem certeza que deseja excluir a tarefa{" "}
          <span className="font-medium text-zinc-100">{task.title}</span>? Essa
          ação não pode ser desfeita.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-md border border-red-400/25 bg-red-500/10 p-2.5 text-xs text-red-300"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-md border border-white/[0.08] bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08] hover:text-zinc-100 disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="rounded-md bg-red-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-red-500 disabled:opacity-50"
          >
            {isDeleting ? "Excluindo..." : "Confirmar exclusão"}
          </button>
        </div>
      </div>
    </div>
  );
}
