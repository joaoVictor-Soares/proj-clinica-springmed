// src/services/api/cliente.js
// Única porta de saída de rede do app para o backend. Cuida do token, do tempo limite e dos erros.
// Erros chegam às telas como ErroApi com `codigo` (o mesmo código que o backend devolve) e `mensagem`.
import { URL_API } from '../../config';
import { obterToken } from '../sessao';

const TEMPO_LIMITE_MS = 10000;

export class ErroApi extends Error {
  constructor(codigo, mensagem, status = 0) {
    super(mensagem);
    this.codigo = codigo;
    this.status = status;
  }
}

/**
 * Faz uma requisição JSON para a API.
 * opcoes.corpo: objeto a enviar. opcoes.autenticado: false para login. opcoes.token: usa este token no lugar do guardado.
 */
export async function requisicao(metodo, caminho, opcoes = {}) {
  const { corpo, autenticado = true, token } = opcoes;
  const cabecalhos = { Accept: 'application/json' };
  if (corpo !== undefined) cabecalhos['Content-Type'] = 'application/json';
  if (autenticado) {
    const tokenUsado = token ?? (await obterToken());
    if (tokenUsado) cabecalhos.Authorization = `Bearer ${tokenUsado}`;
  }

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(), TEMPO_LIMITE_MS);
  let resposta;
  try {
    resposta = await fetch(`${URL_API}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      signal: controlador.signal,
    });
  } catch (e) {
    throw new ErroApi('SEM_CONEXAO',
      `Não foi possível conectar ao servidor (${URL_API}). Verifique se o celular está na mesma rede do computador e se o servidor está rodando.`);
  } finally {
    clearTimeout(temporizador);
  }

  if (resposta.status === 204) return null;

  let dados = null;
  try {
    dados = await resposta.json();
  } catch (e) {
    dados = null; // resposta sem JSON (ex.: erro HTML do servidor)
  }

  if (!resposta.ok) {
    throw new ErroApi(dados?.codigo ?? 'ERRO_SERVIDOR', dados?.mensagem ?? `Erro ${resposta.status} no servidor.`, resposta.status);
  }
  return dados;
}
