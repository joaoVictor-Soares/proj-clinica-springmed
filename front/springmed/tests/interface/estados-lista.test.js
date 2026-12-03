// Estados de lista: erro mostra "Tentar novamente" e a ação chama a recarga (guia 8.2 e 10).
import React from 'react';
import { Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import EstadoLista from '../../src/components/EstadoLista';

describe('EstadoLista', () => {
  test('carregando mostra o indicador e não os filhos', async () => {
    await render(
      <EstadoLista carregando erro={null} vazio={false}><Text>conteúdo</Text></EstadoLista>,
    );
    expect(screen.getByText('Carregando...')).toBeTruthy();
    expect(screen.queryByText('conteúdo')).toBeNull();
  });

  test('erro mostra a mensagem e "Tentar novamente" chama a recarga', async () => {
    const recarregar = jest.fn();
    await render(
      <EstadoLista carregando={false} erro="Não foi possível carregar os dados. Tente novamente." vazio={false} aoTentarNovamente={recarregar}>
        <Text>conteúdo</Text>
      </EstadoLista>,
    );
    expect(screen.getByText('Não foi possível carregar os dados. Tente novamente.')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('tentar-novamente'));
    expect(recarregar).toHaveBeenCalledTimes(1);
  });

  test('lista vazia mostra a mensagem de vazio', async () => {
    await render(
      <EstadoLista carregando={false} erro={null} vazio mensagemVazio="Nenhum médico cadastrado ainda." />,
    );
    expect(screen.getByText('Nenhum médico cadastrado ainda.')).toBeTruthy();
  });
});
