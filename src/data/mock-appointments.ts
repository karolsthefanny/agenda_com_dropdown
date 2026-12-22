import { Appointment, AppointmentStatus, Professional } from "@/types/appointment";
import { addDays, getStartOfWeek } from "@/domain/week-utils";

export const PROFESSIONALS: Professional[] = [
  { id: "prof-1", name: "Dra. Marina Costa", specialty: "Clínica Médica" },
  { id: "prof-2", name: "Dr. Rafael Mendes", specialty: "Cardiologia" },
  { id: "prof-3", name: "Dra. Larissa Monteiro", specialty: "Dermatologia" },
];

interface SeedItem {
  dayOffset: number; // relativo à segunda-feira da semana atual (0 = seg ... 6 = dom)
  hour: number;
  minute: number;
  patientName: string;
  appointmentType: "Primeira consulta" | "Retorno";
  professionalId: string;
  status: AppointmentStatus;
}

const SEED_DATA: SeedItem[] = [
  // Semana passada (6 consultas)
  { dayOffset: -5, hour: 9, minute: 0, patientName: "Helena Vasconcelos", appointmentType: "Retorno", professionalId: "prof-1", status: "realizada" },
  { dayOffset: -5, hour: 11, minute: 30, patientName: "Diego Santana", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "nao_compareceu" },
  { dayOffset: -4, hour: 14, minute: 0, patientName: "Renata Peixoto", appointmentType: "Retorno", professionalId: "prof-3", status: "realizada" },
  { dayOffset: -3, hour: 10, minute: 15, patientName: "Thiago Moura", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "cancelada" },
  { dayOffset: -2, hour: 15, minute: 0, patientName: "Patrícia Lemos", appointmentType: "Retorno", professionalId: "prof-2", status: "realizada" },
  { dayOffset: -2, hour: 16, minute: 30, patientName: "Eduardo Farias", appointmentType: "Retorno", professionalId: "prof-3", status: "realizada" },

  // Segunda (5 consultas)
  { dayOffset: 0, hour: 8, minute: 30, patientName: "Beatriz Almeida", appointmentType: "Retorno", professionalId: "prof-1", status: "realizada" },
  { dayOffset: 0, hour: 9, minute: 15, patientName: "Lucas Ferreira", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "nao_compareceu" },
  { dayOffset: 0, hour: 10, minute: 30, patientName: "Mariana Oliveira", appointmentType: "Retorno", professionalId: "prof-1", status: "confirmada" },
  { dayOffset: 0, hour: 14, minute: 0, patientName: "João Pedro Santos", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "aguardando" },
  { dayOffset: 0, hour: 16, minute: 0, patientName: "Camila Rodrigues", appointmentType: "Retorno", professionalId: "prof-3", status: "cancelada" },

  // Terça (6 consultas — cobre horários cedo e tarde)
  { dayOffset: 1, hour: 8, minute: 0, patientName: "Carla M. Souza", appointmentType: "Retorno", professionalId: "prof-2", status: "confirmada" },
  { dayOffset: 1, hour: 9, minute: 30, patientName: "Gabriel Nogueira", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "aguardando" },
  { dayOffset: 1, hour: 11, minute: 0, patientName: "Fernanda Cavalcanti", appointmentType: "Retorno", professionalId: "prof-3", status: "realizada" },
  { dayOffset: 1, hour: 14, minute: 30, patientName: "Mateus Ribeiro", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "aguardando" },
  { dayOffset: 1, hour: 16, minute: 15, patientName: "Juliana Barros", appointmentType: "Retorno", professionalId: "prof-2", status: "confirmada" },
  { dayOffset: 1, hour: 17, minute: 30, patientName: "Rodrigo Azevedo", appointmentType: "Primeira consulta", professionalId: "prof-3", status: "cancelada" },

  // Quarta (4 consultas)
  { dayOffset: 2, hour: 9, minute: 0, patientName: "Aline Teixeira", appointmentType: "Retorno", professionalId: "prof-1", status: "confirmada" },
  { dayOffset: 2, hour: 10, minute: 45, patientName: "Bruno Cardoso", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "aguardando" },
  { dayOffset: 2, hour: 14, minute: 0, patientName: "Isabela Duarte", appointmentType: "Retorno", professionalId: "prof-3", status: "aguardando" },
  { dayOffset: 2, hour: 15, minute: 30, patientName: "Vinícius Gomes", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "confirmada" },

  // Quinta (5 consultas)
  { dayOffset: 3, hour: 8, minute: 30, patientName: "Larissa Pacheco", appointmentType: "Retorno", professionalId: "prof-2", status: "confirmada" },
  { dayOffset: 3, hour: 10, minute: 0, patientName: "Caio Henrique", appointmentType: "Primeira consulta", professionalId: "prof-3", status: "aguardando" },
  { dayOffset: 3, hour: 13, minute: 30, patientName: "Sofia Rezende", appointmentType: "Retorno", professionalId: "prof-1", status: "aguardando" },
  { dayOffset: 3, hour: 15, minute: 0, patientName: "Gustavo Pires", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "cancelada" },
  { dayOffset: 3, hour: 16, minute: 45, patientName: "Natália Corrêa", appointmentType: "Retorno", professionalId: "prof-3", status: "confirmada" },

  // Sexta (4 consultas)
  { dayOffset: 4, hour: 9, minute: 0, patientName: "Amanda Silveira", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "aguardando" },
  { dayOffset: 4, hour: 11, minute: 0, patientName: "Pedro Henrique Lima", appointmentType: "Retorno", professionalId: "prof-2", status: "confirmada" },
  { dayOffset: 4, hour: 14, minute: 30, patientName: "Letícia Moreira", appointmentType: "Retorno", professionalId: "prof-3", status: "aguardando" },
  { dayOffset: 4, hour: 16, minute: 0, patientName: "Rafael Siqueira", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "confirmada" },

  // Sábado (2 consultas)
  { dayOffset: 5, hour: 9, minute: 0, patientName: "Clara Mendonça", appointmentType: "Retorno", professionalId: "prof-3", status: "confirmada" },
  { dayOffset: 5, hour: 10, minute: 30, patientName: "André Batista", appointmentType: "Primeira consulta", professionalId: "prof-1", status: "aguardando" },

  // Próxima semana (4 consultas)
  { dayOffset: 7, hour: 9, minute: 0, patientName: "Bianca Torres", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "aguardando" },
  { dayOffset: 8, hour: 10, minute: 30, patientName: "Felipe Andrade", appointmentType: "Retorno", professionalId: "prof-1", status: "confirmada" },
  { dayOffset: 9, hour: 14, minute: 0, patientName: "Tatiana Campos", appointmentType: "Retorno", professionalId: "prof-3", status: "aguardando" },
  { dayOffset: 10, hour: 15, minute: 30, patientName: "Henrique Dias", appointmentType: "Primeira consulta", professionalId: "prof-2", status: "aguardando" },
];

export function createMockAppointments(referenceDate: Date = new Date()): Appointment[] {
  const monday = getStartOfWeek(referenceDate);
  const nowTime = referenceDate.getTime();

  return SEED_DATA.map((item, index) => {
    const date = addDays(monday, item.dayOffset);
    date.setHours(item.hour, item.minute, 0, 0);

    const isFuture = date.getTime() > nowTime;
    const status: AppointmentStatus =
      isFuture && (item.status === "realizada" || item.status === "nao_compareceu")
        ? "confirmada"
        : item.status;

    return {
      id: `apt-${index + 1}`,
      patientName: item.patientName,
      appointmentType: item.appointmentType,
      professionalId: item.professionalId,
      scheduledAt: date.toISOString(),
      status,
    };
  });
}