// Recursos indisponíveis: GPS sem permissão mantém o endereço; biometria sem sensor não é oferecida (guia 8.2).
// Testes de interface usam os repositórios mockados (sem servidor).
jest.mock('../../src/services/repositories', () => require('../../src/services/mocks/repositories/autenticacao'));
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import CartaoClinica from '../../src/components/CartaoClinica';
import * as Localizacao from '../../src/services/localizacao';
import { CLINICA } from '../../src/config';

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(async () => ({ granted: false, canAskAgain: true })),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: { Balanced: 3 },
}));

describe('Recursos do aparelho indisponíveis', () => {
  test('sem permissão de localização, o endereço da clínica continua visível', async () => {
    jest.spyOn(Localizacao, 'obterPosicao').mockResolvedValueOnce({ status: 'sem_permissao', podeAbrirAjustes: false });
    await render(<CartaoClinica />);
    expect(screen.getByText(CLINICA.nome)).toBeTruthy();
    await fireEvent.press(screen.getByTestId('botao-distancia'));
    await screen.findByText(/Permissão de localização negada/);
    expect(screen.getByText(CLINICA.nome)).toBeTruthy();
  });

  test('biometria sem sensor: a opção biométrica não aparece e o login por senha continua', async () => {
    jest.doMock('../../src/services/biometria', () => ({
      biometriaDisponivel: jest.fn(async () => false),
      autenticarComBiometria: jest.fn(),
    }));
    jest.doMock('../../src/services/sessao', () => ({
      obterToken: jest.fn(async () => 'mock.u1.abc'),
      obterUsuario: jest.fn(async () => ({ nome: 'Recepção' })),
      limparSessao: jest.fn(async () => {}),
    }));
    const LoginBiometrico = require('../../src/screens/Login/LoginBiometrico').default;
    await render(<LoginBiometrico navigation={{ navigate: jest.fn(), reset: jest.fn() }} />);
    await screen.findByTestId('botao-entrar-senha');
    expect(screen.queryByTestId('botao-biometria')).toBeNull();
  });
});
