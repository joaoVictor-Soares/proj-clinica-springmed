// src/screens/Perfil/MudarSenhaScreen.js
// Atualização de Senha do Figma. Troca a senha do usuário logado (mock, persistido no aparelho).
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Alert } from 'react-native';
import Cabecalho from '../../components/Cabecalho';
import CampoFormulario from '../../components/CampoFormulario';
import { BotaoPrimario } from '../../components/Botoes';
import { autenticacaoRepository } from '../../services/mocks/repositories/autenticacao';
import { obterUsuario } from '../../services/sessao';
import { MINIMO_SENHA } from '../../utils/validacao';
import { cores, espacamento } from '../../theme';
import { fonte } from '../../theme/fontes';

export default function MudarSenhaScreen({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirma, setConfirma] = useState('');
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState(false);

  useEffect(() => { obterUsuario().then(setUsuario); }, []);

  const salvar = async () => {
    if (salvando) return;
    const e = {};
    if (!atual) e.atual = 'Campo obrigatório';
    if (!nova) e.nova = 'Campo obrigatório';
    else if (nova.length < MINIMO_SENHA) e.nova = `Use pelo menos ${MINIMO_SENHA} caracteres`;
    if (!confirma) e.confirma = 'Campo obrigatório';
    else if (confirma !== nova) e.confirma = 'As senhas não coincidem';
    setErros(e);
    if (Object.keys(e).length) return;

    setSalvando(true);
    try {
      await autenticacaoRepository.alterarSenha(usuario.id, atual, nova);
      Alert.alert('Senha atualizada', 'Use a nova senha no próximo acesso.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err) {
      Alert.alert('Não foi possível atualizar', err.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <View style={estilos.container}>
      <Cabecalho titulo={usuario?.nome ?? ''} nome={usuario?.nome} aoVoltar={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={estilos.corpo} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>Atualização de Senha</Text>
        <CampoFormulario rotulo="Senha atual" value={atual} onChangeText={setAtual} secureTextEntry erro={erros.atual} testID="campo-senha-atual" />
        <CampoFormulario rotulo="Nova senha" value={nova} onChangeText={setNova} secureTextEntry erro={erros.nova} testID="campo-nova-senha" />
        <CampoFormulario rotulo="Confirmar nova senha" value={confirma} onChangeText={setConfirma} secureTextEntry erro={erros.confirma} testID="campo-confirma-senha" />
        <BotaoPrimario titulo="Salvar" onPress={salvar} carregando={salvando} testID="botao-salvar-senha" />
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  corpo: { padding: espacamento.grande },
  titulo: { ...fonte({ fontSize: 22 }), color: cores.texto, marginBottom: espacamento.medio },
});
