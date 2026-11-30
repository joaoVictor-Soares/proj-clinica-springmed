// src/components/CampoFormulario.js
// Campo de texto com rótulo e mensagem de erro. Definido FORA de qualquer tela:
// se fosse declarado dentro do render, o React recriaria o campo a cada tecla e perderia o foco.
import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { cores, espacamento, raio } from '../theme';
import { fonte } from '../theme/fontes';

export default function CampoFormulario({ rotulo, erro, testID, ...props }) {
  return (
    <View style={estilos.grupo}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <TextInput
        style={[estilos.campo, erro && estilos.campoErro]}
        placeholderTextColor={cores.textoSecundario}
        accessibilityLabel={rotulo}
        accessibilityHint={erro || undefined}
        testID={testID}
        {...props}
      />
      {erro ? <Text style={estilos.erro} accessibilityRole="alert">{erro}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { marginBottom: espacamento.medio },
  rotulo: { ...fonte({ fontSize: 16 }), color: cores.texto, marginBottom: 2 },
  campo: {
    backgroundColor: cores.campo,
    borderRadius: raio.campo,
    paddingHorizontal: espacamento.medio,
    paddingVertical: 10,
    fontSize: 16,
    color: cores.texto,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  campoErro: { borderColor: cores.erro, backgroundColor: '#F6DADA' },
  erro: { color: cores.erro, fontSize: 12, marginTop: 4 },
});
