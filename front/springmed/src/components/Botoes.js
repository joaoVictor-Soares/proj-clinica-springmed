// src/components/Botoes.js
// Botões do design (docs/): primário verde, secundário com contorno e perigo para exclusão.
import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { cores, raio, espacamento } from '../theme';
import { fonte } from '../theme/fontes';

function Botao({ titulo, onPress, variante = 'primario', desativado = false, carregando = false, testID }) {
  const estilo = [estilos.base, estilos[variante], (desativado || carregando) && estilos.desativado];
  const textoEstilo = [estilos.texto, variante === 'secundario' && estilos.textoSecundario];
  return (
    <TouchableOpacity
      style={estilo}
      onPress={onPress}
      disabled={desativado || carregando}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: desativado || carregando, busy: carregando }}
      testID={testID}
    >
      {carregando ? <ActivityIndicator color={variante === 'secundario' ? cores.primaria : cores.primariaTexto} /> : <Text style={textoEstilo}>{titulo}</Text>}
    </TouchableOpacity>
  );
}

export const BotaoPrimario = (props) => <Botao {...props} variante="primario" />;
export const BotaoSecundario = (props) => <Botao {...props} variante="secundario" />;
export const BotaoPerigo = (props) => <Botao {...props} variante="perigo" />;

const estilos = StyleSheet.create({
  base: {
    borderRadius: raio.botao,
    paddingVertical: 14,
    paddingHorizontal: espacamento.medio,
    alignItems: 'center',
    marginTop: espacamento.pequeno,
  },
  primario: { backgroundColor: cores.primaria },
  secundario: { backgroundColor: 'transparent', borderWidth: 1, borderColor: cores.primaria },
  perigo: { backgroundColor: cores.erro },
  desativado: { opacity: 0.6 },
  texto: { ...fonte({ fontSize: 18 }), color: cores.primariaTexto },
  textoSecundario: { color: cores.primaria },
});
