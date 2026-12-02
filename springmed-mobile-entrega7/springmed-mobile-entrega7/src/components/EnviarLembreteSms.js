// src/components/EnviarLembreteSms.js
// Lembrete por SMS para a recepção. Duas ações: abrir o app de mensagens (o envio final é do usuário)
// ou envio simulado (confirmado antes e sempre exibido como "simulado").
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Alert } from 'react-native';
import { BotaoPrimario, BotaoSecundario } from './Botoes';
import { contarSegmentos, mensagemLembreteConsulta, abrirAppDeMensagens, enviarSimulado, LIMITE_SEGMENTO } from '../services/sms';
import { cores, espacamento, raio } from '../theme';

const TEXTO_ABERTO = 'O app de mensagens foi aberto. A mensagem só é enviada quando você tocar em enviar por lá.';

export default function EnviarLembreteSms({ telefone, data, hora }) {
  const [texto, setTexto] = useState(() => mensagemLembreteConsulta({ nomeClinica: 'springmed', data, hora }));
  const [resultado, setResultado] = useState(null);
  const segmentos = contarSegmentos(texto);
  const passou = texto.length > LIMITE_SEGMENTO;

  const abrirApp = async () => {
    const r = await abrirAppDeMensagens(telefone, texto);
    if (r.status === 'aberto') return setResultado({ tipo: 'aberto', texto: TEXTO_ABERTO });
    if (r.status === 'telefone_invalido') return setResultado({ tipo: 'erro', texto: 'Telefone do paciente inválido. Corrija o cadastro.' });
    setResultado({ tipo: 'erro', texto: 'Aplicativo de mensagens indisponível neste aparelho.' });
  };

  const enviarSimuladoConfirmado = () => {
    Alert.alert(
      'Envio simulado',
      `Nenhuma mensagem será enviada a um celular. O resultado será marcado como simulado.\n\n${segmentos} segmento(s).`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            const r = enviarSimulado(telefone, texto);
            if (r.status === 'simulado') return setResultado({ tipo: 'simulado', texto: r.rotulo });
            setResultado({ tipo: 'erro', texto: 'Telefone do paciente inválido. Corrija o cadastro.' });
          },
        },
      ],
    );
  };

  return (
    <View style={estilos.box} testID="enviar-sms">
      <Text style={estilos.titulo}>Lembrete por SMS</Text>
      <Text style={estilos.ajuda}>Mensagem curta, sem dados clínicos. Ela pode aparecer na tela bloqueada.</Text>
      <TextInput
        style={estilos.campo}
        value={texto}
        onChangeText={(t) => setTexto(t.slice(0, 320))}
        multiline
        accessibilityLabel="Texto do SMS"
        testID="texto-sms"
      />
      <Text style={[estilos.contador, passou && estilos.contadorAlerta]} testID="contador-sms">
        {texto.length} caracteres · {segmentos} segmento{segmentos === 1 ? '' : 's'}
      </Text>
      {passou && (
        <Text style={estilos.alerta}>
          Passou de {LIMITE_SEGMENTO} caracteres: a mensagem será enviada em {segmentos} partes. Encurte se possível.
        </Text>
      )}

      <BotaoPrimario titulo="Abrir no app de mensagens" onPress={abrirApp} />
      <BotaoSecundario titulo="Enviar (simulado)" onPress={enviarSimuladoConfirmado} />

      {resultado && (
        <Text style={[estilos.resultado, resultado.tipo === 'erro' && estilos.resultadoErro]} accessibilityRole="alert" testID="resultado-sms">
          {resultado.tipo === 'simulado' ? `Status: simulado. ${resultado.texto}` : resultado.texto}
        </Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  box: { backgroundColor: cores.fundoSecundario, borderRadius: raio.campo, padding: espacamento.medio, marginTop: espacamento.grande },
  titulo: { fontSize: 15, fontWeight: 'bold', color: cores.texto },
  ajuda: { fontSize: 12, color: cores.textoSecundario, marginTop: 2, marginBottom: espacamento.pequeno },
  campo: { backgroundColor: cores.fundo, borderRadius: raio.campo, padding: espacamento.medio, fontSize: 15, color: cores.texto, minHeight: 80, textAlignVertical: 'top' },
  contador: { fontSize: 12, color: cores.textoSecundario, marginTop: 4 },
  contadorAlerta: { color: cores.erro, fontWeight: 'bold' },
  alerta: { fontSize: 12, color: cores.erro, marginTop: 4 },
  resultado: { fontSize: 13, color: cores.texto, marginTop: espacamento.pequeno },
  resultadoErro: { color: cores.erro },
});
