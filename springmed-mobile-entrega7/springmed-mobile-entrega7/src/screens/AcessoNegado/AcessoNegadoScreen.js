// src/screens/AcessoNegado/AcessoNegadoScreen.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { cores, espacamento, raio } from '../../theme';

export default function AcessoNegadoScreen({ navigation }) {
  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Acesso negado</Text>
      <Text style={estilos.mensagem}>
        Seu perfil não tem permissão para acessar esta seção.
      </Text>
      <TouchableOpacity style={estilos.botao} onPress={() => navigation.navigate('Principal')} accessibilityRole="button">
        <Text style={estilos.botaoTexto}>Voltar ao menu</Text>
      </TouchableOpacity>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: espacamento.grande, backgroundColor: cores.fundo },
  titulo: { fontSize: 24, fontWeight: 'bold', color: cores.erro, marginBottom: espacamento.medio },
  mensagem: { fontSize: 16, color: cores.textoSecundario, textAlign: 'center', marginBottom: espacamento.grande },
  botao: { backgroundColor: cores.primaria, paddingVertical: 12, paddingHorizontal: espacamento.grande, borderRadius: raio.botao },
  botaoTexto: { color: cores.primariaTexto, fontWeight: 'bold', fontSize: 16 },
});
