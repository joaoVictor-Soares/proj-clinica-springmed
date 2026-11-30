// src/screens/Paciente/Paciente.js
// Pacientes no formato do Figma: cards que expandem.
// Médico: "Pacientes atendidos" com o histórico de consultas (somente leitura).
// Recepção: todos os pacientes, com dados e as ações de editar e excluir (com confirmação).
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import EstadoLista from '../../components/EstadoLista';
import { BotaoPrimario, BotaoSecundario, BotaoPerigo } from '../../components/Botoes';
import { useLista } from '../../hooks/useLista';
import { pacientesRepository } from '../../services/mocks/repositories/cadastros';
import { consultasRepository } from '../../services/mocks/repositories/consultas';
import { excluirPaciente } from '../../services/mocks/repositories/exclusoes';
import { obterUsuario } from '../../services/sessao';
import { isoParaBr } from '../../utils/mascaras';
import { somenteDigitos } from '../../utils/validacao';
import { cores, espacamento, raio } from '../../theme';
import { fonte } from '../../theme/fontes';

const filtrar = (lista, busca) => {
  const termo = busca.trim().toLowerCase();
  const digitos = somenteDigitos(busca);
  return lista
    .filter((p) => !termo || p.nome.toLowerCase().includes(termo) || (digitos && somenteDigitos(p.cpf).includes(digitos)))
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
};

function PacienteCard({ paciente, ehMedico, aberto, aoAlternar, aoEditar, aoExcluir, excluindo }) {
  return (
    <View style={estilos.card}>
      <TouchableOpacity style={estilos.cabecalhoCard} onPress={aoAlternar} accessibilityRole="button" accessibilityState={{ expanded: aberto }}>
        <Text style={estilos.nome}>{paciente.nome}</Text>
        <Text style={estilos.seta}>{aberto ? '⌃' : '⌄'}</Text>
      </TouchableOpacity>

      {aberto && ehMedico && (
        <View style={estilos.detalhes}>
          {paciente.historico.length === 0 && <Text style={estilos.vazio}>Nenhuma consulta registrada.</Text>}
          {paciente.historico.map((c) => (
            <View key={c.id} style={estilos.linhaHistorico}>
              <Text style={estilos.tipo}>Consulta{c.status === 'cancelada' ? ' (cancelada)' : ''}</Text>
              <Text style={estilos.data}>{isoParaBr(c.data)}</Text>
            </View>
          ))}
        </View>
      )}

      {aberto && !ehMedico && (
        <View style={estilos.detalhes}>
          <Text style={estilos.detalhe}>CPF: {paciente.cpf}</Text>
          <Text style={estilos.detalhe}>Nascimento: {isoParaBr(paciente.dataNascimento) || 'Não informado'}</Text>
          <Text style={estilos.detalhe}>Telefone: {paciente.telefone}</Text>
          <Text style={estilos.detalhe}>E-mail: {paciente.email}</Text>
          <View style={estilos.acoes}>
            <BotaoSecundario titulo="Editar" onPress={() => aoEditar(paciente)} desativado={excluindo} />
            <BotaoPerigo titulo="Excluir" onPress={() => aoExcluir(paciente)} carregando={excluindo} />
          </View>
        </View>
      )}
    </View>
  );
}

export default function Paciente({ navigation }) {
  const [perfil, setPerfil] = useState(null);
  const [busca, setBusca] = useState('');
  const [aberto, setAberto] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);

  const { dados: pacientes, carregando, erro, recarregar } = useLista(async () => {
    const usuario = await obterUsuario();
    setPerfil(usuario?.perfil ?? null);
    if (usuario?.perfil === 'medico') {
      const [pacs, consultas] = await Promise.all([
        consultasRepository.listarPacientesDoMedico(usuario.medicoId),
        consultasRepository.listarParaUsuario(usuario),
      ]);
      return pacs.map((p) => ({
        ...p,
        historico: consultas
          .filter((c) => String(c.pacienteId) === String(p.id))
          .sort((a, b) => `${b.data} ${b.hora}`.localeCompare(`${a.data} ${a.hora}`)),
      }));
    }
    return pacientesRepository.listar();
  });

  useFocusEffect(useCallback(() => { recarregar(); }, [recarregar]));

  const ehMedico = perfil === 'medico';
  const lista = useMemo(() => filtrar(pacientes, busca), [pacientes, busca]);

  const confirmarExclusao = (p) => {
    Alert.alert('Excluir paciente', `Deseja excluir ${p.nome}? Esta ação não pode ser desfeita.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => executarExclusao(p) },
    ]);
  };

  const executarExclusao = async (p) => {
    if (excluindoId) return;
    setExcluindoId(p.id);
    try {
      await excluirPaciente(p.id);
      Alert.alert('Sucesso', 'Paciente excluído.');
      recarregar();
    } catch (e) {
      Alert.alert('Não foi possível excluir', e.codigo === 'TEM_CONSULTAS' ? e.message : 'Nada foi removido. Tente novamente.');
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <View style={estilos.container}>
      <Text style={estilos.secao}>{ehMedico ? 'Pacientes atendidos' : 'Pacientes'}</Text>
      <TextInput
        style={estilos.busca}
        placeholder="Pesquisar por nome ou CPF"
        placeholderTextColor={cores.textoSecundario}
        value={busca}
        onChangeText={setBusca}
        accessibilityLabel="Pesquisar por nome ou CPF"
        testID="campo-busca"
      />
      <EstadoLista
        carregando={carregando}
        erro={erro}
        aoTentarNovamente={recarregar}
        vazio={!pacientes.length}
        mensagemVazio={ehMedico ? 'Nenhum paciente com consulta com você.' : 'Nenhum paciente cadastrado ainda.'}
      >
        <ScrollView contentContainerStyle={estilos.lista}>
          {lista.length === 0 && <Text style={estilos.vazio}>Nenhum paciente encontrado para "{busca}".</Text>}
          {lista.map((p) => (
            <PacienteCard
              key={p.id}
              paciente={p}
              ehMedico={ehMedico}
              aberto={aberto === p.id}
              aoAlternar={() => setAberto(aberto === p.id ? null : p.id)}
              aoEditar={(x) => navigation.navigate('PacienteForm', { paciente: x })}
              aoExcluir={confirmarExclusao}
              excluindo={excluindoId === p.id}
            />
          ))}
        </ScrollView>
      </EstadoLista>

      {perfil === 'recepcao' && (
        <View style={estilos.rodape}>
          <BotaoPrimario titulo="Cadastrar novo paciente" onPress={() => navigation.navigate('PacienteForm')} testID="botao-novo-paciente" />
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo, padding: espacamento.medio },
  secao: { ...fonte({ fontSize: 22 }), color: cores.texto, marginBottom: espacamento.pequeno },
  busca: { backgroundColor: cores.campo, borderRadius: raio.campo, paddingHorizontal: espacamento.medio, paddingVertical: 10, marginBottom: espacamento.pequeno, fontSize: 16, color: cores.texto },
  lista: { paddingBottom: espacamento.medio, gap: 8 },
  card: { backgroundColor: cores.campo, borderRadius: raio.campo, overflow: 'hidden' },
  cabecalhoCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: espacamento.medio, paddingVertical: 12 },
  nome: { ...fonte({ fontSize: 18 }), color: cores.texto },
  seta: { ...fonte({ fontSize: 18 }), color: cores.texto },
  detalhes: { backgroundColor: cores.fundo, paddingHorizontal: espacamento.medio, paddingVertical: espacamento.pequeno, borderTopWidth: 1, borderTopColor: cores.campo },
  linhaHistorico: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: cores.campo },
  tipo: { ...fonte({ fontSize: 16 }), color: cores.texto },
  data: { ...fonte({ fontSize: 16 }), color: cores.texto },
  detalhe: { fontSize: 14, color: cores.texto, marginBottom: 4 },
  acoes: { flexDirection: 'row', gap: espacamento.pequeno, marginTop: espacamento.pequeno },
  vazio: { color: cores.textoSecundario, textAlign: 'center', padding: espacamento.medio },
  rodape: { paddingVertical: espacamento.pequeno },
});
