export type AppointmentStatus =
  | "aguardando"
  | "confirmada"
  | "realizada"
  | "cancelada"
  | "nao_compareceu";

export type ActionType =
  | "confirmar"
  | "remarcar"
  | "cancelar"
  | "realizada"
  | "nao_compareceu";

export interface Professional {
  id: string;
  name: string;
  specialty: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  appointmentType: "Primeira consulta" | "Retorno";
  professionalId: string;
  /** Data e horário em formato ISO (ex: "2026-12-22T14:00:00-03:00") */
  scheduledAt: string;
  status: AppointmentStatus;
}

export interface MenuActionState {
  type: ActionType;
  label: string;
  enabled: boolean;
  destructive?: boolean;
}
