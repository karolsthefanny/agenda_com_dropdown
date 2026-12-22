import { describe, it, expect } from "vitest";
import { getMenuActions } from "./menu-rules";
import { ActionType, AppointmentStatus } from "@/types/appointment";

const NOW = new Date("2026-12-22T12:00:00-03:00");
const FUTURE = "2026-12-22T15:00:00-03:00";
const PAST = "2026-12-22T09:00:00-03:00";
const EXACT_NOW = "2026-12-22T12:00:00-03:00";

function getEnabledTypes(status: AppointmentStatus, scheduledAt: string): ActionType[] {
  return getMenuActions({ status, scheduledAt }, NOW)
    .filter((action) => action.enabled)
    .map((action) => action.type);
}

describe("getMenuActions", () => {
  it("habilita Confirmar, Remarcar e Cancelar para Aguardando no futuro", () => {
    expect(getEnabledTypes("aguardando", FUTURE)).toEqual([
      "confirmar",
      "remarcar",
      "cancelar",
    ]);
  });

  it("habilita Remarcar, Realizada, Não compareceu e Cancelar para Aguardando no passado", () => {
    expect(getEnabledTypes("aguardando", PAST)).toEqual([
      "remarcar",
      "realizada",
      "nao_compareceu",
      "cancelar",
    ]);
  });

  it("habilita apenas Remarcar e Cancelar para Confirmada no futuro", () => {
    expect(getEnabledTypes("confirmada", FUTURE)).toEqual([
      "remarcar",
      "cancelar",
    ]);
  });

  it("habilita Remarcar, Realizada, Não compareceu e Cancelar para Confirmada no passado", () => {
    expect(getEnabledTypes("confirmada", PAST)).toEqual([
      "remarcar",
      "realizada",
      "nao_compareceu",
      "cancelar",
    ]);
  });

  it("desabilita todas as ações para Realizada (passado ou futuro)", () => {
    expect(getEnabledTypes("realizada", PAST)).toEqual([]);
    expect(getEnabledTypes("realizada", FUTURE)).toEqual([]);
  });

  it("desabilita todas as ações para Cancelada (passado ou futuro)", () => {
    expect(getEnabledTypes("cancelada", PAST)).toEqual([]);
    expect(getEnabledTypes("cancelada", FUTURE)).toEqual([]);
  });

  it("habilita Remarcar e Cancelar para Não compareceu", () => {
    expect(getEnabledTypes("nao_compareceu", PAST)).toEqual([
      "remarcar",
      "cancelar",
    ]);
  });

  it("trata o horário exato igual a 'now' como já passado", () => {
    expect(getEnabledTypes("aguardando", EXACT_NOW)).toEqual([
      "remarcar",
      "realizada",
      "nao_compareceu",
      "cancelar",
    ]);
  });

  it("sempre retorna todas as 5 ações na ordem fixa", () => {
    const actions = getMenuActions({ status: "cancelada", scheduledAt: PAST }, NOW);
    expect(actions).toHaveLength(5);
  });
});
