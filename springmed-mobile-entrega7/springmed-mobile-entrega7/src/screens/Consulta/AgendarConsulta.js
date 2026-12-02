// src/screens/Consulta/AgendarConsulta.js
// Jornada de agendamento: especialidade, médico, data e horário livre. Também serve para remarcar
// (quando recebe `consulta` por parâmetro). Paciente agenda para si; recepção escolhe o paciente.
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import EstadoLista from '../../components/EstadoLista';
import { BotaoPrimario, BotaoSecundario } from '../../components/Botoes';
import { consultasRepository } from '../../services/mocks/repositories/consultas';
import { medicosRepository, pacientesRepository, especialidadesRepository } from '../../services/mocks/repositories/cadastros';
import { agendarConsulta, remarcarConsulta } from '../../services/agendamento';
import { obterUsuario } from '../../services/sessao';
import { ANTECEDENCIA_LEMBRETE_MIN } from '../../config';
import { dataBrParaIso, somenteDigitos } from '../../utils/validacao';
import { mascaraData, isoParaBr } from '../../utils/mascaras';
import { formatarDataLonga } from '../../utils/agenda';
import CartaoClinica from '../../components/CartaoClinica';
import { cores, espacamento, raio } from '../../theme';

const hojeIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Códigos de erro do repositório que têm mensagem própria para o usuário.
const CODIGOS_DE_REGRA = ['CONFLITO_MEDICO', 'CONFLITO_PACIENTE', 'DATA_PASSADA', 'DATA_INVALIDA', 'STATUS_INVALIDO', 'DADOS_INCOMPLETOS'];

export default function AgendarConsulta({ navigation, route }) {
  const consultaOriginal = route.params?.consulta ?? null;
  const remarcando = !!consultaOriginal;

  const [usuario, setUsuario] = useState(null);
  const [especialidades, setEspecialidades] = useState([]);
  const [medicos, setMedicos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [carregandoBase, setCarregandoBase] = useState(true);
  const [erroBase, setErroBase] = useState(null);

  const [especialidade, setEspecialidade] = useState(consultaOriginal?.medico?.especialidade ?? route.params?.especialidade ?? '');
  const [medicoId, setMedicoId] = useState(consultaOriginal?.medicoId ?? '');
  const [pacienteId, setPacienteId] = useState(consultaOriginal?.pacienteId ?? '');
  const [dataBr, setDataBr] = useState(consultaOriginal ? isoParaBr(consultaOriginal.data) : '');
  const [horario, setHorario] = useState(null);
  const [motivo, setMotivo] = useState(consultaOriginal?.motivo ?? '');

  const [slots, setSlots] = useState([]);
  const [carregandoSlots, setCarregandoSlots] = useState(false);
  const [erroSlots, setErroSlots] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [versaoHorarios, setVersaoHorarios] = useState(0); // incrementa para recarregar os horários

  const ehPaciente = usuario?.perfil === 'paciente';
  const dataIso = dataBrParaIso(dataBr);
  const dataInvalida = dataBr.length === 10 && (!dataIso || dataIso < hojeIso());
  const pacienteAtual = ehPaciente ? usuario?.pacienteId : pacienteId;

  const medicosDaEspecialidade = useMemo(
    () => medicos.filter((m) => !especialidade || m.especialidade === especialidade),
    [medicos, especialidade],
  );

  const carregarBase = async () => {
    setCarregandoBase(true);
    setErroBase(null);
    try {
      const u = await obterUsuario();
      setUsuario(u);
      const [esp, ms, ps] = await Promise.all([
        especialidadesRepository.listar(),
        medicosRepository.listar(),
        u?.perfil === 'paciente' ? Promise.resolve([]) : pacientesRepository.listar(),
      ]);
      setEspecialidades(esp.map((e) => e.nome));
      setMedicos(ms);
      setPacientes(ps);
      if (!remarcando) {
        setPacienteId(u?.perfil === 'paciente' ? u.pacienteId : (ps[0]?.id ?? ''));
        setEspecialidade((atual) => atual || esp[0]?.nome || '');
      }
    } catch (e) {
      setErroBase('Não foi possível carregar os dados para agendar.');
    } finally {
      setCarregandoBase(false);
    }
  };

  useEffect(() => { carregarBase(); }, []);

  // Ao trocar de especialidade, escolhe o primeiro médico dela (exceto na remarcação, que é fixa).
  useEffect(() => {
    if (remarcando || !medicosDaEspecialidade.length) return;
    if (!medicosDaEspecialidade.some((m) => String(m.id) === String(medicoId))) {
      setMedicoId(medicosDaEspecialidade[0].id);
    }
    setHorario(null);
  }, [especialidade, medicos]);

  // Carrega os horários livres sempre que médico, paciente ou data mudam.
  useEffect(() => {
    setHorario(null);
    if (!medicoId || !dataIso || dataInvalida) {
      setSlots([]);
      return;
    }
    let ativo = true;
    (async () => {
      setCarregandoSlots(true);
      setErroSlots(null);
      try {
        const livres = await consultasRepository.horariosLivres({
          medicoId,
          pacienteId: pacienteAtual || null,
          dataIso,
          ignorarId: remarcando ? consultaOriginal.id : null,
        });
        if (ativo) setSlots(livres);
      } catch (e) {
        if (ativo) setErroSlots('Não foi possível carregar os horários.');
      } finally {
        if (ativo) setCarregandoSlots(false);
      }
    })();
    return () => { ativo = false; };
  }, [medicoId, pacienteAtual, dataIso, dataInvalida, versaoHorarios]);

  const medicoSelecionado = medicos.find((m) => String(m.id) === String(medicoId));
  const pacienteSelecionado = pacientes.find((p) => String(p.id) === String(pacienteAtual));
  const podeConfirmar = !!medicoId && !!pacienteAtual && !!dataIso && !dataInvalida && !!horario && !salvando;

  const confirmar = () => {
    const nomePaciente = ehPaciente ? usuario?.nome : pacienteSelecionado?.nome;
    Alert.alert(
      remarcando ? 'Confirmar remarcação' : 'Confirmar agendamento',
      `${medicoSelecionado?.nome ?? 'Médico'} · ${formatarDataLonga(dataIso)} às ${horario}` +
        (nomePaciente ? `\nPaciente: ${nomePaciente}` : ''),
      [
        { text: 'Voltar', style: 'cancel' },
        { text: 'Confirmar', onPress: executar },
      ],
    );
  };

  const executar = async () => {
    if (salvando) return;
    setSalvando(true);
    try {
      const dados = { pacienteId: pacienteAtual, medicoId, data: dataIso, hora: horario, motivo };
      const resultado = remarcando
        ? await remarcarConsulta(consultaOriginal.id, dados, ANTECEDENCIA_LEMBRETE_MIN)
        : await agendarConsulta(dados, ANTECEDENCIA_LEMBRETE_MIN);
      Alert.alert(
        remarcando ? 'Consulta remarcada' : 'Consulta agendada',
        resultado.aviso,
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e) {
      if (CODIGOS_DE_REGRA.includes(e.codigo)) {
        Alert.alert('Horário indisponível', e.message);
        // Recarrega os horários: o que acabou de ser ocupado deixa de aparecer.
        setVersaoHorarios((v) => v + 1);
      } else {
        Alert.alert('Não foi possível salvar', 'Nada foi agendado. Tente novamente.');
      }
    } finally {
      setSalvando(false);
    }
  };

  const recarregarHorarios = () => setVersaoHorarios((v) => v + 1);

  if (carregandoBase) {
    return (
      <View style={estilos.centro}>
        <Text style={estilos.ajuda}>Carregando...</Text>
      </View>
    );
  }

  if (erroBase) {
    return (
      <View style={estilos.centro} accessibilityRole="alert">
        <Text style={estilos.erroGrande}>{erroBase}</Text>
        <BotaoSecundario titulo="Tentar novamente" onPress={carregarBase} />
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={estilos.titulo}>{remarcando ? 'Remarcar consulta' : 'Agendar consulta'}</Text>
          <CartaoClinica />

          {!remarcando && (
            <>
              <Text style={estilos.rotulo}>Especialidade</Text>
              <View style={estilos.picker}>
                <Picker selectedValue={especialidade} onValueChange={setEspecialidade} testID="campo-especialidade">
                  {especialidades.map((nome) => <Picker.Item key={nome} label={nome} value={nome} />)}
                </Picker>
              </View>
            </>
          )}

          <Text style={estilos.rotulo}>Médico(a)</Text>
          <View style={estilos.picker}>
            <Picker selectedValue={medicoId} enabled={!remarcando} onValueChange={setMedicoId} testID="campo-medico">
              {medicosDaEspecialidade.map((m) => <Picker.Item key={m.id} label={`${m.nome} · CRM ${m.crm}`} value={m.id} />)}
            </Picker>
          </View>

          {!ehPaciente && (
            <>
              <Text style={estilos.rotulo}>Paciente</Text>
              <View style={estilos.picker}>
                <Picker selectedValue={pacienteId} enabled={!remarcando} onValueChange={setPacienteId} testID="campo-paciente">
                  {pacientes.map((p) => <Picker.Item key={p.id} label={p.nome} value={p.id} />)}
                </Picker>
              </View>
            </>
          )}

          <Text style={estilos.rotulo}>Data (DD/MM/AAAA)</Text>
          <TextInput
            style={[estilos.campo, dataInvalida && estilos.campoErro]}
            value={dataBr}
            onChangeText={(t) => setDataBr(mascaraData(t))}
            placeholder="DD/MM/AAAA"
            keyboardType="numeric"
            maxLength={10}
            accessibilityLabel="Data da consulta"
            testID="campo-data"
          />
          {dataInvalida && <Text style={estilos.erro}>Escolha uma data a partir de hoje.</Text>}

          <Text style={estilos.rotulo}>Horário disponível</Text>
          <EstadoLista
            carregando={carregandoSlots}
            erro={erroSlots}
            aoTentarNovamente={recarregarHorarios}
            vazio={!!dataIso && !dataInvalida && !!medicoId && !slots.length}
            mensagemVazio="Nenhum horário livre nesse dia. Escolha outra data."
          >
            {!dataIso || dataInvalida || !medicoId ? (
              <Text style={estilos.ajuda}>Escolha médico e data para ver os horários.</Text>
            ) : (
              <View style={estilos.chips}>
                {slots.map((hora) => {
                  const ativo = hora === horario;
                  return (
                    <TouchableOpacity
                      key={hora}
                      style={[estilos.chip, ativo && estilos.chipAtivo]}
                      onPress={() => setHorario(hora)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: ativo }}
                      testID={`horario-${hora}`}
                    >
                      <Text style={[estilos.chipTexto, ativo && estilos.chipTextoAtivo]}>{hora}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </EstadoLista>

          <Text style={estilos.rotulo}>Motivo (opcional)</Text>
          <TextInput
            style={estilos.campo}
            value={motivo}
            onChangeText={(t) => setMotivo(t.slice(0, 200))}
            placeholder="Ex.: consulta de rotina"
            accessibilityLabel="Motivo da consulta"
          />

          <Text style={estilos.ajuda}>
            Você receberá um lembrete {ANTECEDENCIA_LEMBRETE_MIN} min antes, se as notificações estiverem permitidas.
          </Text>
        </View>
      </ScrollView>

      <View style={estilos.rodape}>
        <BotaoPrimario
          titulo={remarcando ? 'Revisar remarcação' : 'Revisar agendamento'}
          onPress={confirmar}
          desativado={!podeConfirmar}
          carregando={salvando}
          testID="botao-confirmar"
        />
        <BotaoSecundario titulo="Cancelar" onPress={() => navigation.goBack()} desativado={salvando} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espacamento.grande },
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto, marginBottom: espacamento.medio },
  rotulo: { fontSize: 14, color: cores.texto, marginTop: espacamento.medio, marginBottom: 4 },
  picker: { backgroundColor: cores.campo, borderRadius: raio.campo },
  campo: { backgroundColor: cores.campo, borderRadius: raio.campo, paddingHorizontal: espacamento.medio, paddingVertical: 10, fontSize: 16, color: cores.texto },
  campoErro: { borderWidth: 1, borderColor: cores.erro },
  erro: { color: cores.erro, fontSize: 12, marginTop: 4 },
  ajuda: { color: cores.textoSecundario, fontSize: 13, marginTop: espacamento.pequeno },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: espacamento.grande, gap: espacamento.medio, backgroundColor: cores.fundo },
  erroGrande: { color: cores.erro, fontSize: 16, textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: espacamento.pequeno },
  chip: { borderWidth: 1, borderColor: cores.primaria, borderRadius: raio.pilula, paddingVertical: 8, paddingHorizontal: 14 },
  chipAtivo: { backgroundColor: cores.primaria },
  chipTexto: { color: cores.primaria, fontWeight: 'bold' },
  chipTextoAtivo: { color: cores.primariaTexto },
  rodape: { padding: espacamento.medio, borderTopWidth: 1, borderTopColor: cores.campo, backgroundColor: cores.fundo },
});
