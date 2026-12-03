// src/theme/fontes.js
// Fonte do design (Figma): Jua Regular, do Google Fonts (licença livre).
//
// SITUAÇÃO PADRÃO: a fonte NÃO está instalada. O app compila e usa a fonte padrão do sistema.
// Para ativar a Jua:
//   1. Baixe em https://fonts.google.com/specimen/Jua e copie Jua-Regular.ttf para assets/fonts/.
//   2. Descomente a linha marcada abaixo e troque FONTE_DO_DESIGN_INSTALADA para true.
// O require precisa ficar comentado enquanto o arquivo não existir: o empacotador resolve o caminho
// no build, e um arquivo ausente quebra a compilação.
import { useFonts } from 'expo-font';

export const FAMILIA_TITULO = 'Jua';
export const FONTE_DO_DESIGN_INSTALADA = false;

export function useFontesDoApp() {
  const [carregada] = useFonts(
    FONTE_DO_DESIGN_INSTALADA
      ? {
          // Jua: require('../../assets/fonts/Jua-Regular.ttf'), // <- descomente ao instalar o arquivo
        }
      : {},
  );
  // Sem o arquivo, não há nada a carregar: libera a interface imediatamente.
  return [FONTE_DO_DESIGN_INSTALADA ? carregada : true];
}

// Estilo de texto com a fonte do design. Sem a fonte instalada, o sistema usa a padrão.
export const fonte = (extra = {}) => ({ fontFamily: FAMILIA_TITULO, ...extra });
