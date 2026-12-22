"use client";

import { ActionMenu } from "@/components/ActionMenu";
import { getMenuActions } from "@/domain/menu-rules";
import { formatTime, getInitials } from "@/domain/week-utils";
import {
  ActionType,
  Appointment,
  AppointmentStatus,
  Professional,
} from "@/types/appointment";

export const APPOINTMENT_GRID_COLS =
  "md:grid-cols-[64px_minmax(0,1fr)_200px_195px_40px]";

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
  professional?: Professional;
  referenceNow: Date;
  onAction: (appointmentId: string, action: ActionType) => void;
}

export function AppointmentRow({
  appointment,
  professional,
  referenceNow,
  onAction,
}: AppointmentRowProps) {
  const statusInfo = STATUS_META[appointment.status];

  return (
    <div
      className={`flex flex-col gap-3 px-4 py-3.5 hover:bg-zinc-50/70 transition-colors md:grid md:items-center md:gap-x-4 md:gap-y-0 ${APPOINTMENT_GRID_COLS}`}
    >
      <div className="flex items-center gap-3.5 min-w-0 md:contents">
        <span className="text-sm font-semibold tabular-nums text-zinc-900 w-12 shrink-0 md:w-auto">
          {formatTime(appointment.scheduledAt)}
        </span>

        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 text-xs font-medium flex items-center justify-center shrink-0">
            {getInitials(appointment.patientName)}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-900 truncate">
              {appointment.patientName}
            </p>
            <p className="text-xs text-zinc-500 truncate">
              {appointment.appointmentType}
              {professional && (
                <span className="md:hidden"> · {professional.name}</span>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pl-15 md:contents">
        <div className="hidden md:block min-w-0">
          {professional && (
            <>
              <p className="text-sm font-medium text-zinc-800 truncate">
                {professional.name}
              </p>
              <p className="text-xs text-zinc-500 truncate">
                {professional.specialty}
              </p>
            </>
          )}
        </div>

        <div className="min-w-0">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${statusInfo.badgeClass}`}
          >
            {statusInfo.label}
          </span>
        </div>

        <div className="flex justify-end shrink-0">
          <ActionMenu
            patientName={appointment.patientName}
            actions={getMenuActions(appointment, referenceNow)}
            onSelect={(action) => onAction(appointment.id, action)}
          />
        </div>
      </div>
    </div>
  );
}
