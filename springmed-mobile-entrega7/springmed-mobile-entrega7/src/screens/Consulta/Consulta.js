// src/screens/Consulta/Consulta.js
// Lista de consultas (agenda do médico, histórico do paciente, consultas da recepção).
// Filtro por status, busca e agrupamento por dia. Tocar numa consulta abre os detalhes.
import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, SectionList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import EstadoLista from '../../components/EstadoLista';
import { BotaoPrimario } from '../../components/Botoes';
import { useLista } from '../../hooks/useLista';
import { consultasRepository } from '../../services/mocks/repositories/consultas';
import { obterUsuario } from '../../services/sessao';
import { sincronizarLembretes } from '../../services/lembretes';
import { agruparConsultas } from '../../utils/agrupamento';
import { cores, espacamento, raio } from '../../theme';

const FILTROS = [
  { chave: 'todas', rotulo: 'Todas' },
  { chave: 'agendada', rotulo: 'Agendadas' },
  { chave: 'realizada', rotulo: 'Realizadas' },
  { chave: 'cancelada', rotulo: 'Canceladas' },
];

const STATUS = {
  agendada: { rotulo: 'Agendada', cor: cores.primaria, fundo: '#E3F4E8' },
  realizada: { rotulo: 'Realizada', cor: '#1F3B57', fundo: '#E1EAF3' },
  cancelada: { rotulo: 'Cancelada', cor: cores.erro, fundo: '#F9E3E3' },
};

function ConsultaCard({ consulta, onAbrir }) {
  const status = STATUS[consulta.status] ?? STATUS.agendada;
  return (
    <TouchableOpacity style={estilos.card} onPress={() => onAbrir(consulta)} accessibilityRole="button" testID={`consulta-${consulta.id}`}>
      <View style={estilos.horaBox}>
        <Text style={estilos.hora}>{consulta.hora}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={estilos.nome}>{consulta.paciente?.nome || 'Paciente não encontrado'}</Text>
        <Text style={estilos.subtitulo}>
          {consulta.medico ? `${consulta.medico.nome} · ${consulta.medico.especialidade}` : 'Médico não encontrado'}
        </Text>
        <View style={[estilos.badge, { backgroundColor: status.fundo }]}>
          <Text style={[estilos.badgeTexto, { color: status.cor }]}>{status.rotulo}</Text>
        </View>
      </View>
      <Text style={estilos.seta}>›</Text>
    </TouchableOpacity>
  );
}

export default function Consulta({ navigation, route }) {
  const [perfil, setPerfil] = useState(null);
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState(route.params?.filtroInicial ?? 'todas');

  const { dados: consultas, carregando, erro, recarregar } = useLista(async () => {
    const usuario = await obterUsuario();
    setPerfil(usuario?.perfil ?? null);
    const dados = await consultasRepository.listarParaUsuario(usuario);
    // Reconcilia os lembretes do aparelho do paciente com as consultas atuais (ex.: cancelada pela recepção).
    if (usuario?.perfil === 'paciente') sincronizarLembretes(dados).catch(() => {});
    return dados;
  });

  const secoes = useMemo(() => agruparConsultas(consultas, busca, filtro), [consultas, busca, filtro]);
  const podeAgendar = perfil === 'paciente' || perfil === 'recepcao';
  const semResultado = !carregando && !erro && consultas.length > 0 && secoes.length === 0;

  const mensagemVazio = perfil === 'medico'
    ? 'Você não tem consultas registradas.'
    : perfil === 'paciente'
      ? 'Você ainda não tem consultas. Agende uma pelo botão abaixo.'
      : 'Nenhuma consulta registrada.';

  return (
    <SafeAreaView style={estilos.container} edges={['left', 'right', 'bottom']}>
      <TextInput
        style={estilos.busca}
        placeholder="Pesquisar paciente, médico ou especialidade"
        placeholderTextColor={cores.textoSecundario}
        value={busca}
        onChangeText={setBusca}
        accessibilityLabel="Pesquisar consultas"
        testID="campo-busca"
      />

      <View style={estilos.filtros} accessibilityRole="tablist">
        {FILTROS.map((f) => {
          const ativo = f.chave === filtro;
          return (
            <TouchableOpacity
              key={f.chave}
              style={[estilos.filtro, ativo && estilos.filtroAtivo]}
              onPress={() => setFiltro(f.chave)}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativo }}
              testID={`filtro-${f.chave}`}
            >
              <Text style={[estilos.filtroTexto, ativo && estilos.filtroTextoAtivo]}>{f.rotulo}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <EstadoLista
        carregando={carregando}
        erro={erro ?? null}
        aoTentarNovamente={recarregar}
        vazio={!consultas.length}
        mensagemVazio={mensagemVazio}
      >
        {semResultado ? (
          <View style={estilos.vazio}><Text style={estilos.textoVazio}>Nenhuma consulta encontrada com esse filtro.</Text></View>
        ) : (
          <SectionList
            sections={secoes}
            keyExtractor={(item) => String(item.id)}
            renderItem={({ item }) => (
              <ConsultaCard consulta={item} onAbrir={(c) => navigation.navigate('DetalheConsulta', { consultaId: c.id })} />
            )}
            renderSectionHeader={({ section: { title } }) => <Text style={estilos.dia}>{title}</Text>}
            stickySectionHeadersEnabled
            contentContainerStyle={{ paddingBottom: espacamento.medio }}
          />
        )}
      </EstadoLista>

      {podeAgendar && (
        <View style={estilos.rodape}>
          <BotaoPrimario titulo="Agendar consulta" onPress={() => navigation.navigate('AgendarConsulta')} testID="botao-agendar" />
        </View>
      )}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundoSecundario, padding: espacamento.medio },
  busca: {
    backgroundColor: cores.fundo, borderRadius: raio.campo, borderWidth: 1, borderColor: cores.campo,
    paddingHorizontal: espacamento.medio, paddingVertical: 10, marginBottom: espacamento.pequeno, fontSize: 16, color: cores.texto,
  },
  filtros: { flexDirection: 'row', gap: 6, marginBottom: espacamento.medio, flexWrap: 'wrap' },
  filtro: { borderRadius: raio.pilula, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: cores.campo },
  filtroAtivo: { backgroundColor: cores.abaAtiva },
  filtroTexto: { fontSize: 13, color: cores.texto },
  filtroTextoAtivo: { fontWeight: 'bold', color: cores.primaria },
  dia: { fontSize: 15, fontWeight: 'bold', color: cores.primaria, backgroundColor: cores.fundoSecundario, paddingVertical: 6 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.fundo, borderRadius: raio.campo, padding: espacamento.medio, marginVertical: 4, gap: espacamento.medio },
  horaBox: { backgroundColor: cores.fundoSecundario, borderRadius: raio.campo, paddingHorizontal: 10, paddingVertical: 8 },
  hora: { fontSize: 16, fontWeight: 'bold', color: cores.texto },
  nome: { fontSize: 16, fontWeight: 'bold', color: cores.texto },
  subtitulo: { fontSize: 13, color: cores.textoSecundario, marginTop: 2 },
  badge: { alignSelf: 'flex-start', borderRadius: raio.pilula, paddingVertical: 2, paddingHorizontal: 10, marginTop: 6 },
  badgeTexto: { fontSize: 12, fontWeight: 'bold' },
  seta: { fontSize: 24, color: cores.textoSecundario },
  vazio: { padding: espacamento.grande, alignItems: 'center' },
  textoVazio: { color: cores.textoSecundario, textAlign: 'center' },
  rodape: { paddingVertical: espacamento.pequeno },
});
