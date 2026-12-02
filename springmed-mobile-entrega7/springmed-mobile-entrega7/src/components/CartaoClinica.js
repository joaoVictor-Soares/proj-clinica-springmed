// src/components/CartaoClinica.js
// Endereço da clínica sempre visível. Distância e rota só são pedidas quando o usuário toca no botão
// (a permissão de localização é solicitada nesse momento). Sem permissão, o endereço continua na tela.
import React, { useState } from 'react';
import { View, Text, StyleSheet, Linking, Alert } from 'react-native';
import { BotaoPrimario, BotaoSecundario } from './Botoes';
import { obterPosicao, distanciaKm, tempoEstimadoMin, urlRota, urlMapa } from '../services/localizacao';
import { CLINICA } from '../config';
import { cores, espacamento, raio } from '../theme';

const enderecoClinica = () =>
  `${CLINICA.logradouro}, ${CLINICA.numero} - ${CLINICA.bairro} · ${CLINICA.cidade}/${CLINICA.uf}`;

async function abrirLink(url, fallbackTexto) {
  try {
    if (await Linking.canOpenURL(url)) return Linking.openURL(url);
  } catch (e) { /* cai no alerta abaixo */ }
  Alert.alert('Aplicativo de mapas indisponível', `Não foi possível abrir o mapa. ${fallbackTexto}`);
}

export default function CartaoClinica() {
  const [estado, setEstado] = useState({ fase: 'parado' }); // parado | buscando | ok | sem_permissao | indisponivel
  const [distancia, setDistancia] = useState(null);

  const calcularDistancia = async () => {
    setEstado({ fase: 'buscando' });
    const r = await obterPosicao();
    if (r.status === 'ok') {
      const km = distanciaKm(r, CLINICA);
      setDistancia({ km, min: tempoEstimadoMin(km) });
      return setEstado({ fase: 'ok' });
    }
    setEstado({ fase: r.status === 'sem_permissao' ? 'sem_permissao' : 'indisponivel', podeAbrirAjustes: r.podeAbrirAjustes });
  };

  const ajustes = () => Linking.openSettings();

  return (
    <View style={estilos.cartao} testID="cartao-clinica">
      <Text style={estilos.nome}>{CLINICA.nome}</Text>
      <Text style={estilos.endereco}>{enderecoClinica()}</Text>
      <Text style={estilos.telefone}>Telefone: {CLINICA.telefone}</Text>

      {estado.fase === 'ok' && distancia && (
        <Text style={estilos.destaque} testID="distancia-clinica">
          Você está a {distancia.km.toFixed(1).replace('.', ',')} km (≈ {distancia.min} min, estimativa em linha reta).
        </Text>
      )}
      {estado.fase === 'sem_permissao' && (
        <Text style={estilos.aviso}>
          Permissão de localização negada. Para ver a distância, ative a localização do springmed nos ajustes do aparelho.
          O endereço continua disponível acima.
        </Text>
      )}
      {estado.fase === 'indisponivel' && (
        <Text style={estilos.aviso}>Não foi possível obter sua localização agora. O endereço continua disponível acima.</Text>
      )}

      <BotaoSecundario
        titulo={estado.fase === 'buscando' ? 'Calculando...' : 'Ver distância até a clínica'}
        onPress={calcularDistancia}
        desativado={estado.fase === 'buscando'}
        testID="botao-distancia"
      />
      {estado.fase === 'sem_permissao' && estado.podeAbrirAjustes && (
        <BotaoSecundario titulo="Abrir ajustes do aparelho" onPress={ajustes} />
      )}
      <BotaoPrimario
        titulo="Abrir rota no aplicativo de mapas"
        onPress={() => abrirLink(urlRota(CLINICA), `Endereço: ${enderecoClinica()}`)}
      />
      <BotaoSecundario
        titulo="Ver a clínica no mapa"
        onPress={() => abrirLink(urlMapa(CLINICA), `Endereço: ${enderecoClinica()}`)}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { backgroundColor: cores.fundoSecundario, borderRadius: raio.campo, padding: espacamento.medio, marginBottom: espacamento.medio },
  nome: { fontSize: 16, fontWeight: 'bold', color: cores.texto },
  endereco: { fontSize: 14, color: cores.texto, marginTop: 4 },
  telefone: { fontSize: 13, color: cores.textoSecundario, marginTop: 2 },
  destaque: { fontSize: 14, color: cores.primaria, fontWeight: 'bold', marginTop: espacamento.pequeno },
  aviso: { fontSize: 13, color: cores.textoSecundario, marginTop: espacamento.pequeno },
});
