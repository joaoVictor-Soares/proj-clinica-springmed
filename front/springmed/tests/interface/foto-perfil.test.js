// Câmera cancelada: o formulário continua funcional e a foto não muda (guia 5.5 e 8.2).
import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import FotoPerfil from '../../src/components/FotoPerfil';
import * as Camera from '../../src/services/camera';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(async () => ({ granted: true, canAskAgain: true })),
  launchCameraAsync: jest.fn(async () => ({ canceled: true, assets: [] })),
}));

describe('Foto de perfil', () => {
  test('captura cancelada não altera a foto nem mostra erro', async () => {
    jest.spyOn(Camera, 'capturarFoto').mockResolvedValueOnce({ status: 'cancelada' });
    const alertar = jest.spyOn(Alert, 'alert');
    const aoAlterar = jest.fn();
    await render(<FotoPerfil uri={null} aoAlterar={aoAlterar} />);
    await fireEvent.press(screen.getByText('Tirar foto'));
    await waitFor(() => expect(Camera.capturarFoto).toHaveBeenCalled());
    expect(aoAlterar).not.toHaveBeenCalled();
    expect(alertar).not.toHaveBeenCalled();
  });

  test('permissão negada oferece orientação, sem trocar a foto', async () => {
    jest.spyOn(Camera, 'capturarFoto').mockResolvedValueOnce({ status: 'sem_permissao', podeAbrirAjustes: false });
    const alertar = jest.spyOn(Alert, 'alert');
    const aoAlterar = jest.fn();
    await render(<FotoPerfil uri={null} aoAlterar={aoAlterar} />);
    await fireEvent.press(screen.getByText('Tirar foto'));
    await waitFor(() => expect(alertar).toHaveBeenCalledWith('Permissão da câmera', expect.any(String), expect.any(Array)));
    expect(aoAlterar).not.toHaveBeenCalled();
  });
});
