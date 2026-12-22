"use client";

import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Appointment } from "@/types/appointment";
import {
  combineDateAndTime,
  formatDayHeading,
  formatShortDate,
  formatTime,
  toDateKey,
  toTimeValue,
} from "@/domain/week-utils";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalDialogProps {
  title: string;
  descriptionId?: string;
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  children: React.ReactNode;
}

function ModalDialog({
  title,
  descriptionId,
  initialFocusRef,
  onClose,
  children,
}: ModalDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let previousFocus: HTMLElement | null = null;

    // Aguarda um frame para rodar depois do retorno de foco do ActionMenu ao fechar.
    const frameId = requestAnimationFrame(() => {
      if (document.activeElement instanceof HTMLElement) {
        previousFocus = document.activeElement;
      }
      (initialFocusRef?.current ?? dialogRef.current)?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [initialFocusRef]);

  return createPortal(
    <div
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/40 p-4 backdrop-blur-[1px]"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <h2
            id={titleId}
            className="text-base font-semibold tracking-tight text-zinc-900"
          >
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="-mr-1 -mt-1 rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {children}
      </div>
    </div>,
    document.body
  );
}

interface CancelAppointmentModalProps {
  appointment: Appointment;
  onClose: () => void;
  onConfirm: () => void;
}

export function CancelAppointmentModal({
  appointment,
  onClose,
  onConfirm,
}: CancelAppointmentModalProps) {
  const descriptionId = useId();
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const scheduledDate = new Date(appointment.scheduledAt);

  return (
    <ModalDialog
      title="Cancelar consulta"
      descriptionId={descriptionId}
      initialFocusRef={backButtonRef}
      onClose={onClose}
    >
      <p id={descriptionId} className="mt-2 text-sm text-zinc-600">
        Tem certeza que deseja cancelar esta consulta?
      </p>

      <div className="mt-4 rounded-xl border border-zinc-200 bg-[#FAFAFA] px-4 py-3 text-sm">
        <p className="font-medium text-zinc-900">{appointment.patientName}</p>
        <p className="mt-0.5 text-zinc-500">
          {formatDayHeading(scheduledDate)} às{" "}
          {formatTime(appointment.scheduledAt)}
        </p>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2">
        <button
          ref={backButtonRef}
          type="button"
          onClick={onClose}
          className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
        >
          Voltar
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:ring-offset-2"
        >
          Cancelar consulta
        </button>
      </div>
    </ModalDialog>
  );
}

interface RescheduleAppointmentModalProps {
  appointment: Appointment;
  onClose: () => void;
  onSave: (newDate: Date) => void;
}

export function RescheduleAppointmentModal({
  appointment,
  onClose,
  onSave,
}: RescheduleAppointmentModalProps) {
  const initialDate = new Date(appointment.scheduledAt);
  const [dateValue, setDateValue] = useState(() => toDateKey(initialDate));
  const [timeValue, setTimeValue] = useState(() => toTimeValue(initialDate));
  const [error, setError] = useState<string | null>(null);

  const descriptionId = useId();
  const dateInputId = useId();
  const timeInputId = useId();
  const dateInputRef = useRef<HTMLInputElement>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = combineDateAndTime(dateValue.trim(), timeValue.trim());
    if (!parsed) {
      setError("Informe uma data e um horário válidos.");
      return;
    }

    onSave(parsed);
  }

  return (
    <ModalDialog
      title="Remarcar consulta"
      descriptionId={descriptionId}
      initialFocusRef={dateInputRef}
      onClose={onClose}
    >
      <p id={descriptionId} className="mt-1.5 text-sm text-zinc-500">
        <span className="font-medium text-zinc-900">
          {appointment.patientName}
        </span>{" "}
        · atual em {formatShortDate(initialDate)} às{" "}
        {formatTime(appointment.scheduledAt)}
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor={dateInputId}
              className="block text-xs font-medium text-zinc-600 mb-1.5"
            >
              Nova data
            </label>
            <input
              ref={dateInputRef}
              id={dateInputId}
              type="date"
              required
              value={dateValue}
              aria-invalid={Boolean(error && !dateValue.trim())}
              onChange={(event) => {
                setDateValue(event.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
          </div>

          <div>
            <label
              htmlFor={timeInputId}
              className="block text-xs font-medium text-zinc-600 mb-1.5"
            >
              Novo horário
            </label>
            <input
              id={timeInputId}
              type="time"
              required
              value={timeValue}
              aria-invalid={Boolean(error && !timeValue.trim())}
              onChange={(event) => {
                setTimeValue(event.target.value);
                if (error) setError(null);
              }}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs text-rose-600">
            {error}
          </p>
        )}

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          >
            Voltar
          </button>
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2"
          >
            Salvar horário
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
