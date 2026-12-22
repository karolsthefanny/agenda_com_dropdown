"use client";

import { useMemo, useState } from "react";
import {
  Calendar,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  MessageSquare,
  Search,
  Users,
} from "lucide-react";
import { ActionType, Appointment, AppointmentStatus } from "@/types/appointment";
import { getMenuActions } from "@/domain/menu-rules";
import { ActionMenu } from "./ActionMenu";
import { createMockAppointments, PROFESSIONALS } from "@/data/mock-appointments";
import {
  addDays,
  formatDayHeading,
  formatTime,
  formatWeekRange,
  getInitials,
  getStartOfWeek,
  getWeekDays,
  getWeekdayShort,
  toDateKey,
} from "@/domain/week-utils";
import { FilterSelect } from "@/components/FilterSelect";

const STATUS_META: Record<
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

export function AgendaView() {
  const [today] = useState(() => new Date());
  const todayKey = toDateKey(today);

  const [appointments, setAppointments] = useState<Appointment[]>(() =>
    createMockAppointments(today)
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [weekStart, setWeekStart] = useState<Date>(() =>
    getStartOfWeek(today)
  );
  const [selectedDayKey, setSelectedDayKey] = useState<string>(todayKey);

  const [professionalFilter, setProfessionalFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  const professionalsById = useMemo(
    () => Object.fromEntries(PROFESSIONALS.map((p) => [p.id, p])),
    []
  );

  // Quantidade de consultas em cada dia da semana exibida
  const countByDay = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const apt of appointments) {
      const key = toDateKey(new Date(apt.scheduledAt));
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, [appointments]);

  // Consultas do dia selecionado com os filtros aplicados
  const filteredAppointments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return appointments
      .filter((apt) => toDateKey(new Date(apt.scheduledAt)) === selectedDayKey)
      .filter(
        (apt) =>
          professionalFilter === "all" ||
          apt.professionalId === professionalFilter
      )
      .filter((apt) => statusFilter === "all" || apt.status === statusFilter)
      .filter(
        (apt) => !query || apt.patientName.toLowerCase().includes(query)
      )
      .sort(
        (a, b) =>
          new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      );
  }, [
    appointments,
    selectedDayKey,
    professionalFilter,
    statusFilter,
    searchQuery,
  ]);

  const selectedDateObj = useMemo(() => {
    const [y, m, d] = selectedDayKey.split("-").map(Number);
    return new Date(y, m - 1, d);
  }, [selectedDayKey]);

  const hasActiveFilters =
    professionalFilter !== "all" ||
    statusFilter !== "all" ||
    searchQuery.trim() !== "";

  const isAtToday = selectedDayKey === todayKey;

  const weekDiff = Math.round(
    (weekStart.getTime() - getStartOfWeek(today).getTime()) /
    (7 * 24 * 60 * 60 * 1000)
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

  function handleAppointmentAction(
    appointmentId: string,
    action: ActionType
  ) {
    const target = appointments.find((a) => a.id === appointmentId);
    if (!target) return;

    if (action === "remarcar") {
      // Adianta 1 hora como ação imediata (no Bloco 4 podemos trocar por um modal!)
      const nextDate = new Date(target.scheduledAt);
      nextDate.setHours(nextDate.getHours() + 1);

      setAppointments((prev) =>
        prev.map((apt) =>
          apt.id === appointmentId
            ? {
                ...apt,
                scheduledAt: nextDate.toISOString(),
                status:
                  apt.status === "nao_compareceu" ? "aguardando" : apt.status,
              }
            : apt
        )
      );
      showToast(
        `Consulta de ${target.patientName} remarcada para ${formatTime(
          nextDate.toISOString()
        )}.`
      );
      return;
    }

    const nextStatusByAction: Record<
      Exclude<ActionType, "remarcar">,
      AppointmentStatus
    > = {
      confirmar: "confirmada",
      realizada: "realizada",
      nao_compareceu: "nao_compareceu",
      cancelar: "cancelada",
    };

    const nextStatus = nextStatusByAction[action];

    setAppointments((prev) =>
      prev.map((apt) =>
        apt.id === appointmentId ? { ...apt, status: nextStatus } : apt
      )
    );
    showToast(
      `${target.patientName}: status alterado para "${STATUS_META[nextStatus].label}".`
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900 flex">
      {/* Sidebar padrão Analu (desktop) */}
      <aside className="hidden md:flex md:w-56 flex-col border-r border-zinc-200 bg-[#FAFAFA] px-4 py-6 shrink-0">
        <div className="flex items-center justify-between px-2 mb-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/analu-logo.png"
            alt="analu"
            width={405}
            height={143}
            className="h-7 w-auto mix-blend-multiply"
          />
          <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 border border-zinc-200 rounded-full px-2 py-0.5 bg-white">
            Beta
          </span>
        </div>

        <div className="px-2 mb-2 flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          <span className="w-2.5 h-0.5 bg-orange-500 rounded-full" />
          Painel
        </div>

        <nav className="space-y-1 text-sm" aria-label="Navegação principal">
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <LayoutGrid className="w-4 h-4 text-zinc-400" />
            Visão geral
          </a>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <MessageSquare className="w-4 h-4 text-zinc-400" />
            Conversas
          </a>
          <a
            href="#"
            aria-current="page"
            onClick={(e) => e.preventDefault()}
            className="relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-white text-zinc-900 font-medium border border-zinc-200/80 shadow-xs"
          >
            <span className="absolute -left-4 top-2 bottom-2 w-0.5 bg-orange-500 rounded-r-full" />
            <CalendarDays className="w-4 h-4 text-zinc-900" />
            Agenda
          </a>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <Calendar className="w-4 h-4 text-zinc-400" />
            Calendário
          </a>
          <a
            href="#"
            onClick={(e) => e.preventDefault()}
            className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <Users className="w-4 h-4 text-zinc-400" />
            Pacientes
          </a>
        </nav>
      </aside>

      {/* Área principal */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 lg:px-10 max-w-5xl">
        {/* Cabeçalho */}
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

          {/* Navegação da semana */}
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

        {/* Faixa dos 7 dias da semana */}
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
                  className={`min-w-[84px] flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${isSelected
                    ? "bg-zinc-900 text-white border-zinc-900"
                    : "bg-white text-zinc-900 border-zinc-200 hover:bg-zinc-50"
                    }`}
                >
                  <div className="w-full flex items-center justify-between">
                    <span
                      className={`text-xs font-medium ${isSelected ? "text-zinc-300" : "text-zinc-500"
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
                    className={`text-xs mt-1.5 ${isSelected ? "text-zinc-300" : "text-zinc-500"
                      }`}
                  >
                    {count === 0
                      ? "0 consultas"
                      : count === 1
                        ? "1 consulta"
                        : `${count} consultas`}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Barra de busca e filtros */}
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
            options={[
              { value: "all", label: "Todos" },
              ...PROFESSIONALS.map((prof) => ({
                value: prof.id,
                label: prof.name,
              })),
            ]}
          />

          <FilterSelect
            label="Filtrar por status"
            prefix="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "Todos" },
              { value: "aguardando", label: "Aguardando confirmação" },
              { value: "confirmada", label: "Confirmadas" },
              { value: "realizada", label: "Realizadas" },
              { value: "cancelada", label: "Canceladas" },
              { value: "nao_compareceu", label: "Não compareceu" },
            ]}
          />
        </section>

        {/* Lista de consultas do dia */}
        <section aria-label="Consultas do dia">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-900">
              {formatDayHeading(selectedDateObj)}{" "}
              <span className="font-normal text-zinc-500">
                · {filteredAppointments.length}{" "}
                {filteredAppointments.length === 1 ? "consulta" : "consultas"}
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
              {filteredAppointments.map((apt) => {
                const prof = professionalsById[apt.professionalId];
                const statusInfo = STATUS_META[apt.status];

                return (
                  <div
                    key={apt.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-zinc-50/70 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="text-sm font-semibold tabular-nums text-zinc-900 w-12 shrink-0">
                        {formatTime(apt.scheduledAt)}
                      </span>

                      <div className="w-8 h-8 rounded-full border border-zinc-200 bg-zinc-50 text-zinc-600 text-xs font-medium flex items-center justify-center shrink-0">
                        {getInitials(apt.patientName)}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900 truncate">
                          {apt.patientName}
                        </p>
                        <p className="text-xs text-zinc-500 truncate">
                          {apt.appointmentType}
                          <span className="sm:hidden">
                            {" "}
                            · {prof?.name}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 pl-15 sm:pl-0">
                      <span className="hidden sm:inline text-sm text-zinc-500">
                        {prof?.name}
                      </span>

                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${statusInfo.badgeClass}`}
                      >
                        {statusInfo.label}
                      </span>

                      <ActionMenu
                        patientName={apt.patientName}
                        actions={getMenuActions(apt, today)}
                        onSelect={(action) =>
                          handleAppointmentAction(apt.id, action)
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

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
