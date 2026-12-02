// src/screens/Consulta/DetalheConsulta.js
// Detalhes de uma consulta. Remarcar e cancelar são permitidos a paciente e recepção.
// Médico vê os detalhes, mas não altera a consulta nesta versão.
import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import EstadoLista from '../../components/EstadoLista';
import { BotaoPrimario, BotaoPerigo, BotaoSecundario } from '../../components/Botoes';
import { consultasRepository } from '../../services/mocks/repositories/consultas';
import { cancelarConsulta } from '../../services/agendamento';
import { obterUsuario } from '../../services/sessao';
import { formatarDataLonga } from '../../utils/agenda';
import { isoParaBr } from '../../utils/mascaras';
import CartaoClinica from '../../components/CartaoClinica';
import EnviarLembreteSms from '../../components/EnviarLembreteSms';
import { cores, espacamento, raio } from '../../theme';

const STATUS = {
  agendada: { rotulo: 'Agendada', cor: cores.primaria, fundo: '#E3F4E8' },
  realizada: { rotulo: 'Realizada', cor: '#1F3B57', fundo: '#E1EAF3' },
  cancelada: { rotulo: 'Cancelada', cor: cores.erro, fundo: '#F9E3E3' },
};

export default function DetalheConsulta({ navigation, route }) {
  const consultaId = route.params?.consultaId;
  const [usuario, setUsuario] = useState(null);
  const [consulta, setConsulta] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [cancelando, setCancelando] = useState(false);

  const carregar = async () => {
    setCarregando(true);
    setErro(null);
    try {
      const u = await obterUsuario();
      setUsuario(u);
      const encontrada = await consultasRepository.buscarPorId(consultaId);
      // Paciente só enxerga as próprias consultas, mesmo que alguém informe outro id.
      const permitida = encontrada && (u?.perfil !== 'paciente' || String(encontrada.pacienteId) === String(u.pacienteId));
      setConsulta(permitida ? encontrada : null);
      if (!permitida) setErro('Consulta não encontrada.');
    } catch (e) {
      setErro('Não foi possível carregar a consulta.');
    } finally {
      setCarregando(false);
    }
  };

  useFocusEffect(useCallback(() => { carregar(); }, [consultaId]));

  const podeAlterar = consulta?.status === 'agendada' && (usuario?.perfil === 'paciente' || usuario?.perfil === 'recepcao');

  const confirmarCancelamento = () => {
    Alert.alert('Cancelar consulta', 'Deseja cancelar esta consulta? Ela continuará no histórico como cancelada.', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sim, cancelar', style: 'destructive', onPress: cancelar },
    ]);
  };

  const cancelar = async () => {
    if (cancelando) return;
    setCancelando(true);
    try {
      const { lembreteRemovido } = await cancelarConsulta(consulta.id);
      Alert.alert(
        'Consulta cancelada',
        lembreteRemovido ? 'A consulta foi cancelada.' : 'A consulta foi cancelada, mas o lembrete não pôde ser removido do aparelho.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e) {
      Alert.alert('Não foi possível cancelar', e.codigo === 'STATUS_INVALIDO' ? e.message : 'Nada foi alterado. Tente novamente.');
      setCancelando(false);
    }
  };

  return (
    <EstadoLista carregando={carregando} erro={erro} aoTentarNovamente={carregar} vazio={!consulta && !erro} mensagemVazio="Consulta não encontrada.">
      {consulta && (
        <View style={estilos.container}>
          <ScrollView contentContainerStyle={estilos.conteudo}>
            <View style={[estilos.badge, { backgroundColor: STATUS[consulta.status]?.fundo }]}>
              <Text style={[estilos.badgeTexto, { color: STATUS[consulta.status]?.cor }]}>
                {STATUS[consulta.status]?.rotulo ?? consulta.status}
              </Text>
            </View>

            <Text style={estilos.data}>{formatarDataLonga(consulta.data)}</Text>
            <Text style={estilos.hora}>às {consulta.hora}</Text>

            <Text style={estilos.secao}>Médico(a)</Text>
            <Text style={estilos.linha}>{consulta.medico?.nome ?? 'Não encontrado'}</Text>
            {consulta.medico && <Text style={estilos.linhaSec}>{consulta.medico.especialidade} · CRM {consulta.medico.crm}</Text>}

            <Text style={estilos.secao}>Paciente</Text>
            <Text style={estilos.linha}>{consulta.paciente?.nome ?? 'Não encontrado'}</Text>
            {consulta.paciente && (
              <>
                <Text style={estilos.linhaSec}>Telefone: {consulta.paciente.telefone}</Text>
                <Text style={estilos.linhaSec}>E-mail: {consulta.paciente.email}</Text>
              </>
            )}

            <Text style={estilos.secao}>Motivo</Text>
            <Text style={estilos.linha}>{consulta.motivo || 'Não informado'}</Text>

            <Text style={estilos.secao}>Como chegar</Text>
            <CartaoClinica />

            {usuario?.perfil === 'recepcao' && consulta.status === 'agendada' && consulta.paciente?.telefone && (
              <EnviarLembreteSms telefone={consulta.paciente.telefone} data={isoParaBr(consulta.data)} hora={consulta.hora} />
            )}

            {consulta.status === 'agendada' && (
              <Text style={estilos.ajuda}>
                {usuario?.perfil === 'medico'
                  ? 'Para alterar esta consulta, procure a recepção.'
                  : 'Você pode remarcar ou cancelar esta consulta até o horário dela.'}
              </Text>
            )}
          </ScrollView>

          {podeAlterar && (
            <View style={estilos.rodape}>
              <BotaoPrimario
                titulo="Remarcar"
                onPress={() => navigation.navigate('AgendarConsulta', { consulta })}
                desativado={cancelando}
              />
              <BotaoPerigo titulo="Cancelar consulta" onPress={confirmarCancelamento} carregando={cancelando} />
            </View>
          )}
          {!podeAlterar && (
            <View style={estilos.rodape}>
              <BotaoSecundario titulo="Voltar" onPress={() => navigation.goBack()} />
            </View>
          )}
        </View>
      )}
    </EstadoLista>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacamento.grande },
  badge: { alignSelf: 'flex-start', borderRadius: raio.pilula, paddingVertical: 4, paddingHorizontal: 12, marginBottom: espacamento.medio },
  badgeTexto: { fontWeight: 'bold', fontSize: 13 },
  data: { fontSize: 20, fontWeight: 'bold', color: cores.texto },
  hora: { fontSize: 16, color: cores.textoSecundario, marginBottom: espacamento.medio },
  secao: { fontSize: 13, fontWeight: 'bold', color: cores.primaria, marginTop: espacamento.medio, textTransform: 'uppercase' },
  linha: { fontSize: 16, color: cores.texto, marginTop: 2 },
  linhaSec: { fontSize: 14, color: cores.textoSecundario, marginTop: 2 },
  ajuda: { fontSize: 13, color: cores.textoSecundario, marginTop: espacamento.grande },
  rodape: { padding: espacamento.medio, borderTopWidth: 1, borderTopColor: cores.campo, backgroundColor: cores.fundo, gap: espacamento.pequeno },
});
