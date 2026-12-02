// src/screens/Login/LoginBiometrico.js
// Tela inicial do app. A biometria NÃO autentica em servidor: ela só destranca, neste aparelho,
// o token da sessão guardada no cofre. Quem confirma a sessão é o repositório de autenticação mockado.
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator } from 'react-native';
import { biometriaDisponivel, autenticarComBiometria } from '../../services/biometria';
import { obterToken, obterUsuario, limparSessao } from '../../services/sessao';
import { autenticacaoRepository } from '../../services/mocks/repositories/autenticacao';
import { entrarNoApp } from '../../services/navegacao';
import { cores, espacamento, raio } from '../../theme';

export default function LoginBiometrico({ navigation }) {
  const [verificando, setVerificando] = useState(true);
  const [temSessao, setTemSessao] = useState(false);
  const [podeUsarBiometria, setPodeUsarBiometria] = useState(false);
  const [autenticando, setAutenticando] = useState(false);
  const [nomeUsuario, setNomeUsuario] = useState(null);
  const [erro, setErro] = useState(null);
  const tentouAutomatico = useRef(false);

  useEffect(() => {
    let ativo = true;

    const verificar = async () => {
      try {
        const token = await obterToken();
        if (!ativo) return;
        setTemSessao(!!token);

        if (token) {
          const usuario = await obterUsuario();
          if (!ativo) return;
          setNomeUsuario(usuario?.nome ?? null);

          const disponivel = await biometriaDisponivel();
          if (!ativo) return;
          // Sem sensor ou sem digital cadastrada, a opção biométrica não é oferecida.
          setPodeUsarBiometria(disponivel);
        }
      } catch (e) {
        if (ativo) setPodeUsarBiometria(false);
      } finally {
        if (ativo) setVerificando(false);
      }
    };

    verificar();
    return () => { ativo = false; };
  }, []);

  // Abre o prompt da biometria sozinho, uma única vez, quando tudo está pronto.
  useEffect(() => {
    if (!verificando && podeUsarBiometria && !tentouAutomatico.current) {
      tentouAutomatico.current = true;
      entrarComBiometria();
    }
  }, [verificando, podeUsarBiometria]);

  const irParaSenha = () => navigation.navigate('Login');

  const entrarComBiometria = async () => {
    if (autenticando) return;
    setErro(null);
    setAutenticando(true);

    try {
      const resultado = await autenticarComBiometria('Confirme sua digital para acessar os dados da clínica');

      if (!resultado.ok) {
        if (resultado.motivo === 'cancelada') return; // cancelar é escolha, não erro
        if (resultado.motivo === 'bloqueada') {
          setErro('Muitas tentativas. Aguarde um pouco ou entre com e-mail e senha.');
        } else {
          setErro('Não foi possível confirmar sua digital. Tente de novo ou use e-mail e senha.');
        }
        return;
      }

      // Biometria ok: confere se a sessão guardada ainda vale.
      try {
        const token = await obterToken();
        await autenticacaoRepository.perfilDoToken(token);
      } catch (e) {
        if (e.codigo === 'SESSAO_INVALIDA') {
          await limparSessao();
          setTemSessao(false);
          setPodeUsarBiometria(false);
          setNomeUsuario(null);
          setErro('Sua sessão expirou. Entre com e-mail e senha.');
        } else {
          setErro('Não foi possível verificar sua sessão agora. Tente novamente.');
        }
        return;
      }

      entrarNoApp(navigation);
    } catch (e) {
      setErro('A biometria não está disponível agora. Entre com e-mail e senha.');
    } finally {
      setAutenticando(false);
    }
  };

  if (verificando) {
    return (
      <View style={estilos.container}>
        <ActivityIndicator size="large" color={cores.primaria} accessibilityLabel="Verificando sessão" />
      </View>
    );
  }

  return (
    <View style={estilos.container}>
      <View style={estilos.cabecalho}>
        <Image source={require('../../../assets/logo.png')} style={estilos.logo} resizeMode="contain" accessibilityLabel="springmed" />
      </View>

      <View style={estilos.corpo}>
        <Text style={estilos.titulo}>Bem vindo ao springmed</Text>
        {nomeUsuario && <Text style={estilos.saudacao}>Olá, {nomeUsuario}</Text>}

        {temSessao && podeUsarBiometria && (
          <TouchableOpacity
            style={[estilos.botao, autenticando && estilos.botaoDesativado]}
            onPress={entrarComBiometria}
            disabled={autenticando}
            accessibilityRole="button"
            accessibilityState={{ disabled: autenticando, busy: autenticando }}
            testID="botao-biometria"
          >
            {autenticando ? (
              <ActivityIndicator color={cores.primariaTexto} />
            ) : (
              <Text style={estilos.botaoTexto}>Entrar com biometria</Text>
            )}
          </TouchableOpacity>
        )}

        {erro && <Text style={estilos.erro} accessibilityRole="alert" testID="mensagem-erro">{erro}</Text>}

        {/* Acesso com senha disponível em todos os estados */}
        <TouchableOpacity
          style={estilos.botaoSecundario}
          onPress={irParaSenha}
          accessibilityRole="button"
          testID="botao-entrar-senha"
        >
          <Text style={estilos.botaoSecundarioTexto}>Entrar com senha</Text>
        </TouchableOpacity>
      </View>

      <View style={estilos.rodape}>
        <Text style={estilos.rodapeTexto}>Ambiente de demonstração — dados fictícios</Text>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: {
    backgroundColor: cores.primaria,
    paddingTop: 52,
    paddingBottom: espacamento.pequeno,
    paddingHorizontal: espacamento.grande,
    alignItems: 'center',
  },
  logo: { width: 200, height: 70 },
  corpo: { flex: 1, padding: espacamento.grande, justifyContent: 'center' },
  titulo: { fontSize: 24, fontWeight: 'bold', color: cores.texto, textAlign: 'center', marginBottom: espacamento.medio },
  saudacao: { fontSize: 16, color: cores.textoSecundario, textAlign: 'center', marginBottom: espacamento.grande },
  botao: {
    backgroundColor: cores.primaria,
    borderRadius: raio.botao,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: espacamento.pequeno,
  },
  botaoDesativado: { backgroundColor: cores.desativado },
  botaoTexto: { color: cores.primariaTexto, fontWeight: 'bold', fontSize: 16 },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: raio.botao,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: espacamento.medio,
  },
  botaoSecundarioTexto: { color: cores.primaria, fontWeight: 'bold', fontSize: 16 },
  erro: { color: cores.erro, marginTop: espacamento.medio, textAlign: 'center' },
  rodape: { padding: espacamento.medio, backgroundColor: cores.primaria, alignItems: 'center' },
  rodapeTexto: { color: cores.primariaTexto, fontSize: 12 },
});
