// src/services/mocks/repositories/consultas.js
// Consultas locais. Devolve médico e paciente aninhados e aplica o filtro por perfil.
// Regras de agendamento (horário no futuro, sem conflito de médico ou de paciente) são verificadas
// DENTRO da fila de escrita, então dois agendamentos simultâneos não conseguem o mesmo horário.
import { criarColecao, erroMock } from '../armazenamento';
import { CONSULTAS_SEED } from '../data/seed';
import { medicosRepository, pacientesRepository, horariosRepository } from './cadastros';
import { verificarConflito, horariosLivres as calcularHorariosLivres, gerarHorarios } from '../../../utils/agenda';

const consultas = criarColecao('consultas', CONSULTAS_SEED);

const resumoMedico = (m) => (m ? { id: m.id, nome: m.nome, especialidade: m.especialidade, crm: m.crm } : null);
const resumoPaciente = (p) => (p ? { id: p.id, nome: p.nome, telefone: p.telefone, email: p.email, cpf: p.cpf } : null);

async function enriquecer(lista) {
  const [medicos, pacientes] = await Promise.all([medicosRepository.listar(), pacientesRepository.listar()]);
  return lista.map((c) => ({
    ...c,
    medico: resumoMedico(medicos.find((m) => String(m.id) === String(c.medicoId))),
    paciente: resumoPaciente(pacientes.find((p) => String(p.id) === String(c.pacienteId))),
  }));
}

const lancarSeConflito = (itens, alvo, ignorarId) => {
  const conflito = verificarConflito(itens, alvo, ignorarId);
  if (conflito) throw erroMock(conflito.codigo, conflito.mensagem);
};

// Lê a agenda do médico ANTES da fila (é assíncrono); a checagem na fila usa o resultado.
const exigirNaAgendaDoMedico = (horarios, medicoId, data, hora) => {
  if (!gerarHorarios(horarios, medicoId, data).includes(hora)) {
    throw erroMock('FORA_DA_AGENDA', 'Este horário não faz parte da agenda do médico.');
  }
};

const validarCamposAgendamento = (dados) => {
  const obrigatorios = ['pacienteId', 'medicoId', 'data', 'hora'];
  const faltando = obrigatorios.filter((campo) => !dados?.[campo] || String(dados[campo]).trim() === '');
  if (faltando.length) throw erroMock('DADOS_INCOMPLETOS', `Campos obrigatórios ausentes: ${faltando.join(', ')}.`);
};

export const consultasRepository = {
  async listar() {
    return enriquecer(await consultas.listar());
  },

  // Recepção vê todas; médico vê as dele; paciente vê as próprias.
  async listarParaUsuario(usuario) {
    const todas = await consultas.listar();
    let visiveis = todas;
    if (usuario?.perfil === 'paciente') {
      visiveis = todas.filter((c) => String(c.pacienteId) === String(usuario.pacienteId));
    } else if (usuario?.perfil === 'medico') {
      visiveis = todas.filter((c) => String(c.medicoId) === String(usuario.medicoId));
    }
    return enriquecer(visiveis);
  },

  async buscarPorId(id) {
    const consulta = await consultas.buscarPorId(id);
    if (!consulta) return null;
    const [enriquecida] = await enriquecer([consulta]);
    return enriquecida;
  },

  // Pacientes que já têm alguma consulta com o médico (sem duplicar).
  async listarPacientesDoMedico(medicoId) {
    const todas = await consultas.listar();
    const ids = new Set(todas.filter((c) => String(c.medicoId) === String(medicoId)).map((c) => String(c.pacienteId)));
    const pacientes = await pacientesRepository.listar();
    return pacientes.filter((p) => ids.has(String(p.id)));
  },

  // Horários que o médico ainda tem livres numa data (e que o paciente também pode ocupar).
  async horariosLivres({ medicoId, pacienteId = null, dataIso, ignorarId = null }) {
    const [horarios, todas] = await Promise.all([horariosRepository.listar(), consultas.listar()]);
    return calcularHorariosLivres({ horarios, consultas: todas, medicoId, pacienteId, dataIso, ignorarId });
  },

  async agendar(dados) {
    validarCamposAgendamento(dados);
    const novo = {
      pacienteId: String(dados.pacienteId),
      medicoId: String(dados.medicoId),
      data: dados.data,
      hora: dados.hora.trim(),
      motivo: (dados.motivo ?? '').trim(),
      status: 'agendada',
    };
    const horarios = await horariosRepository.listar();
    exigirNaAgendaDoMedico(horarios, novo.medicoId, novo.data, novo.hora);
    return consultas.criar(novo, (itens) => lancarSeConflito(itens, novo));
  },

  // Só remarca consulta agendada. A própria consulta não conta como conflito.
  async remarcar(id, dados) {
    if (!dados?.data || !dados?.hora) {
      throw erroMock('DADOS_INCOMPLETOS', 'Data e hora são obrigatórias para remarcar.');
    }
    const hora = dados.hora.trim();
    const atualSnapshot = await consultas.buscarPorId(id);
    if (!atualSnapshot) throw erroMock('NAO_ENCONTRADO', 'Registro não encontrado.');
    const horarios = await horariosRepository.listar();
    exigirNaAgendaDoMedico(horarios, atualSnapshot.medicoId, dados.data, hora);
    return consultas.atualizar(
      id,
      { data: dados.data, hora, motivo: (dados.motivo ?? '').trim() },
      (itens, atual) => {
        if (atual.status !== 'agendada') throw erroMock('STATUS_INVALIDO', 'Só é possível remarcar consulta agendada.');
        lancarSeConflito(itens, { medicoId: atual.medicoId, pacienteId: atual.pacienteId, data: dados.data, hora }, id);
      },
    );
  },

  // Exclusão lógica: a consulta continua no histórico com status "cancelada".
  cancelar(id) {
    return consultas.atualizar(id, { status: 'cancelada' }, (itens, atual) => {
      if (atual.status !== 'agendada') throw erroMock('STATUS_INVALIDO', 'Só é possível cancelar consulta agendada.');
    });
  },
};
