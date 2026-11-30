import React, { useEffect, useRef } from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from './src/screens/Login/LoginScreen';
import LoginBiometrico from './src/screens/Login/LoginBiometrico';
import CriarLoginScreen from './src/screens/Cadastro/CriarLoginScreen';
import Splash from './src/screens/Splash/Splash';
import TelaPrincipal from './src/screens/Principal/TelaPrincipal';
import AcessoNegadoScreen from './src/screens/AcessoNegado/AcessoNegadoScreen';
import CadastroEdicaoMedicoScreen from './src/screens/Medico/CadastroEdicaoMedicoScreen';
import CadastroEdicaoPacienteScreen from './src/screens/Paciente/CadastroEdicaoPacienteScreen';
import MudarSenhaScreen from './src/screens/Perfil/MudarSenhaScreen';
import AgendarConsulta from './src/screens/Consulta/AgendarConsulta';
import DetalheConsulta from './src/screens/Consulta/DetalheConsulta';
import SincronizarAgenda from './src/screens/Agenda/SincronizarAgenda';
import comPerfil from './src/components/RotaProtegida';
import { useFontesDoApp } from './src/theme/fontes';
import { cores } from './src/theme';
// Diagnóstico de desempenho: só existe em desenvolvimento (não aparece nas builds de produção).
const DiagnosticoSincronizacao = __DEV__ ? require('./src/screens/Agenda/DiagnosticoSincronizacao').default : null;
import { navigationRef, navegar } from './src/services/navegacao';
import { configurarHandler, prepararCanal, registrarToqueNotificacao } from './src/services/lembretes';

configurarHandler(); // uma vez, no topo

const Stack = createNativeStackNavigator();

const EQUIPE = ['recepcao', 'medico'];

// Criadas fora do App para não remontar a cada render.
const PacienteFormProtegido = comPerfil(CadastroEdicaoPacienteScreen, ['recepcao']);
const MedicoFormProtegido = comPerfil(CadastroEdicaoMedicoScreen, EQUIPE);
const SincronizarProtegida = comPerfil(SincronizarAgenda, EQUIPE);

function App() {
  const [fontesCarregadas] = useFontesDoApp();
  useEffect(() => { prepararCanal(); }, []);

  // Toque na notificação: Caminho A (listener) e B (app fechado). Registrado em onReady
  // e removido ao desmontar.
  const removerListener = useRef(null);
  const aoPronto = () => {
    removerListener.current = registrarToqueNotificacao((dados) =>
      navegar(dados.tela || 'DetalheConsulta', { consultaId: dados.consultaId }));
  };
  useEffect(() => () => removerListener.current?.(), []);

  // Sem a fonte do design, não renderiza: evita piscar entre fonte do sistema e a do Figma.
  if (!fontesCarregadas) {
    return <View style={{ flex: 1, backgroundColor: cores.fundo }} />;
  }

  return (
    <NavigationContainer ref={navigationRef} onReady={aoPronto}>
      {/* O app sempre abre no LoginBiometrico; ele mesmo encaminha para o Login por senha
          quando não há sessão no aparelho. */}
      <Stack.Navigator initialRouteName="LoginBiometrico">
        <Stack.Screen name="LoginBiometrico" component={LoginBiometrico} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="CriarLogin" component={CriarLoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Splash" component={Splash} options={{ headerShown: false }} />

        <Stack.Screen name="Principal" component={TelaPrincipal} options={{ headerShown: false }} />

        <Stack.Screen name="MudarSenha" component={MudarSenhaScreen} options={{ headerShown: false }} />
        <Stack.Screen name="PacienteForm" component={PacienteFormProtegido} options={{ title: 'Formulário do Paciente' }} />
        <Stack.Screen name="MedicoForm" component={MedicoFormProtegido} options={{ title: 'Gerenciar Médico' }} />

        <Stack.Screen name="AgendarConsulta" component={AgendarConsulta} options={{ title: 'Agendar consulta' }} />
        <Stack.Screen name="DetalheConsulta" component={DetalheConsulta} options={{ title: 'Detalhes da consulta' }} />
        <Stack.Screen name="SincronizarAgenda" component={SincronizarProtegida} options={{ title: 'Sincronizar agenda' }} />
        {__DEV__ && <Stack.Screen name="DiagnosticoSincronizacao" component={DiagnosticoSincronizacao} options={{ title: 'Diagnóstico (dev)' }} />}

        <Stack.Screen name="AcessoNegado" component={AcessoNegadoScreen} options={{ title: 'Acesso Negado' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default App;
