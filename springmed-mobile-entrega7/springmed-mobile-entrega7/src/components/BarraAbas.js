// src/components/BarraAbas.js
// Barra inferior em formato de pílula, como nas telas de referência em docs/.
// Recebe as abas já filtradas pelo perfil: quem decide o que aparece é quem chama.
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { cores, raio, espacamento } from '../theme';

export default function BarraAbas({ abas, ativa, aoSelecionar }) {
  return (
    <View style={estilos.barra} accessibilityRole="tablist">
      {abas.map((aba) => {
        const selecionada = aba.chave === ativa;
        return (
          <TouchableOpacity
            key={aba.chave}
            style={[estilos.aba, selecionada && estilos.abaAtiva]}
            onPress={() => aoSelecionar(aba)}
            accessibilityRole="tab"
            accessibilityState={{ selected: selecionada }}
            accessibilityLabel={aba.rotulo}
            testID={`aba-${aba.chave}`}
          >
            <Text style={[estilos.rotulo, selecionada && estilos.rotuloAtivo]}>{aba.rotulo}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    backgroundColor: cores.campo,
    borderRadius: raio.pilula,
    padding: 6,
    marginHorizontal: espacamento.medio,
    marginBottom: espacamento.pequeno,
  },
  aba: {
    flex: 1,
    borderRadius: raio.pilula,
    paddingVertical: 8,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abaAtiva: { backgroundColor: cores.abaAtiva },
  rotulo: { fontSize: 12, color: cores.texto, textAlign: 'center' },
  rotuloAtivo: { fontWeight: 'bold', color: cores.primaria },
});
