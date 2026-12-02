# 004 - Localização e mapa da clínica

| Campo | Preenchimento |
|---|---|
| Situação | Aceita |
| Squad | Alice Prado e Silva, João Victor da Silva Neves Soares |
| Data | 25/11/2026 |
| Responsável pelo registro | a preencher |

## Contexto

O guia (5.7) pede o endereço da clínica sempre visível, a distância e o tempo estimado até ela quando o
usuário pedir, a clínica "no mapa" e uma ação para abrir a rota no aplicativo de mapas do aparelho. Se a
permissão for negada, o endereço continua visível e o usuário é orientado.

## Opções consideradas

| Opção | Chave de API | Testável sem aparelho | Observações |
|---|---|---|---|
| Mapa embutido (react-native-maps) | Sim, no Android (Google Maps) | Não | Exige build de desenvolvimento para funcionar de forma confiável |
| Mapa embutido em WebView com serviço de tiles | Depende do serviço | Parcialmente | Carrega conteúdo de rede de terceiros |
| Links para o aplicativo de mapas do aparelho | Não | Sim (a URL é verificada) | Usa o app que o usuário já tem |

## Decisão

Opção escolhida: **links para o aplicativo de mapas do aparelho**, por três motivos: não exige chave de API,
não exige build de desenvolvimento e a URL gerada pode ser testada. A distância é calculada em linha reta
(haversine) e o tempo é uma estimativa a 30 km/h, sem considerar trânsito. A decisão substitui o uso de
react-native-maps previsto anteriormente.

**Limitação registrada:** não há mapa embutido na tela. A "visualização no mapa" é feita pelo aplicativo
de mapas. Se um mapa embutido for exigido, esta decisão precisa ser revisada.

## Consequências

- **Fica mais fácil:** nenhuma chave de API, nenhum build nativo extra, fácil de testar.
- **Fica mais limitado:** o usuário sai do aplicativo para ver o mapa ou a rota.
- **Precisa ser providenciado:** o pacote `expo-location` precisa ser instalado com `npx expo install expo-location`.
- **Responsável:** a preencher.

## Plano B

Trocar para mapa embutido sem alterar as telas: a interface depende só de `services/localizacao.js`
(`obterPosicao`, `distanciaKm`, `urlRota`, `urlMapa`).

## Como saberemos que deu errado

- Usuários reclamando que precisam sair do aplicativo para ver o mapa com frequência.
- Permissão de localização negada na maioria dos acessos, o que indicaria que a orientação na tela não basta.
