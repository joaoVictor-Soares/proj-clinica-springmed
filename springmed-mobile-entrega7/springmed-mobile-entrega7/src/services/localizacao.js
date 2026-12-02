// src/services/localizacao.js
// GPS do aparelho e cálculo de distância. A permissão é pedida só quando o usuário pede a rota ou a distância.
// Resultado de obterPosicao: { status: 'ok', latitude, longitude } | { status: 'sem_permissao', podeAbrirAjustes }
// | { status: 'indisponivel' }.
import * as Location from 'expo-location';

const RAIO_TERRA_KM = 6371;
const VELOCIDADE_MEDIA_KMH = 30; // estimativa urbana simples; é uma estimativa, não uma rota calculada

const rad = (graus) => (graus * Math.PI) / 180;

// Distância em linha reta (fórmula de haversine), em km.
export function distanciaKm(a, b) {
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

// Tempo estimado em minutos (arredondado para cima). Não considera trânsito real.
export function tempoEstimadoMin(km) {
  return Math.max(1, Math.ceil((km / VELOCIDADE_MEDIA_KMH) * 60));
}

export async function obterPosicao() {
  try {
    const permissao = await Location.requestForegroundPermissionsAsync();
    if (!permissao.granted) {
      return { status: 'sem_permissao', podeAbrirAjustes: permissao.canAskAgain === false };
    }
    const posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { status: 'ok', latitude: posicao.coords.latitude, longitude: posicao.coords.longitude };
  } catch (e) {
    return { status: 'indisponivel' };
  }
}

// Link que abre a rota no aplicativo de mapas do aparelho (sem chave de API).
export const urlRota = (destino) =>
  `https://www.google.com/maps/dir/?api=1&destination=${destino.latitude},${destino.longitude}`;

// Link que mostra o ponto no aplicativo de mapas (sem rota).
export const urlMapa = (ponto) =>
  `https://www.google.com/maps/search/?api=1&query=${ponto.latitude},${ponto.longitude}`;
