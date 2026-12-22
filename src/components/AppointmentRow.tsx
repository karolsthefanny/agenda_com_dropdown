"use client";

import { ActionMenu } from "@/components/ActionMenu";
import { getMenuActions } from "@/domain/menu-rules";
import { formatTime, getInitials } from "@/domain/week-utils";
import { ActionType, Appointment, AppointmentStatus } from "@/types/appointment";

export const STATUS_META: Record<
  AppointmentStatus,
  { label: string; badgeClass: string }
> = {
  aguardando: {
    label: "Aguardando confirmação",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200/80",
  },
  confirmada: {
    label: "Confirmada",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  },
  realizada: {
    label: "Realizada",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
  cancelada: {
    label: "Cancelada",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200/80",
  },
  nao_compareceu: {
    label: "Não compareceu",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200/80",
  },
};

interface AppointmentRowProps {
  appointment: Appointment;
  professionalName?: string;
  referenceNow: Date;
  onAction: (appointmentId: string, action: ActionType) => void;
}

export function AppointmentRow({
  appointment,
  professionalName,
  referenceNow,
  onAction,
}: AppointmentRowProps) {
  const statusInfo = STATUS_META[appointment.status];

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-zinc-50/70 transition-colors">
      <div className="flex items-center gap-3.5 min-w-0">
        <span className="text-sm font-semibold tabular-nums text-zinc-900 w-12 shrink-0">
          {formatTime(appointment.scheduledAt)}
        </span>

        <div className="w-8 h-8 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 text-xs font-medium flex items-center justify-center shrink-0">
          {getInitials(appointment.patientName)}
        </div>

        <div className="min-w-0">
          <p className="text-sm font-medium text-zinc-900 truncate">
            {appointment.patientName}
          </p>
          <p className="text-xs text-zinc-500 truncate">
            {appointment.appointmentType}
            {professionalName && (
              <span className="sm:hidden"> · {professionalName}</span>
            )}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-end gap-4 pl-15 sm:pl-0">
        <span className="hidden sm:inline text-sm text-zinc-500">
          {professionalName}
        </span>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${statusInfo.badgeClass}`}
        >
          {statusInfo.label}
        </span>

        <ActionMenu
          patientName={appointment.patientName}
          actions={getMenuActions(appointment, referenceNow)}
          onSelect={(action) => onAction(appointment.id, action)}
        />
      </div>
    </div>
  );
}
