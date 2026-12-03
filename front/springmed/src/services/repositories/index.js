// src/services/repositories/index.js
// Repositórios do app ligados ao backend. Têm os mesmos nomes e formatos que os mocks, então as telas
// não mudam. Toda chamada passa por src/services/api/cliente.js.
//
// A foto de perfil NÃO vai para o servidor: o caminho dela é local do aparelho. Ela fica guardada no
// AsyncStorage, associada ao registro (médico:id ou paciente:id).
import AsyncStorage from '@react-native-async-storage/async-storage';
import { requisicao } from '../api/cliente';

// ---------- fotos locais ----------

const CHAVE_FOTOS = 'api.fotos';

async function lerFotos() {
  try {
    return JSON.parse((await AsyncStorage.getItem(CHAVE_FOTOS)) || '{}');
  } catch (e) {
    return {};
  }
}

async function guardarFoto(tipo, id, uri) {
  const fotos = await lerFotos();
  if (uri) fotos[`${tipo}:${id}`] = uri;
  else delete fotos[`${tipo}:${id}`];
  await AsyncStorage.setItem(CHAVE_FOTOS, JSON.stringify(fotos));
}

async function comFotos(tipo, registros) {
  const fotos = await lerFotos();
  return registros.map((r) => ({ ...r, fotoUri: fotos[`${tipo}:${r.id}`] ?? null }));
}

// ---------- conversão para o formato do backend ----------

// O app guarda o endereço achatado; o backend espera um objeto "endereco". Sem CEP, não há endereço.
const endereco = (d) => (d.cep
  ? {
      logradouro: d.logradouro,
      bairro: d.bairro,
      cep: d.cep,
      cidade: d.cidade,
      uf: d.uf,
      numero: d.numero || null,
      complemento: d.complemento || null,
    }
  : null);

export const paraCadastroMedico = (d) => ({
  nome: d.nome,
  email: d.email,
  crm: d.crm,
  cpf: d.cpf,
  dataNascimento: d.dataNascimento,
  telefone: d.telefone,
  especialidade: d.especialidade,
  endereco: endereco(d),
});

export const paraAtualizacaoMedico = (d) => ({
  nome: d.nome,
  cpf: d.cpf,
  dataNascimento: d.dataNascimento,
  telefone: d.telefone,
  endereco: endereco(d),
});

export const paraCadastroPaciente = (d) => ({
  nome: d.nome,
  email: d.email,
  cpf: d.cpf,
  dataNascimento: d.dataNascimento,
  telefone: d.telefone,
  endereco: endereco(d),
});

export const paraAtualizacaoPaciente = paraAtualizacaoMedico;

const querystring = (params) => Object.entries(params)
  .filter(([, v]) => v !== undefined && v !== null && v !== '')
  .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
  .join('&');

// ---------- autenticação ----------

export const autenticacaoRepository = {
  // Devolve { token, usuario } ou lança ErroApi (CREDENCIAIS_INVALIDAS, SEM_CONEXAO...).
  async entrar(email, senha) {
    return requisicao('POST', '/auth/login', { corpo: { email, senha }, autenticado: false });
  },

  // Confere se o token guardado ainda é válido e devolve o usuário. Lança SESSAO_INVALIDA se não for.
  async perfilDoToken(token) {
    return requisicao('GET', '/auth/perfil', { token });
  },

  async alterarSenha(usuarioId, senhaAtual, novaSenha) {
    await requisicao('PUT', '/auth/senha', { corpo: { senhaAtual, novaSenha } });
    return true;
  },
};

// ---------- médicos ----------

export const medicosRepository = {
  async listar() {
    return comFotos('medico', await requisicao('GET', '/medicos'));
  },

  async buscarPorId(id) {
    const medico = await requisicao('GET', `/medicos/${id}`);
    const [com] = await comFotos('medico', [medico]);
    return com;
  },

  async criar(dados) {
    const criado = await requisicao('POST', '/medicos', { corpo: paraCadastroMedico(dados) });
    if (dados.fotoUri !== undefined) await guardarFoto('medico', criado.id, dados.fotoUri);
    return { ...criado, fotoUri: dados.fotoUri ?? null };
  },

  async atualizar(id, dados) {
    const atualizado = await requisicao('PUT', `/medicos/${id}`, { corpo: paraAtualizacaoMedico(dados) });
    if (dados.fotoUri !== undefined) await guardarFoto('medico', id, dados.fotoUri);
    return { ...atualizado, fotoUri: dados.fotoUri !== undefined ? dados.fotoUri : (await comFotos('medico', [atualizado]))[0].fotoUri };
  },

  async excluir(id) {
    await requisicao('DELETE', `/medicos/${id}`);
    await guardarFoto('medico', id, null);
    return true;
  },
};

// ---------- pacientes ----------

export const pacientesRepository = {
  async listar() {
    return comFotos('paciente', await requisicao('GET', '/pacientes'));
  },

  async buscarPorId(id) {
    const paciente = await requisicao('GET', `/pacientes/${id}`);
    const [com] = await comFotos('paciente', [paciente]);
    return com;
  },

  async criar(dados) {
    const criado = await requisicao('POST', '/pacientes', { corpo: paraCadastroPaciente(dados) });
    if (dados.fotoUri !== undefined) await guardarFoto('paciente', criado.id, dados.fotoUri);
    return { ...criado, fotoUri: dados.fotoUri ?? null };
  },

  async atualizar(id, dados) {
    const atualizado = await requisicao('PUT', `/pacientes/${id}`, { corpo: paraAtualizacaoPaciente(dados) });
    if (dados.fotoUri !== undefined) await guardarFoto('paciente', id, dados.fotoUri);
    return { ...atualizado, fotoUri: dados.fotoUri !== undefined ? dados.fotoUri : (await comFotos('paciente', [atualizado]))[0].fotoUri };
  },

  async excluir(id) {
    await requisicao('DELETE', `/pacientes/${id}`);
    await guardarFoto('paciente', id, null);
    return true;
  },
};

// Exclusão com as mesmas regras: o backend recusa (TEM_CONSULTAS) se houver consulta agendada.
export const excluirMedico = (id) => medicosRepository.excluir(id);
export const excluirPaciente = (id) => pacientesRepository.excluir(id);

// ---------- catálogo ----------

export const especialidadesRepository = {
  async listar() {
    return requisicao('GET', '/especialidades');
  },
};

export const horariosRepository = {
  async listar(medicoId) {
    return requisicao('GET', `/horarios${medicoId ? `?${querystring({ medicoId })}` : ''}`);
  },
};

export const clinicasRepository = {
  async listar() {
    return requisicao('GET', '/clinicas');
  },
};

// ---------- consultas ----------

export const consultasRepository = {
  // Recepção vê todas; médico vê as dele; paciente vê as dele. O backend decide pelo token.
  async listar() {
    return requisicao('GET', '/consultas');
  },

  async listarParaUsuario() {
    return requisicao('GET', '/consultas');
  },

  // Médico: só os pacientes que têm consulta com ele (o backend filtra pelo token).
  async listarPacientesDoMedico() {
    const pacientes = await requisicao('GET', '/pacientes');
    return comFotos('paciente', pacientes);
  },

  async buscarPorId(id) {
    return requisicao('GET', `/consultas/${id}`);
  },

  // Horários livres ("HH:mm") do médico numa data (AAAA-MM-DD).
  async horariosLivres({ medicoId, pacienteId, dataIso, ignorarId }) {
    const qs = querystring({ medicoId, pacienteId, data: dataIso, ignorarId });
    return requisicao('GET', `/consultas/horarios-livres?${qs}`);
  },

  async agendar(dados) {
    return requisicao('POST', '/consultas', {
      corpo: { pacienteId: dados.pacienteId, medicoId: dados.medicoId, data: dados.data, hora: dados.hora, motivo: dados.motivo ?? '' },
    });
  },

  async remarcar(id, dados) {
    return requisicao('PUT', `/consultas/${id}`, {
      corpo: { data: dados.data, hora: dados.hora, motivo: dados.motivo ?? '' },
    });
  },

  // Exclusão lógica no servidor: a consulta vira "cancelada" e continua no histórico.
  async cancelar(id) {
    return requisicao('PATCH', `/consultas/${id}/cancelamento`);
  },
};
