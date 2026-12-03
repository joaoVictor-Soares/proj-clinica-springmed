// src/screens/Splash/Splash.js
// Tela de abertura: mostra o design de docs/splash.png por 3 segundos e segue para o login.
import React, { useEffect } from 'react';
import { View, Image, StyleSheet } from 'react-native';
import { cores } from '../../theme';

const SplashDesign = require('../../../assets/splash-design.png');

const Splash = ({ navigation }) => {
  useEffect(() => {
    const temporizador = setTimeout(() => navigation.replace('LoginBiometrico'), 3000);
    return () => clearTimeout(temporizador); // não navega se a tela já foi desmontada
  }, []);

  return (
    <View style={estilos.container}>
      <Image source={SplashDesign} style={estilos.imagem} resizeMode="contain" accessibilityLabel="springmed clínica médica" />
    </View>
  );
};

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo, justifyContent: 'center', alignItems: 'center' },
  imagem: { width: '100%', height: '100%' },
});

export default Splash;
