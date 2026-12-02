// src/components/FotoPerfil.js
// Foto de perfil do cadastro. Cancelar, negar permissão ou falhar NÃO bloqueia o formulário:
// o cadastro segue sem foto (guia 5.5).
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import { capturarFoto } from '../services/camera';
import { BotaoSecundario } from './Botoes';
import { cores, espacamento } from '../theme';

export default function FotoPerfil({ uri, aoAlterar, desativado = false }) {
  const tirarFoto = async () => {
    const r = await capturarFoto();
    if (r.status === 'capturada') return aoAlterar(r.uri);
    if (r.status === 'cancelada') return; // o usuário desistiu: nada muda
    if (r.status === 'sem_permissao') {
      const botoes = [{ text: 'Agora não', style: 'cancel' }];
      if (r.podeAbrirAjustes) botoes.push({ text: 'Abrir ajustes', onPress: () => Linking.openSettings() });
      return Alert.alert(
        'Permissão da câmera',
        'Para tirar a foto, permita o uso da câmera nos ajustes do aparelho. Você também pode concluir sem foto.',
        botoes,
      );
    }
    Alert.alert('Câmera indisponível', 'Não foi possível usar a câmera agora. Você pode concluir o cadastro sem foto.');
  };

  return (
    <View style={estilos.box}>
      <TouchableOpacity onPress={tirarFoto} disabled={desativado} accessibilityRole="button" accessibilityLabel="Foto de perfil" testID="foto-perfil">
        {uri ? (
          <Image source={{ uri }} style={estilos.foto} accessibilityLabel="Foto de perfil cadastrada" />
        ) : (
          <View style={[estilos.foto, estilos.semFoto]}>
            <Text style={estilos.semFotoTexto}>Sem foto</Text>
          </View>
        )}
      </TouchableOpacity>
      <View style={estilos.acoes}>
        <BotaoSecundario titulo={uri ? 'Trocar foto' : 'Tirar foto'} onPress={tirarFoto} desativado={desativado} />
        {uri ? <BotaoSecundario titulo="Remover foto" onPress={() => aoAlterar(null)} desativado={desativado} /> : null}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  box: { alignItems: 'center', marginBottom: espacamento.medio },
  foto: { width: 110, height: 110, borderRadius: 55 },
  semFoto: { backgroundColor: cores.campo, justifyContent: 'center', alignItems: 'center' },
  semFotoTexto: { color: cores.textoSecundario },
  acoes: { alignSelf: 'stretch', gap: espacamento.pequeno },
});
