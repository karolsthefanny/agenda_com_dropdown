import { Appointment, MenuActionState } from "@/types/appointment";

/**
 * Caso de borda: quando scheduledAt === now, consideramos que o horário já passou.
 */
export function getMenuActions(
  appointment: Pick<Appointment, "status" | "scheduledAt">,
  now: Date = new Date()
): MenuActionState[] {
  const scheduledTime = new Date(appointment.scheduledAt).getTime();
  const hasPassed = scheduledTime <= now.getTime();
  const { status } = appointment;

  const isFinalized = status === "cancelada" || status === "realizada";
  const isPendingOrConfirmed =
    status === "aguardando" || status === "confirmada";

  return [
    {
      type: "confirmar",
      label: "Confirmar",
      enabled: status === "aguardando" && !hasPassed,
    },
    {
      type: "remarcar",
      label: "Remarcar",
      enabled: !isFinalized,
    },
    {
      type: "realizada",
      label: "Marcar como realizada",
      enabled: hasPassed && isPendingOrConfirmed,
    },
    {
      type: "nao_compareceu",
      label: "Não compareceu",
      enabled: hasPassed && isPendingOrConfirmed,
    },
    {
      type: "cancelar",
      label: "Cancelar",
      enabled: !isFinalized,
      destructive: true,
    },
  ];
}
