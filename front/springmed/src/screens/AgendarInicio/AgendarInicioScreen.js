// src/screens/AgendarInicio/AgendarInicioScreen.js
// "Agendar consultas" do Figma (paciente): clínicas perto de você e lista de especialidades.
// A distância só é calculada quando o usuário pede a localização (guia 5.7).
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Linking } from 'react-native';
import Cabecalho from '../../components/Cabecalho';
import { BotaoSecundario } from '../../components/Botoes';
import { clinicasRepository, especialidadesRepository } from '../../services/mocks/repositories/cadastros';
import { obterPosicao, distanciaKm, urlRota } from '../../services/localizacao';
import { obterUsuario } from '../../services/sessao';
import { cores, espacamento, raio } from '../../theme';
import { fonte } from '../../theme/fontes';

const km = (d) => `${d.toFixed(1).replace('.', ',')} km`;

export default function AgendarInicioScreen({ navigation }) {
  const [usuario, setUsuario] = useState(null);
  const [clinicas, setClinicas] = useState([]);
  const [especialidades, setEspecialidades] = useState([]);
  const [distancias, setDistancias] = useState({});
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    obterUsuario().then(setUsuario);
    clinicasRepository.listar().then(setClinicas).catch(() => {});
    especialidadesRepository.listar().then(setEspecialidades).catch(() => {});
  }, []);

  const usarLocalizacao = async () => {
    const r = await obterPosicao();
    if (r.status !== 'ok') {
      setAviso(r.status === 'sem_permissao'
        ? 'Permissão de localização negada. Ative-a nos ajustes para ver a distância.'
        : 'Não foi possível obter sua localização agora.');
      return;
    }
    setAviso(null);
    const mapa = {};
    clinicas.forEach((c) => { mapa[c.id] = distanciaKm(r, c); });
    setDistancias(mapa);
  };

  const abrirClinica = (c) => {
    Alert.alert(c.nome, `${c.logradouro}, ${c.numero}`, [
      { text: 'Fechar', style: 'cancel' },
      { text: 'Abrir rota', onPress: () => Linking.openURL(urlRota(c)).catch(() => {}) },
    ]);
  };

  return (
    <View style={estilos.container}>
      <Cabecalho nome={usuario?.nome} titulo={usuario?.nome} />
      <ScrollView contentContainerStyle={estilos.corpo}>
        <Text style={estilos.titulo}>Agendar consultas</Text>

        <Text style={estilos.secao}>Procure uma clínica perto de você</Text>
        <View style={estilos.lista}>
          {clinicas.map((c, i) => (
            <TouchableOpacity key={c.id} style={[estilos.item, i > 0 && estilos.itemSeparador]} onPress={() => abrirClinica(c)} accessibilityRole="button" testID={`clinica-${c.id}`}>
              <View style={{ flex: 1 }}>
                <Text style={estilos.itemTitulo}>{c.nome}</Text>
                <Text style={estilos.itemSub}>{c.logradouro} n {c.numero}</Text>
              </View>
              <Text style={estilos.distancia}>{distancias[c.id] !== undefined ? km(distancias[c.id]) : '—'}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <BotaoSecundario titulo="Ver distância até as clínicas" onPress={usarLocalizacao} testID="botao-distancias" />
        {aviso && <Text style={estilos.aviso}>{aviso}</Text>}

        <Text style={estilos.secao}>Escolha a especialidade</Text>
        <View style={estilos.lista}>
          {especialidades.map((e, i) => (
            <TouchableOpacity
              key={e.id}
              style={[estilos.item, i > 0 && estilos.itemSeparador]}
              onPress={() => navigation.navigate('AgendarConsulta', { especialidade: e.nome })}
              accessibilityRole="button"
              testID={`especialidade-${e.id}`}
            >
              <Text style={estilos.itemTitulo}>{e.nome}</Text>
              <Text style={estilos.seta}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.fundo },
  corpo: { padding: espacamento.grande, paddingBottom: espacamento.grande * 2 },
  titulo: { ...fonte({ fontSize: 22 }), color: cores.texto, marginBottom: espacamento.medio },
  secao: { ...fonte({ fontSize: 18 }), color: cores.texto, marginTop: espacamento.medio, marginBottom: espacamento.pequeno },
  lista: { backgroundColor: cores.campo, borderRadius: raio.campo, overflow: 'hidden', marginBottom: espacamento.pequeno },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: espacamento.medio, paddingVertical: 12, backgroundColor: cores.fundo },
  itemSeparador: { borderTopWidth: 1, borderTopColor: cores.campo },
  itemTitulo: { ...fonte({ fontSize: 18 }), color: cores.texto },
  itemSub: { fontSize: 12, color: cores.textoSecundario },
  distancia: { ...fonte({ fontSize: 18 }), color: cores.texto },
  seta: { fontSize: 24, color: cores.textoSecundario },
  aviso: { color: cores.textoSecundario, fontSize: 13, marginTop: espacamento.pequeno },
});
