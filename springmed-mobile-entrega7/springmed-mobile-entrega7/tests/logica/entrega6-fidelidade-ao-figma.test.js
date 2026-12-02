// Entrega 6 — telas do Figma: troca de senha, cadastro fictício de conta e clínicas da lista "perto de você".
jest.mock('@react-native-async-storage/async-storage', () => require('../stubs/async-storage.js'));
jest.mock('expo-notifications', () => require('../stubs/expo-notifications.js'));
jest.mock('react-native', () => require('../stubs/react-native.js'));

import { autenticacaoRepository } from '../../src/services/mocks/repositories/autenticacao';
import { clinicasRepository } from '../../src/services/mocks/repositories/cadastros';
import { validarFormularioCadastroConta } from '../../src/utils/validacao';

describe('Troca de senha (Atualização de Senha)', () => {
  test('recusa senha atual incorreta, senha curta e nova igual à atual; aceita a troca e o login usa a nova senha', async () => {
    const falhas = [];
    const checar = async (nome, fn) => { try { await fn(); } catch (e) { falhas.push(`${nome}: ${e.message}`); } };
    const erroEsperado = async (nome, codigo, fn) => {
      try { await fn(); falhas.push(`${nome}: deveria ter falhado`); }
      catch (e) { if (e.codigo !== codigo) falhas.push(`${nome}: esperado ${codigo}, veio ${e.codigo}`); }
    };
    await erroEsperado('senha atual errada', 'SENHA_ATUAL_INCORRETA', () => autenticacaoRepository.alterarSenha('u2', 'errada', 'nova123'));
    await erroEsperado('senha curta', 'SENHA_CURTA', () => autenticacaoRepository.alterarSenha('u2', 'medico123', '12345'));
    await erroEsperado('nova igual à atual', 'SENHA_IGUAL', () => autenticacaoRepository.alterarSenha('u2', 'medico123', 'medico123'));
    await checar('troca válida', () => autenticacaoRepository.alterarSenha('u2', 'medico123', 'nova-senha-1'));
    await checar('login com a senha nova', () => autenticacaoRepository.entrar('medico@exemplo.com', 'nova-senha-1'));
    await erroEsperado('login com a senha antiga', 'CREDENCIAIS_INVALIDAS', () => autenticacaoRepository.entrar('medico@exemplo.com', 'medico123'));
    expect(falhas).toEqual([]);
  });
});

describe('Cadastro de conta fictício (Criar Login)', () => {
  const cliente = {
    nome: 'Ana Teste', email: 'ana@exemplo.com', cpf: '529.982.247-25', dataNascimento: '01/01/1990',
    telefone: '(11) 90000-0001', cep: '01001-000', logradouro: 'Rua A', senha: '123456', confirmarSenha: '123456',
  };

  test('cliente válido não tem erros', () => {
    expect(validarFormularioCadastroConta('cliente', cliente)).toEqual({});
  });

  test('médico exige CRM e especialidade', () => {
    const erros = validarFormularioCadastroConta('medico', cliente);
    expect(Object.keys(erros).sort()).toEqual(['crm', 'especialidade']);
  });

  test('confirmação de senha diferente é apontada', () => {
    expect(validarFormularioCadastroConta('cliente', { ...cliente, confirmarSenha: '999999' }).confirmarSenha).toBe('As senhas não coincidem');
  });

  test('senha com menos de 6 caracteres é recusada', () => {
    expect(validarFormularioCadastroConta('cliente', { ...cliente, senha: '12345', confirmarSenha: '12345' }).senha).toBe('Use pelo menos 6 caracteres');
  });
});

describe('Clínicas da lista "perto de você"', () => {
  test('há três clínicas com nome e coordenadas (Clinica X, Y e XY)', async () => {
    const lista = await clinicasRepository.listar();
    expect(lista.map((c) => c.nome)).toEqual(['Clinica X', 'Clinica Y', 'Clinica XY']);
    expect(lista.every((c) => typeof c.latitude === 'number' && typeof c.longitude === 'number')).toBe(true);
  });
});
