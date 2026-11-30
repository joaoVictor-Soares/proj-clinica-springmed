// src/services/mocks/repositories/cadastros.js
// Repositórios locais (mockados) das coleções de cadastro.
// A assinatura das funções é a mesma que um repositório real teria: trocar a implementação
// não exige mexer nas telas.

import { criarColecao } from '../armazenamento';
import { MEDICOS_SEED, PACIENTES_SEED, ESPECIALIDADES_SEED, HORARIOS_SEED, CLINICAS_SEED } from '../data/seed';

const medicos = criarColecao('medicos', MEDICOS_SEED);
const pacientes = criarColecao('pacientes', PACIENTES_SEED);
const especialidades = criarColecao('especialidades', ESPECIALIDADES_SEED);
const horarios = criarColecao('horarios', HORARIOS_SEED);
const clinicas = criarColecao('clinicas', CLINICAS_SEED);

export const clinicasRepository = {
  listar: () => clinicas.listar(),
};

export const medicosRepository = {
  listar: () => medicos.listar(),
  buscarPorId: (id) => medicos.buscarPorId(id),
  criar: (dados) => medicos.criar(dados),
  atualizar: (id, dados) => medicos.atualizar(id, dados),
  excluir: (id) => medicos.excluir(id),
};

export const pacientesRepository = {
  listar: () => pacientes.listar(),
  buscarPorId: (id) => pacientes.buscarPorId(id),
  criar: (dados) => pacientes.criar(dados),
  atualizar: (id, dados) => pacientes.atualizar(id, dados),
  excluir: (id) => pacientes.excluir(id),
};

export const especialidadesRepository = {
  listar: () => especialidades.listar(),
  buscarPorId: (id) => especialidades.buscarPorId(id),
  criar: (dados) => especialidades.criar(dados),
  atualizar: (id, dados) => especialidades.atualizar(id, dados),
  excluir: (id) => especialidades.excluir(id),
};

export const horariosRepository = {
  listar: () => horarios.listar(),
  buscarPorId: (id) => horarios.buscarPorId(id),
  criar: (dados) => horarios.criar(dados),
  atualizar: (id, dados) => horarios.atualizar(id, dados),
  excluir: (id) => horarios.excluir(id),
};
