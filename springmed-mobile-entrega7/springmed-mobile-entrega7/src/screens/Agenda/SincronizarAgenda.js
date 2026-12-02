// src/screens/Agenda/SincronizarAgenda.js
// Verificação da agenda: procura consultas do mesmo médico que se sobrepõem.
// Estados: aguardando, processando, concluído, falhou e cancelado. O cálculo roda em fatias (não trava a tela),
// pode ser cancelado, e a agenda é verificada de novo ao voltar para o aplicativo.
// Sincronização apenas LOCAL: não há servidor, e nada é prometido em segundo plano.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, AppState } from 'react-native';
import EstadoLista from '../../components/EstadoLista';
import { BotaoPrimario, BotaoSecundario, BotaoPerigo } from '../../components/Botoes';
import { consultasRepository } from '../../services/mocks/repositories/consultas';
import { detectarConflitos, chavesDeConflitos } from '../../services/conflitos';
import { useTarefaPesada } from '../../hooks/useTarefaPesada';
import { formatarDataLonga } from '../../utils/agenda';
import { cores, espacamento, raio } from '../../theme';

const TAMANHO_FATIA = 500;

const ROTULOS = {
  aguardando: 'Aguardando',
  processando: 'Processando',
  concluido: 'Concluído',
  falhou: 'Falhou',
  cancelado: 'Cancelado',
};

// Identidade de uma consulta para decidir se a agenda mudou desde a última verificação.
const assinatura = (lista) => lista.map((c) => `${c.id}:${c.status}:${c.medicoId}:${c.data}:${c.hora}`).sort().join('|');

const idDe = (x) => (typeof x === 'object' && x !== null ? x.id : x);

export default function SincronizarAgenda({ navigation }) {
  const [consultas, setConsultas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState(null);
  const [ultimaVerificacao, setUltimaVerificacao] = useState(null);
  const [assinaturaVerificada, setAssinaturaVerificada] = useState(null);
  const [mudou, setMudou] = useState(false);

  const carregar = useCallback(async () => {
    setCarregando(true);
    setErroCarga(null);
    try {
      const dados = await consultasRepository.listar();
      setConsultas(dados);
      return dados;
    } catch (e) {
      setErroCarga('Não foi possível carregar a agenda. Tente novamente.');
      return null;
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  // Cálculo fatiado: recebe a lista e devolve os conflitos. Progresso e cancelamento vêm do hook.
  const tarefa = useCallback(
    (sinal, onProgresso, lista) => detectarConflitos(lista, { tamanhoFatia: TAMANHO_FATIA, onProgresso, sinal }),
    [],
  );
  const { rodando, progresso, resultado, erro, cancelado, iniciar, cancelar } = useTarefaPesada(tarefa);

  const estado = rodando ? 'processando'
    : erro ? 'falhou'
    : cancelado ? 'cancelado'
    : resultado ? 'concluido'
    : 'aguardando';

  // Ao concluir, guarda quando e sobre qual agenda foi a verificação.
  useEffect(() => {
    if (!resultado || resultado.cancelado) return;
    setUltimaVerificacao(new Date());
    setAssinaturaVerificada(assinatura(consultas));
    setMudou(false);
  }, [resultado]);

  // Ao voltar para o aplicativo: recarrega a agenda e avisa se ela mudou desde a última verificação.
  useEffect(() => {
    const sub = AppState.addEventListener('change', async (proximo) => {
      if (proximo !== 'active' || assinaturaVerificada === null) return;
      const dados = await carregar();
      if (dados && assinatura(dados) !== assinaturaVerificada) setMudou(true);
    });
    return () => sub.remove();
  }, [assinaturaVerificada, carregar]);

  const porId = useMemo(() => new Map(consultas.map((c) => [String(c.id), c])), [consultas]);
  const pares = useMemo(() => (resultado?.conflitos ?? []).map(([a, b]) => [idDe(a), idDe(b)]), [resultado]);

  const descrever = (id) => {
    const c = porId.get(String(id));
    if (!c) return `Consulta ${id}`;
    return `${c.hora} · ${c.medico?.nome ?? 'médico'} · ${c.paciente?.nome ?? 'paciente'}`;
  };

  return (
    <EstadoLista carregando={carregando} erro={erroCarga} aoTentarNovamente={carregar} vazio={false}>
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <Text style={estilos.titulo}>Sincronizar agenda</Text>
        <Text style={estilos.ajuda}>
          Verifica se há consultas do mesmo médico no mesmo horário. A verificação roda em partes e pode ser cancelada.
        </Text>

        <View style={estilos.painel} testID="estado-sincronizacao">
          <Text style={estilos.estado}>{ROTULOS[estado]}</Text>
          {estado === 'processando' && (
            <>
              <View style={estilos.barra}><View style={[estilos.barraPreenchida, { width: `${Math.round(progresso * 100)}%` }]} /></View>
              <Text style={estilos.detalhe}>{Math.round(progresso * 100)}% de {consultas.length} consultas</Text>
            </>
          )}
          {estado === 'concluido' && (
            <Text style={estilos.detalhe}>
              {resultado.total} consultas agendadas verificadas · {pares.length === 0 ? 'nenhum conflito encontrado' : `${pares.length} conflito(s)`}
            </Text>
          )}
          {estado === 'falhou' && <Text style={estilos.erroTexto}>A verificação falhou. Tente novamente.</Text>}
          {estado === 'cancelado' && <Text style={estilos.detalhe}>Verificação cancelada. Nenhum resultado foi considerado.</Text>}
          {ultimaVerificacao && (
            <Text style={estilos.detalhe}>Última verificação: {ultimaVerificacao.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</Text>
          )}
          {mudou && (
            <Text style={estilos.alerta} testID="agenda-mudou">
              A agenda mudou desde a última verificação. Verifique de novo para ver o resultado atualizado.
            </Text>
          )}
        </View>

        {estado !== 'processando' ? (
          <BotaoPrimario
            titulo={estado === 'concluido' ? 'Verificar de novo' : 'Verificar agenda'}
            onPress={() => iniciar(consultas)}
            desativado={carregando || consultas.length === 0}
            testID="botao-verificar"
          />
        ) : (
          <BotaoPerigo titulo="Cancelar verificação" onPress={cancelar} testID="botao-cancelar-verificacao" />
        )}

        {estado === 'concluido' && pares.length > 0 && (
          <View style={estilos.lista}>
            <Text style={estilos.secao}>Conflitos</Text>
            {pares.map(([a, b]) => (
              <View key={`${a}|${b}`} style={estilos.conflito}>
                <Text style={estilos.conflitoData}>{formatarDataLonga(porId.get(String(a))?.data)}</Text>
                <Text style={estilos.detalhe}>{descrever(a)}</Text>
                <Text style={estilos.detalhe}>{descrever(b)}</Text>
              </View>
            ))}
            <Text style={estilos.ajuda}>
              A recepção pode remarcar uma das consultas pela tela de detalhes.
            </Text>
          </View>
        )}
      </ScrollView>
    </EstadoLista>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espacamento.grande, backgroundColor: cores.fundo, flexGrow: 1 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto },
  ajuda: { fontSize: 13, color: cores.textoSecundario, marginTop: 4, marginBottom: espacamento.medio },
  painel: { backgroundColor: cores.fundoSecundario, borderRadius: raio.campo, padding: espacamento.medio, marginBottom: espacamento.medio, gap: 6 },
  estado: { fontSize: 18, fontWeight: 'bold', color: cores.primaria },
  detalhe: { fontSize: 14, color: cores.texto },
  erroTexto: { fontSize: 14, color: cores.erro },
  alerta: { fontSize: 13, color: cores.erro, fontWeight: 'bold', marginTop: 4 },
  barra: { height: 10, backgroundColor: cores.campo, borderRadius: 5, overflow: 'hidden' },
  barraPreenchida: { height: 10, backgroundColor: cores.primaria },
  lista: { marginTop: espacamento.grande },
  secao: { fontSize: 15, fontWeight: 'bold', color: cores.primaria, marginBottom: espacamento.pequeno },
  conflito: { backgroundColor: '#F9E3E3', borderRadius: raio.campo, padding: espacamento.medio, marginBottom: espacamento.pequeno, gap: 2 },
  conflitoData: { fontWeight: 'bold', color: cores.texto },
});
