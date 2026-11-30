// src/services/sms.js
// SMS em duas formas (guia 5.12). Nenhuma chama rede: o envio simulado é só uma representação local.
//  1) abrirAppDeMensagens: prepara a mensagem no app de SMS do aparelho. O usuário envia lá.
//  2) enviarSimulado: representa o fluxo futuro, sem gateway. Resultado sempre "simulado".
import { Linking, Platform } from 'react-native';

export const LIMITE_SEGMENTO = 160;
const CARACTERES_POR_SEGMENTO_CONCATENADO = 153; // segmentos longos perdem espaço para cabeçalho

// Aceita (11) 90000-0001, 11900000001, +55 11 90000-0001, 5511900000001. Devolve +55XXXXXXXXXXX ou null.
export function normalizarTelefone(valor) {
  let d = String(valor ?? '').replace(/\D/g, '');
  if (d.startsWith('0055')) d = d.slice(4);
  else if (d.startsWith('55') && (d.length === 12 || d.length === 13)) d = d.slice(2);
  if (d.length !== 10 && d.length !== 11) return null;
  if (!/^[1-9][1-9]/.test(d)) return null;
  return `+55${d}`;
}

// Regra do guia: até 160 caracteres = 1 segmento; 161 em diante = 2 (e assim por diante).
export function contarSegmentos(texto) {
  const n = String(texto ?? '').length;
  if (n === 0) return 0;
  if (n <= LIMITE_SEGMENTO) return 1;
  return Math.ceil(n / CARACTERES_POR_SEGMENTO_CONCATENADO);
}

// Lembrete curto e discreto: sem especialidade, diagnóstico, medicação ou exame.
export function mensagemLembreteConsulta({ nomeClinica = 'springmed', data, hora }) {
  return `${nomeClinica}: lembrete de consulta em ${data} às ${hora}. Para remarcar, ligue para a clínica.`;
}

// Abre o app de mensagens com destinatário e texto preenchidos. Não confirma envio nem entrega.
export async function abrirAppDeMensagens(telefone, texto) {
  const e164 = normalizarTelefone(telefone);
  if (!e164) return { status: 'telefone_invalido' };
  // iOS separa o corpo com '&' e Android com '?'.
  const separador = Platform.OS === 'ios' ? '&' : '?';
  const url = `sms:${e164}${separador}body=${encodeURIComponent(texto)}`;
  try {
    const disponivel = await Linking.canOpenURL(`sms:${e164}`);
    if (!disponivel) return { status: 'indisponivel' };
    await Linking.openURL(url);
    return { status: 'aberto' };
  } catch (e) {
    return { status: 'indisponivel' };
  }
}

// Envio SIMULADO: não há rede. Devolve sempre "simulado" e a contagem de segmentos.
export function enviarSimulado(telefone, texto) {
  const e164 = normalizarTelefone(telefone);
  if (!e164) return { status: 'telefone_invalido' };
  return { status: 'simulado', destinatario: e164, segmentos: contarSegmentos(texto), rotulo: 'Envio simulado — nenhum celular recebeu esta mensagem.' };
}
