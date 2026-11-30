// Estados de lista: erro mostra "Tentar novamente" e a ação chama a recarga (guia 8.2 e 10).
import React from 'react';
import { Text } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import EstadoLista from '../../src/components/EstadoLista';

describe('EstadoLista', () => {
  test('carregando mostra o indicador e não os filhos', () => {
    const { queryByText, getByText } = render(
      <EstadoLista carregando erro={null} vazio={false}><Text>conteúdo</Text></EstadoLista>,
    );
    expect(getByText('Carregando...')).toBeTruthy();
    expect(queryByText('conteúdo')).toBeNull();
  });

  test('erro mostra a mensagem e "Tentar novamente" chama a recarga', () => {
    const recarregar = jest.fn();
    const { getByText, getByTestId } = render(
      <EstadoLista carregando={false} erro="Não foi possível carregar os dados. Tente novamente." vazio={false} aoTentarNovamente={recarregar}>
        <Text>conteúdo</Text>
      </EstadoLista>,
    );
    expect(getByText('Não foi possível carregar os dados. Tente novamente.')).toBeTruthy();
    fireEvent.press(getByTestId('tentar-novamente'));
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  test('lista vazia mostra a mensagem de vazio', () => {
    const { getByText } = render(
      <EstadoLista carregando={false} erro={null} vazio mensagemVazio="Nenhum médico cadastrado ainda." />,
    );
    expect(getByText('Nenhum médico cadastrado ainda.')).toBeTruthy();
  });
});
