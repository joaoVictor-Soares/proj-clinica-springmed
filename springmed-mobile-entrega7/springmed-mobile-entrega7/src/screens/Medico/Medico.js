// src/screens/Medico/Medico.js
// Lista de médicos: busca, agrupamento alfabético, edição e exclusão com confirmação.
import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, SectionList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EstadoLista from '../../components/EstadoLista';
import { BotaoPrimario, BotaoSecundario, BotaoPerigo } from '../../components/Botoes';
import { useLista } from '../../hooks/useLista';
import { medicosRepository } from '../../services/mocks/repositories/cadastros';
import { excluirMedico } from '../../services/mocks/repositories/exclusoes';
import { agruparMedicos, enderecoDe } from '../../utils/agrupamento';
import { cores, espacamento, raio } from '../../theme';

function MedicoCard({ medico, aoEditar, aoExcluir, excluindo }) {
  const [aberto, setAberto] = useState(false);
  return (
    <View style={estilos.card}>
      <TouchableOpacity onPress={() => setAberto(!aberto)} style={estilos.cabecalhoCard} accessibilityRole="button" accessibilityState={{ expanded: aberto }}>
        <View style={{ flex: 1 }}>
          <Text style={estilos.nome}>{medico.nome}</Text>
          <Text style={estilos.subtitulo}>{medico.especialidade} · CRM {medico.crm}</Text>
        </View>
        <Text style={estilos.seta}>{aberto ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {aberto && (
        <View style={estilos.detalhes}>
          <Text style={estilos.detalhe}>E-mail: {medico.email}</Text>
          <Text style={estilos.detalhe}>Telefone: {medico.telefone}</Text>
          <Text style={estilos.detalhe}>Endereço: {enderecoDe(medico)}</Text>
          <View style={estilos.acoes}>
            <BotaoSecundario titulo="Editar" onPress={() => aoEditar(medico)} desativado={excluindo} />
            <BotaoPerigo titulo="Excluir" onPress={() => aoExcluir(medico)} carregando={excluindo} />
          </View>
        </View>
      )}
    </View>
  );
}

export default function Medico({ navigation }) {
  const { dados: medicos, carregando, erro, recarregar } = useLista(() => medicosRepository.listar());
  const [busca, setBusca] = useState('');
  const [excluindoId, setExcluindoId] = useState(null);

  const secoes = useMemo(() => agruparMedicos(medicos, busca), [medicos, busca]);
  const semResultadoBusca = !carregando && !erro && medicos.length > 0 && secoes.length === 0;

  const confirmarExclusao = (medico) => {
    Alert.alert(
      'Excluir médico',
      `Deseja excluir ${medico.nome}? Esta ação não pode ser desfeita.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => executarExclusao(medico) },
      ],
    );
  };

  const executarExclusao = async (medico) => {
    if (excluindoId) return; // evita exclusões repetidas
    setExcluindoId(medico.id);
    try {
      await excluirMedico(medico.id);
      Alert.alert('Sucesso', 'Médico excluído.');
      recarregar();
    } catch (e) {
      Alert.alert(
        'Não foi possível excluir',
        e.codigo === 'TEM_CONSULTAS' ? e.message : 'Nada foi removido. Tente novamente.',
      );
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <SafeAreaView style={estilos.container} edges={['left', 'right', 'bottom']}>
      <TextInput
        style={estilos.busca}
        placeholder="Pesquisar médico ou especialidade"
        placeholderTextColor={cores.textoSecundario}
        value={busca}
        onChangeText={setBusca}
        accessibilityLabel="Pesquisar médico ou especialidade"
        testID="campo-busca"
      />

      <EstadoLista
        carregando={carregando}
        erro={erro}
        aoTentarNovamente={recarregar}
        vazio={!medicos.length}
        mensagemVazio="Nenhum médico cadastrado ainda."
      >
        {semResultadoBusca ? (
          <View style={estilos.vazio}><Text style={estilos.textoVazio}>Nenhum médico encontrado para "{busca}".</Text></View>
        ) : (
          <SectionList
            sections={secoes}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <MedicoCard
                medico={item}
                aoEditar={(m) => navigation.navigate('MedicoForm', { medico: m })}
                aoExcluir={confirmarExclusao}
                excluindo={excluindoId === item.id}
              />
            )}
            renderSectionHeader={({ section: { title } }) => <Text style={estilos.letra}>{title}</Text>}
            contentContainerStyle={{ paddingBottom: espacamento.medio }}
            stickySectionHeadersEnabled
          />
        )}
      </EstadoLista>

      <View style={estilos.rodape}>
        <BotaoPrimario titulo="Cadastrar novo médico" onPress={() => navigation.navigate('MedicoForm')} />
      </View>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundoSecundario, padding: espacamento.medio },
  busca: {
    backgroundColor: cores.fundo, borderRadius: raio.campo, borderWidth: 1, borderColor: cores.campo,
    paddingHorizontal: espacamento.medio, paddingVertical: 10, marginBottom: espacamento.medio, fontSize: 16, color: cores.texto,
  },
  letra: { fontSize: 18, fontWeight: 'bold', color: cores.primaria, backgroundColor: cores.fundoSecundario, paddingVertical: 4 },
  card: { backgroundColor: cores.fundo, borderRadius: raio.campo, marginVertical: 4, padding: espacamento.medio },
  cabecalhoCard: { flexDirection: 'row', alignItems: 'center' },
  nome: { fontSize: 16, fontWeight: 'bold', color: cores.texto },
  subtitulo: { fontSize: 13, color: cores.textoSecundario, marginTop: 2 },
  seta: { color: cores.textoSecundario, marginLeft: espacamento.pequeno },
  detalhes: { marginTop: espacamento.pequeno, borderTopWidth: 1, borderTopColor: cores.campo, paddingTop: espacamento.pequeno },
  detalhe: { fontSize: 14, color: cores.texto, marginBottom: 4 },
  acoes: { flexDirection: 'row', gap: espacamento.pequeno, marginTop: espacamento.pequeno },
  vazio: { padding: espacamento.grande, alignItems: 'center' },
  textoVazio: { color: cores.textoSecundario, textAlign: 'center' },
  rodape: { paddingVertical: espacamento.pequeno },
});
