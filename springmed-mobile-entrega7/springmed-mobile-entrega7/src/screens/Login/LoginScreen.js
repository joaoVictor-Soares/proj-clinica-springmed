// src/screens/Login/LoginScreen.js
// Login do Figma: cabeçalho verde com a marca, campos "Usuario" e "Senha", links de cadastro e de digital.
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Image, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { salvarSessao } from '../../services/sessao';
import { autenticacaoRepository } from '../../services/mocks/repositories/autenticacao';
import { entrarNoApp } from '../../services/navegacao';
import { cores, espacamento, raio } from '../../theme';
import { fonte } from '../../theme/fontes';

const Logo = require('../../../assets/logo.png');

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState(null);

  const entrar = async () => {
    if (entrando) return;
    setErro(null);
    if (!email.trim() || !senha) {
      setErro('Preencha e-mail e senha.');
      return;
    }
    setEntrando(true);
    try {
      const dados = await autenticacaoRepository.entrar(email.trim(), senha);
      await salvarSessao(dados.token, dados.usuario);
      setSenha('');
      entrarNoApp(navigation);
    } catch (e) {
      setErro(e.codigo === 'CREDENCIAIS_INVALIDAS' ? 'E-mail ou senha inválidos' : 'Não foi possível entrar agora. Tente novamente.');
    } finally {
      setEntrando(false);
    }
  };

  return (
    <View style={estilos.container}>
      <View style={estilos.cabecalho}>
        <Image source={Logo} style={estilos.logo} resizeMode="contain" accessibilityLabel="springmed" />
      </View>

      <ScrollView contentContainerStyle={estilos.corpo} keyboardShouldPersistTaps="handled">
        <Text style={estilos.titulo}>Bem vindo ao{'\n'}springmed</Text>

        <Text style={estilos.rotulo}>Usuario</Text>
        <TextInput
          style={estilos.campo}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          accessibilityLabel="Usuario (e-mail)"
          testID="campo-email"
        />

        <Text style={estilos.rotulo}>Senha</Text>
        <TextInput
          style={estilos.campo}
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          accessibilityLabel="Senha"
          testID="campo-senha"
        />

        {erro && <Text style={estilos.erro} accessibilityRole="alert" testID="mensagem-erro">{erro}</Text>}

        <TouchableOpacity
          style={[estilos.botao, entrando && estilos.botaoDesativado]}
          onPress={entrar}
          disabled={entrando}
          accessibilityRole="button"
          accessibilityState={{ disabled: entrando, busy: entrando }}
          testID="botao-entrar"
        >
          {entrando ? <ActivityIndicator color={cores.primariaTexto} /> : <Text style={estilos.botaoTexto}>Entrar</Text>}
        </TouchableOpacity>

        <Text style={estilos.link}>
          Crie sua conta{' '}
          <Text style={estilos.linkDestaque} onPress={() => navigation.navigate('CriarLogin')} accessibilityRole="link" testID="link-criar-conta">aqui</Text>
        </Text>
        <Text style={estilos.link}>
          Acesse por{' '}
          <Text style={estilos.linkDestaque} onPress={() => navigation.navigate('LoginBiometrico')} accessibilityRole="link" testID="link-digital">digital</Text>
        </Text>
      </ScrollView>

      <View style={estilos.rodape}>
        <Text style={estilos.rodapeTexto}>2026 ©</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: { backgroundColor: cores.primaria, paddingTop: 52, paddingBottom: espacamento.pequeno, paddingHorizontal: espacamento.grande, alignItems: 'center' },
  logo: { width: 200, height: 70 },
  corpo: { padding: espacamento.grande, paddingTop: espacamento.grande * 1.5, flexGrow: 1 },
  titulo: { ...fonte({ fontSize: 30 }), color: cores.texto, textAlign: 'center', marginBottom: espacamento.grande * 1.5, lineHeight: 36 },
  rotulo: { ...fonte({ fontSize: 16 }), color: cores.texto, marginBottom: 4 },
  campo: { backgroundColor: cores.campo, borderRadius: raio.campo, paddingHorizontal: espacamento.medio, paddingVertical: 12, marginBottom: espacamento.medio, fontSize: 16, color: cores.texto, borderWidth: 1, borderColor: cores.borda },
  erro: { color: cores.erro, marginBottom: espacamento.medio, textAlign: 'center' },
  botao: { backgroundColor: cores.primaria, borderRadius: raio.botao, paddingVertical: 10, paddingHorizontal: 36, alignSelf: 'center', marginTop: espacamento.pequeno },
  botaoDesativado: { backgroundColor: cores.desativado },
  botaoTexto: { ...fonte({ fontSize: 20 }), color: cores.primariaTexto },
  link: { ...fonte({ fontSize: 17 }), color: cores.texto, textAlign: 'center', marginTop: espacamento.medio },
  linkDestaque: { color: cores.primaria },
  rodape: { backgroundColor: cores.primaria, paddingVertical: 10, alignItems: 'center' },
  rodapeTexto: { ...fonte({ fontSize: 14 }), color: cores.primariaTexto },
});
