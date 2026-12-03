// src/screens/Principal/TelaPrincipal.js
// Tela principal com a barra de abas inferior do Figma. Substitui o menu inicial.
// As abas mudam conforme o perfil. Cada aba mostra uma tela existente (ou a tela do Figma).
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Cabecalho from '../../components/Cabecalho';
import BarraAbas from '../../components/BarraAbas';
import { BotaoSecundario } from '../../components/Botoes';
import { obterUsuario } from '../../services/sessao';
import { medicosRepository, pacientesRepository } from '../../services/repositories';
import PerfilScreen from '../Perfil/PerfilScreen';
import AgendarInicioScreen from '../AgendarInicio/AgendarInicioScreen';
import Consulta from '../Consulta/Consulta';
import Paciente from '../Paciente/Paciente';
import Medico from '../Medico/Medico';
import { cores, espacamento } from '../../theme';

const EQUIPE = ['recepcao', 'medico'];

const ABAS_POR_PERFIL = {
  paciente: [
    { chave: 'perfil', rotulo: 'Meu perfil' },
    { chave: 'agendar', rotulo: 'Agendar consultas' },
    { chave: 'historico', rotulo: 'Histórico de consultas', filtro: 'todas' },
  ],
  medico: [
    { chave: 'perfil', rotulo: 'Meu perfil' },
    { chave: 'agenda', rotulo: 'Minha agenda', filtro: 'agendada' },
    { chave: 'pacientes', rotulo: 'Pacientes' },
    { chave: 'historico', rotulo: 'Histórico de consultas', filtro: 'realizada' },
  ],
  recepcao: [
    { chave: 'perfil', rotulo: 'Meu perfil' },
    { chave: 'medicos', rotulo: 'Médicos' },
    { chave: 'pacientes', rotulo: 'Pacientes' },
    { chave: 'consultas', rotulo: 'Consultas', filtro: 'todas' },
  ],
};

export default function TelaPrincipal({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [chaveAtiva, setChaveAtiva] = useState(null);
  const [fotoUri, setFotoUri] = useState(null);

  useEffect(() => {
    obterUsuario().then(async (u) => {
      setUsuario(u);
      setChaveAtiva(ABAS_POR_PERFIL[u?.perfil]?.[0]?.chave ?? null);
      // Foto cadastrada do médico ou do paciente (recepção não tem registro com foto).
      let registro = null;
      if (u?.perfil === 'medico' && u.medicoId) registro = await medicosRepository.buscarPorId(u.medicoId);
      if (u?.perfil === 'paciente' && u.pacienteId) registro = await pacientesRepository.buscarPorId(u.pacienteId);
      setFotoUri(registro?.fotoUri ?? null);
    });
  }, []);

  if (!usuario) return null;

  const abas = ABAS_POR_PERFIL[usuario.perfil] ?? [];
  const aba = abas.find((a) => a.chave === chaveAtiva) ?? abas[0];
  const ehEquipe = EQUIPE.includes(usuario.perfil);
  // Cabeçalho do Figma: "Meu perfil" e "Agendar consultas" mostram avatar e nome; as demais, o título da aba.
  const mostraNome = aba?.chave === 'perfil' || aba?.chave === 'agendar';

  const conteudo = () => {
    const rota = { params: aba?.filtro ? { filtroInicial: aba.filtro } : {} };
    switch (aba?.chave) {
      case 'perfil':
        return (
          <PerfilScreen
            navigation={navigation}
            onSair={() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] })}
            onBloquear={() => navigation.reset({ index: 0, routes: [{ name: 'LoginBiometrico' }] })}
          />
        );
      case 'agendar':
        return <AgendarInicioScreen navigation={navigation} />;
      case 'pacientes':
        return <Paciente navigation={navigation} route={rota} />;
      case 'medicos':
        return <Medico navigation={navigation} route={rota} />;
      case 'agenda':
      case 'historico':
      case 'consultas':
        return <Consulta key={aba.chave} navigation={navigation} route={rota} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={estilos.container} edges={['top', 'left', 'right', 'bottom']}>
      <Cabecalho
        titulo={mostraNome ? undefined : aba?.rotulo}
        nome={mostraNome ? usuario.nome : undefined}
        avatarUri={fotoUri ?? undefined}
      />
      {ehEquipe && (
        <View style={estilos.acoesEquipe}>
          <BotaoSecundario titulo="Sincronizar agenda (conflitos)" onPress={() => navigation.navigate('SincronizarAgenda')} />
        </View>
      )}
      <View style={estilos.conteudo}>{conteudo()}</View>
      {abas.length > 0 && (
        <BarraAbas abas={abas} ativa={aba?.chave} aoSelecionar={(a) => setChaveAtiva(a.chave)} />
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { flex: 1 },
  acoesEquipe: { paddingHorizontal: espacamento.medio, paddingTop: espacamento.pequeno },
});
