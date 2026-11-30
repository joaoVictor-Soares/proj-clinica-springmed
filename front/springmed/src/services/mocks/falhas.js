// src/services/mocks/falhas.js
// Cenários de falha controláveis para testar tratamento de erro sem depender de rede.
// Padrão: nenhum cenário ativo. Testes e a tela de demonstração podem mudar o cenário.

export const CENARIOS = {
  nenhum: 'nenhum',
  falhaLeitura: 'falhaLeitura',   // leituras das listas falham
  falhaEscrita: 'falhaEscrita',   // criar, editar e excluir falham
  conexaoInterrompida: 'conexaoInterrompida', // leituras e escritas falham
};

let cenarioAtual = CENARIOS.nenhum;

export const definirCenario = (cenario) => {
  if (!Object.values(CENARIOS).includes(cenario)) {
    throw new Error(`Cenário de falha desconhecido: ${cenario}`);
  }
  cenarioAtual = cenario;
};

export const obterCenario = () => cenarioAtual;

// Chamado pela camada de armazenamento antes de cada operação.
// operacao: 'leitura' | 'escrita' | 'autenticacao'
// 'autenticacao' só falha com a conexão interrompida: os cenários de lista não afetam o login.
export function verificarFalha(operacao) {
  const falha =
    cenarioAtual === CENARIOS.conexaoInterrompida ||
    (cenarioAtual === CENARIOS.falhaLeitura && operacao === 'leitura') ||
    (cenarioAtual === CENARIOS.falhaEscrita && operacao === 'escrita');
  // Observação: 'autenticacao' não casa com falhaLeitura nem com falhaEscrita, por construção.

  if (falha) {
    const erro = new Error('Falha simulada na camada de dados.');
    erro.codigo = 'FALHA_SIMULADA';
    throw erro;
  }
}
