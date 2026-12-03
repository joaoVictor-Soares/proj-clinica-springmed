// src/components/Cabecalho.js
// Faixa verde do design (Figma): avatar circular com o nome, ou título com seta de voltar.
import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const IconePessoa = require('../../assets/utilizador.png');
import { cores, espacamento } from '../theme';
import { fonte } from '../theme/fontes';

export default function Cabecalho({ titulo, nome, avatarUri, aoVoltar }) {
  return (
    <View style={estilos.faixa}>
      {aoVoltar && (
        <TouchableOpacity onPress={aoVoltar} style={estilos.voltar} accessibilityRole="button" accessibilityLabel="Voltar">
          <Text style={estilos.seta}>←</Text>
        </TouchableOpacity>
      )}
      <View style={estilos.linha}>
        {nome !== undefined && (
          avatarUri
            ? <Image source={{ uri: avatarUri }} style={estilos.avatar} accessibilityLabel="Foto de perfil" />
            : (
              <View style={[estilos.avatar, estilos.avatarVazio]}>
                <Image source={IconePessoa} style={estilos.iconePessoa} />
              </View>
            )
        )}
        <Text style={estilos.titulo} numberOfLines={1}>{titulo ?? nome}</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  faixa: { backgroundColor: cores.primaria, paddingTop: 52, paddingBottom: espacamento.medio, paddingHorizontal: espacamento.medio },
  voltar: { alignSelf: 'flex-start', paddingVertical: 2, paddingRight: 8 },
  seta: { color: cores.primariaTexto, fontSize: 28 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: espacamento.medio },
  avatar: { width: 52, height: 52, borderRadius: 26 },
  avatarVazio: { backgroundColor: cores.fundo, alignItems: 'center', justifyContent: 'center' },
  iconePessoa: { width: 34, height: 34 },
  titulo: { ...fonte({ fontSize: 24 }), color: cores.primariaTexto, flexShrink: 1 },
});
