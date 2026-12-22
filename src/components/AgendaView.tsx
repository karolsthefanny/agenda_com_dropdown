"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { ActionType, Appointment, AppointmentStatus } from "@/types/appointment";
import {
  CancelAppointmentModal,
  RescheduleAppointmentModal,
} from "@/components/AppointmentModals";
import {
  APPOINTMENT_GRID_COLS,
  AppointmentRow,
  STATUS_META,
} from "@/components/AppointmentRow";
import { FilterSelect } from "@/components/FilterSelect";
import { Sidebar } from "@/components/Sidebar";
import { createMockAppointments, PROFESSIONALS } from "@/data/mock-appointments";
import {
  addDays,
  formatDayHeading,
  formatShortDate,
  formatTime,
  formatWeekRange,
  getStartOfWeek,
  getWeekDays,
  getWeekdayShort,
  parseDateKey,
  toDateKey,
} from "@/domain/week-utils";

const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

const PROFESSIONALS_BY_ID = Object.fromEntries(
  PROFESSIONALS.map((p) => [p.id, p])
);

const VALID_PROFESSIONAL_IDS = new Set(PROFESSIONALS.map((p) => p.id));
const VALID_STATUSES = new Set<string>(Object.keys(STATUS_META));

const PROFESSIONAL_FILTER_OPTIONS = [
  { value: "all", label: "Todos" },
  ...PROFESSIONALS.map((prof) => ({ value: prof.id, label: prof.name })),
];

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "aguardando", label: "Aguardando confirmação" },
  { value: "confirmada", label: "Confirmadas" },
  { value: "realizada", label: "Realizadas" },
  { value: "cancelada", label: "Canceladas" },
  { value: "nao_compareceu", label: "Não compareceu" },
];

const NEXT_STATUS_BY_ACTION: Record<
  Exclude<ActionType, "remarcar" | "cancelar">,
  AppointmentStatus
> = {
  confirmar: "confirmada",
  realizada: "realizada",
  nao_compareceu: "nao_compareceu",
};

function formatAppointmentCount(count: number) {
  return `${count} ${count === 1 ? "consulta" : "consultas"}`;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function AgendaView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [today] = useState(() => new Date());
  const todayKey = toDateKey(today);

  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    createMockAppointments(today)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<Appointment | null>(null);
  const [pendingReschedule, setPendingReschedule] =
    useState<Appointment | null>(null);

  const [selectedDayKey, setSelectedDayKey] = useState(() => {
    const dayParam = searchParams.get("day");
    return dayParam && parseDateKey(dayParam) ? dayParam : todayKey;
  });
  const [weekStart, setWeekStart] = useState(() => {
    const dayParam = searchParams.get("day");
    const parsed = dayParam ? parseDateKey(dayParam) : null;
    return getStartOfWeek(parsed ?? today);
  });

  const [professionalFilter, setProfessionalFilter] = useState(() => {
    const profParam = searchParams.get("prof");
    return profParam && VALID_PROFESSIONAL_IDS.has(profParam)
      ? profParam
      : "all";
  });
  const [statusFilter, setStatusFilter] = useState(() => {
    const statusParam = searchParams.get("status");
    return statusParam && VALID_STATUSES.has(statusParam) ? statusParam : "all";
  });
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("q") ?? ""
  );

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());

    if (selectedDayKey !== todayKey) {
      params.set("day", selectedDayKey);
    } else {
      params.delete("day");
    }

    if (professionalFilter !== "all") {
      params.set("prof", professionalFilter);
    } else {
      params.delete("prof");
    }

    if (statusFilter !== "all") {
      params.set("status", statusFilter);
    } else {
      params.delete("status");
    }

    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      params.set("q", trimmedQuery);
    } else {
      params.delete("q");
    }

    const nextQuery = params.toString();
    if (nextQuery === searchParams.toString()) return;

    router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
      scroll: false,
    });
  }, [
    selectedDayKey,
    todayKey,
    professionalFilter,
    statusFilter,
    searchQuery,
    pathname,
    router,
    searchParams,
  ]);

  const weekDays = getWeekDays(weekStart);

  const countByDay: Record<string, number> = {};
  for (const apt of appointments) {
    const key = toDateKey(new Date(apt.scheduledAt));
    countByDay[key] = (countByDay[key] ?? 0) + 1;
  }

  const normalizedQuery = normalizeText(searchQuery.trim());
  const filteredAppointments = appointments
    .filter((apt) => toDateKey(new Date(apt.scheduledAt)) === selectedDayKey)
    .filter(
      (apt) =>
        professionalFilter === "all" || apt.professionalId === professionalFilter
    )
    .filter((apt) => statusFilter === "all" || apt.status === statusFilter)
    .filter(
      (apt) =>
        !normalizedQuery ||
        normalizeText(apt.patientName).includes(normalizedQuery)
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    );

  const selectedDate = parseDateKey(selectedDayKey) ?? today;

  const hasActiveFilters =
    professionalFilter !== "all" ||
    statusFilter !== "all" ||
    normalizedQuery !== "";

  const isAtToday = selectedDayKey === todayKey;

  const weekDiff = Math.round(
    (weekStart.getTime() - getStartOfWeek(today).getTime()) / MS_PER_WEEK
  );
  const weekBadge =
    weekDiff === 0
      ? "Esta semana"
      : weekDiff === -1
        ? "Semana passada"
        : weekDiff === 1
          ? "Próxima semana"
          : null;

  function handlePrevWeek() {
    const prev = addDays(weekStart, -7);
    setWeekStart(prev);
    setSelectedDayKey(toDateKey(prev));
  }

  function handleNextWeek() {
    const next = addDays(weekStart, 7);
    setWeekStart(next);
    setSelectedDayKey(toDateKey(next));
  }

  function handleToday() {
    setWeekStart(getStartOfWeek(today));
    setSelectedDayKey(todayKey);
  }

  function handleClearFilters() {
    setProfessionalFilter("all");
    setStatusFilter("all");
    setSearchQuery("");
  }

  function showToast(message: string) {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((current) => (current === message ? null : current));
    }, 3000);
  }

  function handleAppointmentAction(appointmentId: string, action: ActionType) {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target) return;

    if (action === "cancelar") {
      setPendingCancel(target);
      return;
    }

    if (action === "remarcar") {
      setPendingReschedule(target);
      return;
    }

    const nextStatus = NEXT_STATUS_BY_ACTION[action];

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: nextStatus } : apt
      )
    );
    showToast(
      `${target.patientName}: status alterado para "${STATUS_META[nextStatus].label}".`
    );
  }

  function handleConfirmCancel() {
    if (!pendingCancel) return;

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === pendingCancel.id ? { ...apt, status: "cancelada" } : apt
      )
    );
    showToast(
      `${pendingCancel.patientName}: status alterado para "${STATUS_META.cancelada.label}".`
    );
    setPendingCancel(null);
  }

  function handleSaveReschedule(nextDate: Date) {
    if (!pendingReschedule) return;

    const nextIso = nextDate.toISOString();
    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === pendingReschedule.id
          ? {
              ...apt,
              scheduledAt: nextIso,
              status:
                apt.status === "nao_compareceu" ? "aguardando" : apt.status,
            }
          : apt
      )
    );
    showToast(
      `Consulta de ${pendingReschedule.patientName} remarcada para ${formatShortDate(
        nextDate
      )} às ${formatTime(nextIso)}.`
    );
    setPendingReschedule(null);
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex">
      <Sidebar />

      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 lg:px-10 max-w-5xl">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400 mb-1">
              <span className="w-2.5 h-0.5 bg-orange-500 rounded-full" />
              Painel · Agenda semanal
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
              Agenda
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5 flex items-center gap-2">
              <span>{formatWeekRange(weekDays)}</span>
              {weekBadge && (
                <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600">
                  {weekBadge}
                </span>
              )}
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-white p-0.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={handlePrevWeek}
              aria-label="Semana anterior"
              className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToday}
              disabled={isAtToday}
              className="mx-0.5 px-3 py-1 text-sm font-medium rounded-md border transition-colors enabled:border-orange-500 enabled:text-orange-600 enabled:hover:bg-orange-500 enabled:hover:text-white enabled:cursor-pointer disabled:border-transparent disabled:text-zinc-400 disabled:cursor-default"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={handleNextWeek}
              aria-label="Próxima semana"
              className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-md transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </header>

        <section aria-label="Dias da semana" className="mb-6">
          <div className="grid grid-cols-7 gap-2 overflow-x-auto pb-1">
            {weekDays.map((day) => {
              const key = toDateKey(day);
              const isSelected = key === selectedDayKey;
              const isToday = key === todayKey;
              const count = countByDay[key] ?? 0;

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedDayKey(key)}
                  aria-pressed={isSelected}
                  className={`min-w-[84px] flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-white text-zinc-900 border-zinc-200 hover:bg-zinc-50"
                  }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span
                      className={`text-xs font-medium ${
                        isSelected ? "text-zinc-300" : "text-zinc-500"
                      }`}
                    >
                      {getWeekdayShort(day)} {day.getDate()}
                    </span>
                    {isToday && (
                      <span
                        title="Hoje"
                        className="w-2 h-2 rounded-full bg-orange-500"
                      />
                    )}
                  </div>
                  <span
                    className={`text-xs mt-1.5 ${
                      isSelected ? "text-zinc-300" : "text-zinc-500"
                    }`}
                  >
                    {formatAppointmentCount(count)}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-label="Filtros da agenda"
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar paciente pelo nome..."
              aria-label="Buscar paciente pelo nome"
              className="w-full rounded-lg border border-zinc-200 bg-white pl-9 pr-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400"
            />
          </div>

          <FilterSelect
            label="Filtrar por profissional"
            prefix="Profissional"
            value={professionalFilter}
            onChange={setProfessionalFilter}
            options={PROFESSIONAL_FILTER_OPTIONS}
          />

          <FilterSelect
            label="Filtrar por status"
            prefix="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={STATUS_FILTER_OPTIONS}
          />
        </section>

        <section aria-label="Consultas do dia">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-900">
              {formatDayHeading(selectedDate)}{" "}
              <span className="font-normal text-zinc-500">
                · {formatAppointmentCount(filteredAppointments.length)}
              </span>
            </h2>
          </div>

          {filteredAppointments.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-[#FAFAFA] px-6 py-12 text-center">
              <p className="text-sm font-medium text-zinc-900">
                Nenhuma consulta encontrada
              </p>
              <p className="text-sm text-zinc-500 mt-1">
                {hasActiveFilters
                  ? "Tente ajustar os filtros ou a busca por nome."
                  : "Não há consultas agendadas para este dia."}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 inline-flex items-center rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-zinc-200 bg-white divide-y divide-zinc-100">
              <div
                className={`hidden md:grid md:items-center md:gap-x-4 px-4 py-2.5 bg-[#FAFAFA] rounded-t-xl text-[11px] font-medium uppercase tracking-wider text-zinc-400 ${APPOINTMENT_GRID_COLS}`}
              >
                <span>Horário</span>
                <span>Paciente</span>
                <span>Profissional</span>
                <span>Status</span>
                <span className="sr-only">Ações</span>
              </div>
              {filteredAppointments.map((apt) => (
                <AppointmentRow
                  key={apt.id}
                  appointment={apt}
                  professional={PROFESSIONALS_BY_ID[apt.professionalId]}
                  referenceNow={today}
                  onAction={handleAppointmentAction}
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {pendingCancel && (
        <CancelAppointmentModal
          appointment={pendingCancel}
          onClose={() => setPendingCancel(null)}
          onConfirm={handleConfirmCancel}
        />
      )}

      {pendingReschedule && (
        <RescheduleAppointmentModal
          key={pendingReschedule.id}
          appointment={pendingReschedule}
          onClose={() => setPendingReschedule(null)}
          onSave={handleSaveReschedule}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm text-white shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
