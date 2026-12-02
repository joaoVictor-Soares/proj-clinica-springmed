// src/screens/Splash/Splash.js
// Splash do Figma: fundo branco com um bloco verde orgânico, e a marca dentro dele.
import React, { useEffect } from 'react';
import { View, Image, Dimensions, StyleSheet } from 'react-native';
import { cores } from '../../theme';

const Logo = require('../../../assets/logo.png');
const { width } = Dimensions.get('window');

// Bolhas que formam o contorno orgânico (posições relativas ao bloco de 90% da largura).
const BOLHAS = [
  { t: '-8%', l: '10%', d: '42%' }, { t: '-6%', l: '42%', d: '46%' }, { t: '-4%', l: '72%', d: '36%' },
  { t: '20%', l: '-6%', d: '34%' }, { t: '38%', l: '-8%', d: '38%' }, { t: '58%', l: '-4%', d: '34%' },
  { t: '74%', l: '12%', d: '40%' }, { t: '78%', l: '50%', d: '44%' }, { t: '60%', l: '80%', d: '36%' },
  { t: '36%', l: '78%', d: '40%' }, { t: '14%', l: '82%', d: '30%' },
];

const Splash = ({ navigation }) => {
  useEffect(() => {
    const temporizador = setTimeout(() => navigation.replace('LoginBiometrico'), 3000);
    return () => clearTimeout(temporizador);
  }, []);

  return (
    <View style={estilos.container}>
      <View style={estilos.bloco}>
        {BOLHAS.map((b, i) => (
          <View key={i} style={[estilos.bolha, { top: b.t, left: b.l, width: b.d, height: b.d, borderRadius: 999 }]} />
        ))}
        <View style={estilos.miolo} />
        <View style={estilos.conteudo}>
          <Image source={Logo} style={estilos.logo} resizeMode="contain" accessibilityLabel="springmed clínica médica" />
        </View>
      </View>
    </View>
  );
};

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo, justifyContent: 'center', alignItems: 'center' },
  bloco: { width: width * 0.9, height: width * 1.6, position: 'relative', justifyContent: 'center', alignItems: 'center' },
  bolha: { position: 'absolute', backgroundColor: cores.primaria },
  miolo: { position: 'absolute', top: '12%', bottom: '12%', left: '4%', right: '4%', backgroundColor: cores.primaria, borderRadius: 200 },
  conteudo: { alignItems: 'center', justifyContent: 'center' },
  logo: { width: '70%', height: 110 },
});

export default Splash;
