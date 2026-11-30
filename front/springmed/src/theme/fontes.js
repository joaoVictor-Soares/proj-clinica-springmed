// src/theme/fontes.js
// Fonte do design (Figma): Jua Regular, do Google Fonts (licença livre).
// O arquivo precisa estar em assets/fonts/Jua-Regular.ttf (baixe em fonts.google.com/specimen/Jua).
// O require é estático: sem o arquivo, o build falha. Esse é o comportamento esperado para forçar a inclusão.
import { useFonts } from 'expo-font';

export const FAMILIA_TITULO = 'Jua';

export function useFontesDoApp() {
  return useFonts({
    Jua: require('../../assets/fonts/Jua-Regular.ttf'),
  });
}

// Estilo de texto com a fonte do design. Use em todo Text novo.
export const fonte = (extra = {}) => ({ fontFamily: FAMILIA_TITULO, ...extra });
