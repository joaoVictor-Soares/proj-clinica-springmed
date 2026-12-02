// src/screens/Perfil/PerfilScreen.js
// "Meu perfil" (médico) e "Atualização Cadastral" (paciente) do Figma. Recepção vê os dados da própria conta.
// Edita nome, CPF, nascimento e telefone no cadastro mockado. E-mail e senha não são editados aqui.
import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Cabecalho from '../../components/Cabecalho';
import CampoFormulario from '../../components/CampoFormulario';
import { BotaoPrimario, BotaoSecundario, BotaoPerigo } from '../../components/Botoes';
import { medicosRepository, pacientesRepository } from '../../services/mocks/repositories/cadastros';
import { obterUsuario, limparSessao } from '../../services/sessao';
import { validarFormularioPaciente, validarFormularioMedico } from '../../utils/validacao';
import { mascaraCpf, mascaraTelefone, mascaraData } from '../../utils/mascaras';
import { isoParaBr } from '../../utils/mascaras';
import { dataBrParaIso } from '../../utils/validacao';
import { cores, espacamento, raio } from '../../theme';
import { fonte } from '../../theme/fontes';

const MASCARAS = { cpf: mascaraCpf, telefone: mascaraTelefone, dataNascimento: mascaraData };

export default function PerfilScreen({ navigation, onSair, onBloquear }) {
  const [usuario, setUsuario] = useState(null);
  const [registro, setRegistro] = useState(null);
  const [form, setForm] = useState(null);
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  useFocusEffect(useCallback(() => {
    (async () => {
      const u = await obterUsuario();
      setUsuario(u);
      let r = null;
      if (u?.perfil === 'medico' && u.medicoId) r = await medicosRepository.buscarPorId(u.medicoId);
      if (u?.perfil === 'paciente' && u.pacienteId) r = await pacientesRepository.buscarPorId(u.pacienteId);
      setRegistro(r);
      setForm(r ? { ...r, dataNascimento: isoParaBr(r.dataNascimento) } : null);
    })();
  }, []));

  const ehMedico = usuario?.perfil === 'medico';
  const ehPaciente = usuario?.perfil === 'paciente';
  const editavel = !!registro;

  const alterar = (campo, valor) => {
    setForm((f) => ({ ...f, [campo]: MASCARAS[campo] ? MASCARAS[campo](valor) : valor }));
    if (erros[campo]) setErros((e) => { const { [campo]: _, ...r } = e; return r; });
  };

  const salvar = async () => {
    if (salvando || !editavel) return;
    const encontrados = ehMedico ? validarFormularioMedico(form) : validarFormularioPaciente(form);
    setErros(encontrados);
    if (Object.keys(encontrados).length) return Alert.alert('Revise o formulário', 'Corrija os campos destacados.');
    setSalvando(true);
    try {
      const dados = { ...registro, nome: form.nome.trim(), cpf: form.cpf, telefone: form.telefone, dataNascimento: dataBrParaIso(form.dataNascimento) ?? form.dataNascimento };
      if (ehMedico) await medicosRepository.atualizar(registro.id, dados);
      else await pacientesRepository.atualizar(registro.id, dados);
      Alert.alert('Dados atualizados', 'Suas informações foram salvas.');
    } catch (e) {
      Alert.alert('Não foi possível salvar', 'Nada foi alterado. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  };

  const sair = async () => { await limparSessao(); onSair?.(); };

  if (!usuario) return null;

  const campo = (rotulo, nome, extra = {}) => (
    <CampoFormulario rotulo={rotulo} value={form?.[nome] ?? ''} onChangeText={(v) => alterar(nome, v)} erro={erros[nome]} editable={editavel} testID={`perfil-${nome}`} {...extra} />
  );

  return (
    <View style={estilos.container}>
      <Cabecalho nome={usuario.nome} avatarUri={registro?.fotoUri} />
      <ScrollView contentContainerStyle={estilos.corpo} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>{ehPaciente ? 'Atualização Cadastral' : 'Meu perfil'}</Text>

        {campo('Nome completo', 'nome')}
        {ehMedico && (
          <>
            <Text style={estilos.rotulo}>Posição</Text>
            <View style={estilos.somenteLeitura}><Text style={estilos.valor}>Médico(a) {registro?.especialidade ?? ''}</Text></View>
          </>
        )}
        <Text style={estilos.rotulo}>Email</Text>
        <View style={estilos.somenteLeitura}><Text style={estilos.valor}>{usuario.email ?? registro?.email ?? '—'}</Text></View>
        {editavel && (
          <>
            {campo('CPF', 'cpf', { keyboardType: 'numeric', maxLength: 14 })}
            {campo('Data de nascimento', 'dataNascimento', { keyboardType: 'numeric', maxLength: 10 })}
            {campo('Telefone', 'telefone', { keyboardType: 'phone-pad' })}
          </>
        )}

        <Text style={estilos.rotulo}>Senha</Text>
        <View style={estilos.somenteLeitura}><Text style={estilos.valor}>xxxxxxxx</Text></View>
        <Text style={estilos.atualizarSenha} onPress={() => navigation.navigate('MudarSenha')} accessibilityRole="link" testID="link-atualizar-senha">
          Atualizar <Text style={estilos.verde}>senha</Text>
        </Text>

        {editavel && <BotaoPrimario titulo="Salvar alterações" onPress={salvar} carregando={salvando} testID="botao-salvar-perfil" />}

        <View style={estilos.acoes}>
          <BotaoSecundario titulo="Bloquear" onPress={onBloquear} />
          <BotaoPerigo titulo="Trocar de conta / Sair" onPress={sair} />
        </View>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  corpo: { padding: espacamento.grande, paddingBottom: espacamento.grande * 2 },
  titulo: { ...fonte({ fontSize: 22 }), color: cores.texto, marginBottom: espacamento.medio },
  rotulo: { ...fonte({ fontSize: 16 }), color: cores.texto, marginBottom: 2 },
  somenteLeitura: { backgroundColor: cores.campo, borderRadius: raio.campo, paddingHorizontal: espacamento.medio, paddingVertical: 10, marginBottom: espacamento.medio },
  valor: { fontSize: 16, color: cores.textoSecundario },
  atualizarSenha: { ...fonte({ fontSize: 18 }), color: cores.texto, marginTop: 4, marginBottom: espacamento.medio },
  verde: { color: cores.primaria },
  acoes: { marginTop: espacamento.grande, gap: espacamento.pequeno },
});
