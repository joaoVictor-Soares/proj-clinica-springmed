// src/services/mocks/repositories/exclusoes.js
// Regras de exclusão: não se remove médico ou paciente que ainda tem consulta agendada,
// para não deixar consultas apontando para registros inexistentes.
// Fica num módulo próprio porque depende de cadastros e de consultas (evita dependência circular).
import { erroMock } from '../armazenamento';
import { medicosRepository, pacientesRepository } from './cadastros';
import { consultasRepository } from './consultas';

const agendadasDe = async (campo, id) => {
  const todas = await consultasRepository.listar();
  return todas.filter((c) => c.status === 'agendada' && String(c[campo]) === String(id));
};

export async function excluirMedico(id) {
  const agendadas = await agendadasDe('medicoId', id);
  if (agendadas.length) {
    throw erroMock('TEM_CONSULTAS', `Este médico tem ${agendadas.length} consulta(s) agendada(s). Cancele-as antes de excluir.`);
  }
  return medicosRepository.excluir(id);
}

export async function excluirPaciente(id) {
  const agendadas = await agendadasDe('pacienteId', id);
  if (agendadas.length) {
    throw erroMock('TEM_CONSULTAS', `Este paciente tem ${agendadas.length} consulta(s) agendada(s). Cancele-as antes de excluir.`);
  }
  return pacientesRepository.excluir(id);
}
