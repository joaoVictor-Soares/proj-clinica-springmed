// src/services/camera.js
// Captura de foto de perfil. A permissão é pedida só quando o usuário toca em "Tirar foto".
// Resultado: { status: 'capturada', uri } | { status: 'cancelada' } | { status: 'sem_permissao', podeAbrirAjustes: boolean }
// | { status: 'indisponivel' }. Nunca lança erro para a tela: falhas viram status.
import * as ImagePicker from 'expo-image-picker';

export async function capturarFoto() {
  try {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) {
      return { status: 'sem_permissao', podeAbrirAjustes: permissao.canAskAgain === false };
    }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.7, allowsEditing: true, aspect: [1, 1] });
    if (r.canceled || !r.assets?.length) return { status: 'cancelada' };
    return { status: 'capturada', uri: r.assets[0].uri };
  } catch (e) {
    return { status: 'indisponivel' };
  }
}
