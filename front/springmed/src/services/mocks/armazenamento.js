// src/services/mocks/armazenamento.js
// Coleções em memória persistidas no AsyncStorage (já usado pelo projeto nos lembretes).
// Todas as alterações passam por uma fila, para que duas operações não se sobreponham.
// Nenhuma tela importa este arquivo: quem consome são os repositórios.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { verificarFalha } from './falhas';

const PREFIXO = 'mock.';
export const LATENCIA_SIMULADA_MS = 250;

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clonar = (valor) => JSON.parse(JSON.stringify(valor));

let fila = Promise.resolve();
const serializar = (fn) => {
  const resultado = fila.then(fn, fn);
  fila = resultado.catch(() => {});
  return resultado;
};

export const erroMock = (codigo, mensagem) => {
  const erro = new Error(mensagem);
  erro.codigo = codigo;
  return erro;
};

// Gera um identificador de texto para registros criados na demonstração.
export const novoId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

// Cria uma coleção. `semente` é uma função que devolve os dados iniciais.
export function criarColecao(nome, semente) {
  const chave = `${PREFIXO}${nome}`;

  const ler = async () => {
    const bruto = await AsyncStorage.getItem(chave);
    if (bruto) return JSON.parse(bruto);
    const inicial = semente();
    await AsyncStorage.setItem(chave, JSON.stringify(inicial));
    return inicial;
  };

  const gravar = (itens) => AsyncStorage.setItem(chave, JSON.stringify(itens));

  return {
    nome,

    async listar() {
      verificarFalha('leitura');
      await esperar(LATENCIA_SIMULADA_MS);
      return clonar(await ler());
    },

    async buscarPorId(id) {
      verificarFalha('leitura');
      await esperar(LATENCIA_SIMULADA_MS);
      const item = (await ler()).find((x) => String(x.id) === String(id));
      return item ? clonar(item) : null;
    },

    // `validarAntes(itens)` roda DENTRO da fila de escrita, então uma regra (ex.: horário livre)
    // é verificada e gravada sem que outra escrita se intercale entre as duas.
    criar(dados, validarAntes) {
      return serializar(async () => {
        verificarFalha('escrita');
        await esperar(LATENCIA_SIMULADA_MS);
        const itens = await ler();
        if (validarAntes) validarAntes(itens);
        const novo = { ...clonar(dados), id: dados.id ?? novoId() };
        itens.push(novo);
        await gravar(itens);
        return clonar(novo);
      });
    },

    // `validarAntes(itens, atual)` roda dentro da fila, com o registro atual já localizado.
    atualizar(id, dados, validarAntes) {
      return serializar(async () => {
        verificarFalha('escrita');
        await esperar(LATENCIA_SIMULADA_MS);
        const itens = await ler();
        const indice = itens.findIndex((x) => String(x.id) === String(id));
        if (indice === -1) throw erroMock('NAO_ENCONTRADO', 'Registro não encontrado.');
        if (validarAntes) validarAntes(itens, itens[indice]);
        itens[indice] = { ...itens[indice], ...clonar(dados), id: itens[indice].id };
        await gravar(itens);
        return clonar(itens[indice]);
      });
    },

    excluir(id) {
      return serializar(async () => {
        verificarFalha('escrita');
        await esperar(LATENCIA_SIMULADA_MS);
        const itens = await ler();
        const restantes = itens.filter((x) => String(x.id) !== String(id));
        if (restantes.length === itens.length) throw erroMock('NAO_ENCONTRADO', 'Registro não encontrado.');
        await gravar(restantes);
        return true;
      });
    },
  };
}

// Remove todas as coleções persistidas, voltando aos dados de demonstração na próxima leitura.
export async function redefinirDadosDemonstracao() {
  const chaves = await AsyncStorage.getAllKeys();
  const mock = chaves.filter((c) => c.startsWith(PREFIXO));
  if (mock.length) await AsyncStorage.multiRemove(mock);
}
