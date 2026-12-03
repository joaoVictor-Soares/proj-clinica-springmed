// Login: credenciais inválidas e válidas (guia 8.3). Não usa rede nem servidor.
// Testes de interface usam os repositórios mockados (sem servidor).
jest.mock('../../src/services/repositories', () => require('../../src/services/mocks/repositories/autenticacao'));
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import LoginScreen from '../../src/screens/Login/LoginScreen';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(async () => {}),
  getItemAsync: jest.fn(async () => null),
  deleteItemAsync: jest.fn(async () => {}),
}));

const navegacao = () => ({ reset: jest.fn(), navigate: jest.fn(), goBack: jest.fn() });

describe('Tela de login', () => {
  test('mostra erro quando e-mail e senha estão vazios', async () => {
    await render(<LoginScreen navigation={navegacao()} />);
    await fireEvent.press(screen.getByTestId('botao-entrar'));
    expect((await screen.findByTestId('mensagem-erro')).props.children).toBe('Preencha e-mail e senha.');
  });

  test('mostra "E-mail ou senha inválidos" com credenciais erradas e não navega', async () => {
    const nav = navegacao();
    await render(<LoginScreen navigation={nav} />);
    await fireEvent.changeText(screen.getByTestId('campo-email'), 'medico@exemplo.com');
    await fireEvent.changeText(screen.getByTestId('campo-senha'), 'errada');
    await fireEvent.press(screen.getByTestId('botao-entrar'));
    await screen.findByText('E-mail ou senha inválidos');
    expect(nav.reset).not.toHaveBeenCalled();
  });

  test('entra com credenciais válidas e leva ao menu', async () => {
    const nav = navegacao();
    await render(<LoginScreen navigation={nav} />);
    await fireEvent.changeText(screen.getByTestId('campo-email'), 'recepcao@exemplo.com');
    await fireEvent.changeText(screen.getByTestId('campo-senha'), 'recepcao123');
    await fireEvent.press(screen.getByTestId('botao-entrar'));
    await waitFor(() => expect(nav.reset).toHaveBeenCalledWith(expect.objectContaining({ index: 0 })));
  });
});
