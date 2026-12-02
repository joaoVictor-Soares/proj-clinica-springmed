// src/services/agendamento.js
// Orquestra agendar, remarcar e cancelar: primeiro o registro, depois o lembrete.
// Centralizado aqui para que nenhuma tela esqueça o passo do lembrete (ou o desfaça na ordem errada).
import { consultasRepository } from './mocks/repositories/consultas';
import { agendarLembreteDetalhado, cancelarLembrete } from './lembretes';

const doisDigitos = (n) => String(n).padStart(2, '0');

// Texto honesto para o paciente sobre o lembrete.
export function mensagemLembrete(resultado) {
  if (resultado.ok) {
    return `Você será lembrado(a) às ${doisDigitos(resultado.quando.getHours())}:${doisDigitos(resultado.quando.getMinutes())}.`;
  }
  if (resultado.motivo === 'passou') return 'A consulta está muito próxima: não haverá lembrete para ela.';
  return 'A permissão de notificações está desativada: você não receberá lembrete.';
}

// Depois que o registro foi gravado, o lembrete é tentado. Se falhar, a consulta continua válida.
async function ajustarLembrete(consulta, antecedenciaMin) {
  try {
    return mensagemLembrete(await agendarLembreteDetalhado(consulta, antecedenciaMin));
  } catch (e) {
    return 'A consulta foi salva, mas não foi possível criar o lembrete.';
  }
}

export async function agendarConsulta(dados, antecedenciaMin) {
  const consulta = await consultasRepository.agendar(dados);
  const aviso = await ajustarLembrete(consulta, antecedenciaMin);
  return { consulta, aviso };
}

export async function remarcarConsulta(id, dados, antecedenciaMin) {
  const consulta = await consultasRepository.remarcar(id, dados);
  const aviso = await ajustarLembrete(consulta, antecedenciaMin);
  return { consulta, aviso };
}

export async function cancelarConsulta(id) {
  await consultasRepository.cancelar(id);
  // O lembrete só é removido depois que o cancelamento foi gravado. Falha aqui não desfaz o cancelamento.
  try {
    await cancelarLembrete(id);
    return { lembreteRemovido: true };
  } catch (e) {
    return { lembreteRemovido: false };
  }
}
