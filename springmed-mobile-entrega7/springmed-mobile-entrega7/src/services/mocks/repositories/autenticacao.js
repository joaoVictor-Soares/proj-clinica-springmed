// src/services/mocks/repositories/autenticacao.js
// Autenticação MOCKADA. Não há servidor nem login real.
// O token gerado é fictício: identifica o usuário demonstrativo e serve só para o fluxo de sessão.

import { LATENCIA_SIMULADA_MS, erroMock } from '../armazenamento';
import { MINIMO_SENHA } from '../../../utils/validacao';
import { USUARIOS_DEMO } from '../data/seed';
import { verificarFalha } from '../falhas';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_SENHAS = 'mock.senhas'; // { [usuarioId]: senhaAlterada } — dados fictícios da demonstração

const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Dados públicos do usuário: nunca inclui a senha.
const publico = (u) => ({
  id: u.id,
  nome: u.nome,
  perfil: u.perfil,
  medicoId: u.medicoId ?? null,
  pacienteId: u.pacienteId ?? null,
});

const gerarToken = (usuario) => `mock.${usuario.id}.${Math.random().toString(36).slice(2, 12)}`;

const lerSenhas = async () => {
  try { return JSON.parse((await AsyncStorage.getItem(CHAVE_SENHAS)) || '{}'); } catch { return {}; }
};

// Senha que vale hoje para o usuário demonstrativo (a alterada, se houver).
const senhaEfetiva = async (usuario) => (await lerSenhas())[usuario.id] ?? usuario.senha;

export const autenticacaoRepository = {
  // Troca a senha do próprio usuário. Exige a senha atual e nova senha com o mínimo permitido.
  async alterarSenha(usuarioId, senhaAtual, novaSenha) {
    await esperar(LATENCIA_SIMULADA_MS);
    const usuario = USUARIOS_DEMO.find((u) => u.id === usuarioId);
    if (!usuario) throw erroMock('SESSAO_INVALIDA', 'Sua sessão expirou.');
    if ((await senhaEfetiva(usuario)) !== senhaAtual) throw erroMock('SENHA_ATUAL_INCORRETA', 'A senha atual está incorreta.');
    if (String(novaSenha).length < MINIMO_SENHA) throw erroMock('SENHA_CURTA', `A nova senha precisa ter pelo menos ${MINIMO_SENHA} caracteres.`);
    if (novaSenha === senhaAtual) throw erroMock('SENHA_IGUAL', 'A nova senha precisa ser diferente da atual.');
    const senhas = await lerSenhas();
    senhas[usuarioId] = novaSenha;
    await AsyncStorage.setItem(CHAVE_SENHAS, JSON.stringify(senhas));
    return true;
  },

  // Retorna { token, usuario } ou lança erro com codigo 'CREDENCIAIS_INVALIDAS'.
  async entrar(email, senha) {
    verificarFalha('autenticacao');
    await esperar(LATENCIA_SIMULADA_MS);
    const emailNormalizado = String(email || '').trim().toLowerCase();
    const usuario = USUARIOS_DEMO.find((u) => u.email === emailNormalizado);
    if (!usuario || (await senhaEfetiva(usuario)) !== senha) throw erroMock('CREDENCIAIS_INVALIDAS', 'E-mail ou senha inválidos');
    return { token: gerarToken(usuario), usuario: publico(usuario) };
  },

  // Confere se o token guardado ainda corresponde a um usuário demonstrativo.
  // Lança 'SESSAO_INVALIDA' se não corresponder.
  async perfilDoToken(token) {
    await esperar(LATENCIA_SIMULADA_MS / 2);
    const partes = String(token || '').split('.');
    const usuario = partes.length === 3 ? USUARIOS_DEMO.find((u) => u.id === partes[1]) : null;
    if (!usuario) throw erroMock('SESSAO_INVALIDA', 'Sua sessão expirou.');
    return publico(usuario);
  },
};
