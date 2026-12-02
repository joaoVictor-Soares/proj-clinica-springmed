// src/components/ToggleTipo.js
// Alternância Cliente / Médico do cadastro de conta (Figma "Criar Login").
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { cores, raio, espacamento } from '../theme';
import { fonte } from '../theme/fontes';

const OPCOES = [{ chave: 'cliente', rotulo: 'Cliente' }, { chave: 'medico', rotulo: 'Médico' }];

export default function ToggleTipo({ valor, aoMudar }) {
  return (
    <View style={estilos.linha} accessibilityRole="tablist">
      {OPCOES.map((o) => {
        const ativo = o.chave === valor;
        return (
          <TouchableOpacity
            key={o.chave}
            style={[estilos.botao, ativo && estilos.botaoAtivo]}
            onPress={() => aoMudar(o.chave)}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativo }}
            testID={`tipo-${o.chave}`}
          >
            <Text style={[estilos.texto, ativo && estilos.textoAtivo]}>{o.rotulo}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: espacamento.medio },
  botao: { flex: 1, backgroundColor: cores.campo, borderRadius: raio.botao, paddingVertical: 8, alignItems: 'center', marginHorizontal: 4, borderWidth: 1, borderColor: cores.borda },
  botaoAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  texto: { ...fonte({ fontSize: 18 }), color: cores.texto },
  textoAtivo: { color: cores.primariaTexto },
});
