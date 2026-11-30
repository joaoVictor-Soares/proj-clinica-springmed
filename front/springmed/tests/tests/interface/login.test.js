// Login: credenciais inválidas e válidas (guia 8.3). Não usa rede nem servidor.
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import LoginScreen from '../../src/screens/Login/LoginScreen';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(async () => {}),
  getItemAsync: jest.fn(async () => null),
  deleteItemAsync: jest.fn(async () => {}),
}));

const navegacao = () => ({ reset: jest.fn(), navigate: jest.fn(), goBack: jest.fn() });

describe('Tela de login', () => {
  test('mostra erro quando e-mail e senha estão vazios', async () => {
    const { getByTestId, findByTestId } = render(<LoginScreen navigation={navegacao()} />);
    fireEvent.press(getByTestId('botao-entrar'));
    expect((await findByTestId('mensagem-erro')).props.children).toBe('Preencha e-mail e senha.');
  });

  test('mostra "E-mail ou senha inválidos" com credenciais erradas e não navega', async () => {
    const nav = navegacao();
    const { getByTestId, findByText } = render(<LoginScreen navigation={nav} />);
    fireEvent.changeText(getByTestId('campo-email'), 'medico@exemplo.com');
    fireEvent.changeText(getByTestId('campo-senha'), 'errada');
    fireEvent.press(getByTestId('botao-entrar'));
    await findByText('E-mail ou senha inválidos');
    expect(nav.reset).not.toHaveBeenCalled();
  });

  test('entra com credenciais válidas e leva ao menu', async () => {
    const nav = navegacao();
    const { getByTestId } = render(<LoginScreen navigation={nav} />);
    fireEvent.changeText(getByTestId('campo-email'), 'recepcao@exemplo.com');
    fireEvent.changeText(getByTestId('campo-senha'), 'recepcao123');
    fireEvent.press(getByTestId('botao-entrar'));
    await waitFor(() => expect(nav.reset).toHaveBeenCalledWith(expect.objectContaining({ index: 0 })));
  });
});
