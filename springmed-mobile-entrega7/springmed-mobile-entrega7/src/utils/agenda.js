// src/utils/agenda.js
// Regras puras da agenda: horários possíveis, conflitos e datas. Sem armazenamento e sem interface.
// A detecção de sobreposição usa o mesmo critério de src/services/conflitos.js (fonte única).
import { conflita, paraIntervalo } from '../services/conflitos';

export const DURACAO_CONSULTA_MIN = 30;

const NOMES_DIAS = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];

const minutosDe = (hhmm) => {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
};
const hhmmDe = (minutos) => `${String(Math.floor(minutos / 60)).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`;

// 'AAAA-MM-DD' -> 'Segunda-feira' (usa a data local, sem deslocamento de fuso)
export function nomeDiaDaSemana(dataIso) {
  const [a, m, d] = dataIso.split('-').map(Number);
  return NOMES_DIAS[new Date(a, m - 1, d).getDay()];
}

export function formatarDataLonga(dataIso) {
  if (!dataIso) return 'Sem data';
  const [a, m, d] = dataIso.split('-');
  return `${nomeDiaDaSemana(dataIso)}, ${d}/${m}/${a}`;
}

export const instanteDe = (dataIso, hora) => Date.parse(`${dataIso}T${hora}:00`);

// Horários de início possíveis no dia, a partir da disponibilidade do médico naquele dia da semana.
export function gerarHorarios(horarios, medicoId, dataIso) {
  const dia = nomeDiaDaSemana(dataIso);
  const inicios = new Set();
  horarios
    .filter((h) => String(h.medicoId) === String(medicoId) && h.diaSemana === dia)
    .forEach((h) => {
      for (let t = minutosDe(h.horaInicio); t + DURACAO_CONSULTA_MIN <= minutosDe(h.horaFim); t += DURACAO_CONSULTA_MIN) {
        inicios.add(hhmmDe(t));
      }
    });
  return [...inicios].sort();
}

// Devolve { codigo, mensagem } se o alvo não puder ser marcado, ou null se estiver livre.
// `ignorarId`: a própria consulta (usado na remarcação). Só consultas agendadas contam.
export function verificarConflito(consultas, alvo, ignorarId = null, agora = Date.now()) {
  const inicio = instanteDe(alvo.data, alvo.hora);
  if (Number.isNaN(inicio)) return { codigo: 'DATA_INVALIDA', mensagem: 'Data ou hora inválida.' };
  if (inicio <= agora) return { codigo: 'DATA_PASSADA', mensagem: 'Escolha uma data e hora no futuro.' };

  const candidato = paraIntervalo({ id: 'candidato', medicoId: alvo.medicoId, data: alvo.data, hora: alvo.hora });
  for (const c of consultas) {
    if (c.status !== 'agendada' || String(c.id) === String(ignorarId)) continue;
    const outra = paraIntervalo(c);
    if (conflita(candidato, outra)) {
      return { codigo: 'CONFLITO_MEDICO', mensagem: 'Este médico já tem consulta nesse horário.' };
    }
    const mesmoPaciente = String(c.pacienteId) === String(alvo.pacienteId);
    if (mesmoPaciente && candidato.inicio < outra.fim && outra.inicio < candidato.fim) {
      return { codigo: 'CONFLITO_PACIENTE', mensagem: 'O paciente já tem consulta nesse horário.' };
    }
  }
  return null;
}

// Horários do dia que ainda podem ser marcados para o médico (e para o paciente, se informado).
export function horariosLivres({ horarios, consultas, medicoId, pacienteId = null, dataIso, ignorarId = null, agora = Date.now() }) {
  return gerarHorarios(horarios, medicoId, dataIso).filter((hora) =>
    verificarConflito(consultas, { medicoId, pacienteId, data: dataIso, hora }, ignorarId, agora) === null
  );
}
