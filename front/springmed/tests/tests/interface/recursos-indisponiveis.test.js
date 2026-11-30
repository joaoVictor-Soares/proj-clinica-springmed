// Recursos indisponíveis: GPS sem permissão mantém o endereço; biometria sem sensor não é oferecida (guia 8.2).
import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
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
    const { getByText, findByText, getByTestId } = render(<CartaoClinica />);
    expect(getByText(CLINICA.nome)).toBeTruthy();
    fireEvent.press(getByTestId('botao-distancia'));
    await findByText(/Permissão de localização negada/);
    expect(getByText(CLINICA.nome)).toBeTruthy();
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
    const { queryByTestId, findByTestId } = render(<LoginBiometrico navigation={{ navigate: jest.fn(), reset: jest.fn() }} />);
    await findByTestId('botao-entrar-senha');
    expect(queryByTestId('botao-biometria')).toBeNull();
  });
});
