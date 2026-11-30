// src/components/EstadoLista.js
// Mostra carregamento, erro (com nova tentativa) ou lista vazia. Só renderiza os filhos quando há dados.
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { BotaoSecundario } from './Botoes';
import { cores, espacamento } from '../theme';

export default function EstadoLista({ carregando, erro, vazio, mensagemVazio, aoTentarNovamente, children }) {
  if (carregando) {
    return (
      <View style={estilos.centro}>
        <ActivityIndicator size="large" color={cores.primaria} />
        <Text style={estilos.texto}>Carregando...</Text>
      </View>
    );
  }
  if (erro) {
    return (
      <View style={estilos.centro} accessibilityRole="alert">
        <Text style={[estilos.texto, { color: cores.erro }]}>{erro}</Text>
        <View style={{ alignSelf: 'stretch', paddingHorizontal: espacamento.grande }}>
          <BotaoSecundario titulo="Tentar novamente" onPress={aoTentarNovamente} testID="tentar-novamente" />
        </View>
      </View>
    );
  }
  if (vazio) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.texto}>{mensagemVazio}</Text>
      </View>
    );
  }
  return children;
}

const estilos = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: espacamento.grande, gap: espacamento.medio },
  texto: { fontSize: 16, color: cores.textoSecundario, textAlign: 'center' },
});
