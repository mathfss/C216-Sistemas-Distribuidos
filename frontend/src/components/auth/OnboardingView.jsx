import { useState } from "react";
import { TASK_CATEGORIES } from "../../constants/tasks";
import { completeOnboarding } from "../../services/auth";
import { UI_ALERT_ERROR, UI_FIELD_ERROR } from "../../styles/ui";
import {
  AUTH_INPUT,
  AUTH_PRIMARY_BTN,
  AUTH_PRIMARY_BTN_BASE,
  AUTH_SECONDARY_BTN_BASE,
  AuthLayout,
  AuthSpinner,
} from "./AuthLayout";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  {
    id: 1,
    title: "Configure seu workspace",
    subtitle:
      "Defina o espaço onde sua equipe vai organizar projetos e sprints.",
  },
  {
    id: 2,
    title: "Crie seu primeiro projeto",
    subtitle: "Já deixaremos sua primeira frente técnica pronta no painel.",
  },
  {
    id: 3,
    title: "Convide sua equipe",
    subtitle:
      "Opcional — você pode adicionar colegas agora ou convidar depois.",
  },
];

export function OnboardingView({ user, onComplete, onLogout }) {
  const [step, setStep] = useState(1);
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceDescription, setWorkspaceDescription] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectCategory, setProjectCategory] = useState("backend");
  const [projectDescription, setProjectDescription] = useState("");
  const [inviteInput, setInviteInput] = useState("");
  const [inviteEmails, setInviteEmails] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentStepMeta = STEPS[step - 1] ?? STEPS[0];

  function handleNextStep() {
    setErrors({});
    setSubmitError("");
    if (step === 1 && workspaceName.trim().length < 2) {
      setErrors({
        workspaceName: "Informe um nome com pelo menos 2 caracteres.",
      });
      return;
    }
    if (step === 2 && projectName.trim().length < 2) {
      setErrors({ projectName: "Informe o nome do primeiro projeto." });
      return;
    }
    setStep((prev) => Math.min(3, prev + 1));
  }

  function handleAddInvite() {
    const cleaned = inviteInput.trim().toLowerCase();
    if (!cleaned) return;
    if (!EMAIL_REGEX.test(cleaned)) {
      setErrors({ inviteInput: "Informe um e-mail válido para convidar." });
      return;
    }
    if (inviteEmails.includes(cleaned)) {
      setInviteInput("");
      return;
    }
    setInviteEmails((prev) => [...prev, cleaned]);
    setInviteInput("");
    setErrors((prev) => ({ ...prev, inviteInput: "" }));
  }

  function handleRemoveInvite(emailToRemove) {
    setInviteEmails((prev) => prev.filter((item) => item !== emailToRemove));
  }

  async function submitOnboarding({ skipInvites = false } = {}) {
    setSubmitError("");
    setErrors({});
    if (workspaceName.trim().length < 2) {
      setStep(1);
      setErrors({ workspaceName: "Informe o nome do workspace." });
      return;
    }
    if (projectName.trim().length < 2) {
      setStep(2);
      setErrors({ projectName: "Informe o nome do primeiro projeto." });
      return;
    }

    const pendingEmail = inviteInput.trim().toLowerCase();
    const finalInvites = skipInvites
      ? []
      : pendingEmail && EMAIL_REGEX.test(pendingEmail)
        ? Array.from(new Set([...inviteEmails, pendingEmail]))
        : inviteEmails;

    setIsSubmitting(true);
    try {
      const response = await completeOnboarding({
        workspace_name: workspaceName.trim(),
        workspace_description: workspaceDescription.trim() || null,
        project_name: projectName.trim(),
        project_category: projectCategory,
        project_description: projectDescription.trim() || null,
        invite_emails: finalInvites,
      });
      onComplete(response);
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={currentStepMeta.title}
      subtitle={currentStepMeta.subtitle}
      topActionLabel="Sair"
      onTopAction={onLogout}
      activeSlideIndex={step - 1}
    >
      <div className="mb-5 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-[#8A8AA8]">
          <span>
            Olá,{" "}
            <span className="font-medium text-zinc-200">{user?.full_name}</span>
          </span>
          <span className="font-mono text-[#A594FF]">Etapa {step} de 3</span>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {[1, 2, 3].map((idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-colors ${
                idx <= step ? "bg-[#7C6AF7]" : "bg-white/[0.08]"
              }`}
            />
          ))}
        </div>
      </div>

      {submitError && (
        <p role="alert" className={`${UI_ALERT_ERROR} mb-4`}>
          {submitError}
        </p>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-ws-name"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Nome do workspace
            </label>
            <input
              id="onboarding-ws-name"
              type="text"
              placeholder="Ex.: Engenharia Core, Studio Alpha"
              value={workspaceName}
              onChange={(event) => {
                setWorkspaceName(event.target.value);
                if (errors.workspaceName) setErrors({});
              }}
              className={AUTH_INPUT}
            />
            {errors.workspaceName && (
              <p role="alert" className={UI_FIELD_ERROR}>
                {errors.workspaceName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-ws-desc"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Descrição (opcional)
            </label>
            <textarea
              id="onboarding-ws-desc"
              rows={3}
              placeholder="Descreva rapidamente o foco da sua equipe..."
              value={workspaceDescription}
              onChange={(event) => setWorkspaceDescription(event.target.value)}
              className="w-full resize-none rounded-lg border border-white/[0.08] bg-[#1E1E2D] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-[#787896] transition-colors hover:border-white/[0.15] focus:border-[#7C6AF7] focus:bg-[#191926] focus:ring-2 focus:ring-[#7C6AF7]/25 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleNextStep}
            className={AUTH_PRIMARY_BTN}
          >
            Continuar
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-project-name"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Nome do primeiro projeto
            </label>
            <input
              id="onboarding-project-name"
              type="text"
              placeholder="Ex.: Plataforma API v2, App Web"
              value={projectName}
              onChange={(event) => {
                setProjectName(event.target.value);
                if (errors.projectName) setErrors({});
              }}
              className={AUTH_INPUT}
            />
            {errors.projectName && (
              <p role="alert" className={UI_FIELD_ERROR}>
                {errors.projectName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-project-category"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Frente técnica
            </label>
            <select
              id="onboarding-project-category"
              value={projectCategory}
              onChange={(event) => setProjectCategory(event.target.value)}
              className={`${AUTH_INPUT} tf-select`}
            >
              {TASK_CATEGORIES.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-project-desc"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              Objetivo (opcional)
            </label>
            <input
              id="onboarding-project-desc"
              type="text"
              placeholder="Ex.: Entregar MVP de autenticação e métricas"
              value={projectDescription}
              onChange={(event) => setProjectDescription(event.target.value)}
              className={AUTH_INPUT}
            />
          </div>

          <div className="grid grid-cols-[108px_1fr] items-center gap-2.5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className={AUTH_SECONDARY_BTN_BASE}
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={handleNextStep}
              className={AUTH_PRIMARY_BTN_BASE}
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="onboarding-invite-email"
              className="block text-[11px] font-medium text-[#9898B5]"
            >
              E-mail do membro (opcional)
            </label>
            <div className="flex gap-2">
              <input
                id="onboarding-invite-email"
                type="email"
                placeholder="colega@empresa.com"
                value={inviteInput}
                onChange={(event) => {
                  setInviteInput(event.target.value);
                  if (errors.inviteInput) setErrors({});
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddInvite();
                  }
                }}
                disabled={isSubmitting}
                className={AUTH_INPUT}
              />
              <button
                type="button"
                onClick={handleAddInvite}
                disabled={isSubmitting}
                className="h-11 shrink-0 rounded-lg border border-white/[0.1] bg-[#1E1E2D] px-3.5 text-xs font-medium text-zinc-200 transition-colors hover:bg-[#26263A]"
              >
                Adicionar
              </button>
            </div>
            {errors.inviteInput && (
              <p role="alert" className={UI_FIELD_ERROR}>
                {errors.inviteInput}
              </p>
            )}
          </div>

          {inviteEmails.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {inviteEmails.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#7C6AF7]/30 bg-[#7C6AF7]/12 px-2.5 py-1 text-xs text-[#D1C8FF]"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveInvite(item)}
                    aria-label={`Remover ${item}`}
                    className="text-zinc-400 hover:text-white"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={() => submitOnboarding({ skipInvites: false })}
              disabled={isSubmitting}
              className={AUTH_PRIMARY_BTN}
            >
              {isSubmitting && <AuthSpinner />}
              <span>
                {isSubmitting ? "Configurando..." : "Concluir configuração"}
              </span>
            </button>

            <div className="grid grid-cols-[108px_1fr] items-center gap-2.5">
              <button
                type="button"
                onClick={() => setStep(2)}
                disabled={isSubmitting}
                className={AUTH_SECONDARY_BTN_BASE}
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() => submitOnboarding({ skipInvites: true })}
                disabled={isSubmitting}
                className={AUTH_SECONDARY_BTN_BASE}
              >
                Pular convites e entrar
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
