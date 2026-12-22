"use client";

import {
  Calendar,
  CalendarDays,
  LayoutGrid,
  MessageSquare,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Visão geral", icon: LayoutGrid, active: false },
  { label: "Conversas", icon: MessageSquare, active: false },
  { label: "Agenda", icon: CalendarDays, active: true },
  { label: "Calendário", icon: Calendar, active: false },
  { label: "Pacientes", icon: Users, active: false },
];

export function Sidebar() {
  return (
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
        {NAV_ITEMS.map(({ label, icon: Icon, active }) => (
          <a
            key={label}
            href="#"
            aria-current={active ? "page" : undefined}
            onClick={(e) => e.preventDefault()}
            className={
              active
                ? "relative flex items-center gap-2.5 px-2.5 py-2 rounded-lg bg-white text-zinc-900 font-medium border border-zinc-200/80 shadow-xs"
                : "flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-zinc-600 hover:bg-zinc-100 transition-colors"
            }
          >
            {active && (
              <span className="absolute -left-4 top-2 bottom-2 w-0.5 bg-orange-500 rounded-r-full" />
            )}
            <Icon
              className={`w-4 h-4 ${active ? "text-zinc-900" : "text-zinc-400"}`}
            />
            {label}
          </a>
        ))}
      </nav>
    </aside>
  );
}
