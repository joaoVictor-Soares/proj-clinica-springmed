# springmed — aplicativo mobile (React Native / Expo)

Aplicativo mobile da clínica springmed. Os dados vêm do **backend Spring** (`springmed-backend`), pela camada
`src/services/repositories`. O app não guarda dados de negócio no aparelho, exceto a **foto de perfil**, que é local.

## Integração com o backend

1. Suba o backend no computador (ver `BACKEND.md` no projeto do backend), com `DB_SENHA` definida.
2. Confirme o IP do computador: `ipconfig` no Windows (IPv4). O app está configurado para **10.110.12.54**
   em `src/config.js` (`SERVIDOR_IP`). Se o IP mudar, troque apenas esse valor.
3. O celular e o computador precisam estar na **mesma rede Wi-Fi**.
4. No Windows, libere a porta **8080** no firewall (entrada), se o celular não conseguir conectar.
5. Teste no navegador do celular: `http://10.110.12.54:8080/api/clinicas` deve pedir autenticação (erro 401 em JSON).

Se o app mostrar "Não foi possível conectar ao servidor", confira os itens 2 a 4.

**Como a integração funciona:** `src/services/api/cliente.js` faz as chamadas (com o token guardado e tempo limite de
10 s). `src/services/repositories/index.js` tem os mesmos nomes de funções que as telas usavam antes, mas agora
chamam a API. Os mocks em `src/services/mocks` continuam existindo, só para os testes de regras.

**Limitações:** a foto de perfil fica só no aparelho (não vai para o servidor). Não há logout no servidor:
ao sair, só a sessão do aparelho é apagada.

## Estado do projeto

Entregas 1 a 5 concluídas. Checklist de aceite com o que foi verificado e o que não foi: `docs/CHECKLIST_ACEITE.md`.

| Área | Situação |
|---|---|
| Login por e-mail e senha, biometria, sessão, logout e bloqueio | Feito |
| Perfis: paciente, médico e recepção, com barra de abas própria (sem menu inicial) | Feito |
| Telas do Figma: splash, login, criar login (fictício), perfil, troca de senha, agendar consultas e pacientes em cards | Feito (entrega 6), revisão visual pendente |
| CRUD de médicos e pacientes com validação, estados e exclusão confirmada | Feito |
| Agendamento, remarcação, cancelamento (lógico) e agenda do médico | Feito |
| Regras de conflito de horário (médico e paciente) e agenda da clínica | Feito |
| Foto de perfil (câmera), com cancelamento e permissão negada tratados | Feito |
| Endereço da clínica, distância e rota (aplicativo de mapas do aparelho) | Feito |
| Lembretes locais, com conteúdo discreto e toque abrindo os detalhes | Feito |
| Lembrete por SMS (app de mensagens e envio simulado) | Feito |
| Sincronização local da agenda, com estados e cancelamento | Feito |
| Testes automatizados (lógica e interface) | Feito, ver "Testes" |

**Não implementado, por decisão:**
- **Bluetooth (sinais vitais):** exige hardware físico e build de desenvolvimento, sem como ser testado com mocks.
- **Push notifications remotas:** dependem de serviço externo e credenciais. O app só usa notificações locais.
- **Cadastro de especialidades e horários por telas:** os repositórios existem, mas não há telas para eles.

## Pré-requisitos

- Node.js LTS. A verificação foi feita com Node 22.
- npm (vem com o Node).
- Para executar no celular: app **Expo Go** (Android ou iOS). Alternativa: emulador Android ou simulador iOS.

## Instalação

```bash
npm install
npx expo install expo-location expo-font
```

`expo-location` é usado pela localização da clínica e `expo-font` carrega a fonte do design. Os dois **precisam ser
instalados** com o comando acima, na versão compatível com o SDK do projeto. Sem eles, o build falha.

### Fonte do design (Jua, opcional)

O design usa a fonte **Jua** (Google Fonts, licença livre). Antes de rodar:

1. Baixe a fonte em https://fonts.google.com/specimen/Jua (botão *Download family*).
2. Copie `Jua-Regular.ttf` para `assets/fonts/`.
3. Em `src/theme/fontes.js`, descomente o `require` e troque `FONTE_DO_DESIGN_INSTALADA` para `true`.

Por padrão, a fonte **não está instalada** e o app usa a fonte padrão do sistema. Para ativar a Jua, veja as instruções
em `src/theme/fontes.js`: descomente o `require` e troque `FONTE_DO_DESIGN_INSTALADA` para `true`. Enquanto o arquivo
não existir, o `require` precisa ficar comentado, senão o build falha.

Para os testes automatizados, instale as dependências de teste (ver "Testes").

## Execução

```bash
npx expo start
```

Leia o QR code com o Expo Go, ou pressione `a` (Android) ou `i` (iOS) no terminal.

## Credenciais de demonstração (fictícias)

| Perfil | E-mail | Senha |
|---|---|---|
| Recepção | recepcao@exemplo.com | recepcao123 |
| Médico | medico@exemplo.com | medico123 |
| Paciente | paciente@exemplo.com | paciente123 |

Todos os dados são inventados (nomes, CPFs, telefones, e-mails, CRMs, endereços e a clínica). Não use dados reais.

## Navegação

Depois do login, a tela principal tem uma **barra de abas inferior** (como no Figma). As abas mudam conforme o perfil.
Não há mais menu inicial. Telas de cadastro, detalhe e sincronização abrem por cima da barra.

- **Paciente:** Meu perfil, Agendar consultas, Histórico de consultas.
- **Médico:** Meu perfil, Minha agenda, Pacientes, Histórico de consultas.
- **Recepção:** Meu perfil, Médicos, Pacientes, Consultas. O botão "Sincronizar agenda" fica no topo das abas da equipe.

**Meu perfil** também tem os botões **Bloquear** e **Trocar de conta / Sair**.

## Perfis e navegação (detalhes)

- **Paciente:** agendar, remarcar e cancelar as próprias consultas; histórico; foto de perfil nos formulários não se aplica.
- **Médico:** a própria agenda ("Minha agenda"), histórico de consultas realizadas, pacientes com consulta com ele (somente leitura) e sincronização da agenda. Não altera consultas: para alterações, procura a recepção.
- **Recepção:** cadastro, edição e exclusão de médicos e pacientes; agendar, remarcar e cancelar para qualquer paciente; lembrete por SMS; sincronização da agenda.

## Dados mockados

Ficam em `src/services/mocks/`:

- `data/seed.js`: dados iniciais fictícios (médicos, pacientes, especialidades, horários, consultas e usuários de demonstração).
- `armazenamento.js`: coleções persistidas no AsyncStorage. As alterações sobrevivem a reinícios do app.
- `repositories/`: funções que as telas usam (`listar`, `buscarPorId`, `criar`, `atualizar`, `excluir` e as operações de consulta). Para trocar por uma API real, altera-se só a implementação desses arquivos.
- `falhas.js`: cenários de falha controláveis (`definirCenario('falhaLeitura' | 'falhaEscrita' | 'conexaoInterrompida' | 'nenhum')`).
- `redefinirDadosDemonstracao()` (em `armazenamento.js`): apaga as alterações salvas e volta aos dados iniciais.

Operações simuladas aparecem como "registrado neste dispositivo", nunca como enviado a um serviço externo.

## Recursos do aparelho

Cada recurso tem um service próprio. Nenhuma tela importa a biblioteca nativa diretamente.

| Recurso | Service | Comportamento |
|---|---|---|
| Biometria | `services/biometria.js` | Só é oferecida com sensor e digital cadastrada. Sem isso, o login por senha continua disponível. |
| Câmera | `services/camera.js` | Permissão pedida só ao tocar em "Tirar foto". Negada: oferece os ajustes (quando o sistema permite). Cancelada: o cadastro segue sem foto. |
| Localização | `services/localizacao.js` | Permissão pedida só ao tocar em "Ver distância" ou "Abrir rota". Negada: endereço continua visível e a tela orienta sobre os ajustes. |
| Notificações | `services/lembretes.js` | Permissão pedida ao agendar (contexto do usuário). Negada: o paciente é avisado de que o lembrete não será criado. A sincronização automática nunca abre o pedido. |
| SMS | `services/sms.js` | Abre o app de mensagens com destinatário e texto. Não confirma envio. O envio simulado sempre aparece como "simulado". |

## Lembretes

- Criados ao agendar ou remarcar, com antecedência definida em `src/config.js` (`ANTECEDENCIA_LEMBRETE_MIN`).
- Conteúdo discreto: "Você tem uma consulta às HH:MM." Sem médico, especialidade ou motivo.
- Um lembrete por consulta. Remarcar substitui o anterior; cancelar remove.
- Tocar no lembrete abre os detalhes da consulta, inclusive com o app fechado (após o login).

**Para testar um lembrete sem esperar:** em `src/config.js`, ajuste `ANTECEDENCIA_LEMBRETE_MIN` (por exemplo, `1`) e agende uma consulta alguns minutos à frente, num horário da agenda do médico.

## Sincronização da agenda

A tela "Sincronizar agenda" (recepção e médico) verifica se há consultas do mesmo médico no mesmo horário.
Estados: aguardando, processando, concluído, falhou e cancelado. O cálculo roda em partes, sem travar a tela,
e pode ser cancelado. Ao voltar para o app, a agenda é recarregada e a tela avisa se ela mudou.

**Limites:** a sincronização é local e demonstrativa. Não há servidor, nem execução periódica, nem em segundo
plano: a verificação acontece quando o usuário abre a tela ou toca em "Verificar".

A tela de comparação de algoritmos do curso ficou em `src/screens/Agenda/DiagnosticoSincronizacao.js` e só
é registrada em desenvolvimento (`__DEV__`).

## Testes

```bash
npm test                 # todas as suítes
npm run test:logica      # regras, repositórios, validações e recursos (sem interface)
npm run test:interface   # telas (React Native Testing Library)
```

**Dependências de teste** (não estão no `package.json` desta entrega): `jest-expo`, `jest` e
`@testing-library/react-native`. Instale-as com `npx expo install` para pegar as versões compatíveis com o SDK.

O que cada suíte cobre:

- **Lógica** (`tests/logica/`): 195 cenários. Repositórios e regras de consulta, validações (CPF, CRM, datas,
  telefone, senha no limite), máscaras, conflitos (inclusive horários que apenas se encostam), concorrência
  de agendamento, contagem de segmentos SMS (160 = 1, 161 = 2), normalização de telefone, distância,
  permissões negadas e falhas de câmera, GPS e biometria, lembretes e toques. Os módulos nativos são
  substituídos por stubs em `tests/stubs/`.
- **Interface** (`tests/interface/`): login inválido e válido, foto cancelada e permissão negada, estados de
  lista (carregando, vazio e erro com "Tentar novamente"), GPS sem permissão e biometria sem sensor.

**Situação desta entrega:** as suítes de lógica foram executadas com um executor mínimo que reproduz
`describe`, `test`, `expect` e `jest.mock` (todos os cenários passaram, e uma falha injetada foi detectada).
As suítes de interface foram escritas, mas **não foram executadas**: o Jest e o React Native Testing Library
não puderam ser instalados no ambiente de preparação. Rode `npm test` na sua máquina antes de considerar a
entrega validada.

## Build

- **Desenvolvimento:** `npx expo start`, testado com o Expo Go.
- **Build de desenvolvimento, preview ou produção:** **não configurado** nesta entrega. Não há `eas.json`
  nem `projectId`. Para configurar com EAS, é preciso criar a conta do projeto e rodar `npx eas-cli init`.
  Credenciais de assinatura (keystores, certificados, `.env`) não são versionadas, conforme o `.gitignore`.
- **Permissões declaradas** em `app.json`: câmera (`expo-image-picker`), localização (`expo-location`),
  biometria (`expo-local-authentication`).

## Testar em aparelho físico

1. Instale o Expo Go e rode `npx expo start`. Leia o QR code.
2. Entre com o usuário de demonstração e teste o fluxo completo. Os lembretes e a biometria pedem permissão
   no aparelho.
3. **Biometria:** cadastre uma digital ou rosto nos ajustes do aparelho antes de testar.
4. **Câmera e localização:** teste primeiro com a permissão concedida e depois negada, pelos ajustes do aparelho.
5. **SMS:** o aparelho precisa ter aplicativo de mensagens. O envio final é feito no próprio app.

## Recursos que dependem de aparelho ou configuração

- Biometria, câmera e localização exigem o sensor ou o recurso no aparelho e a permissão do sistema.
- Lembretes exigem a permissão de notificações no aparelho.
- Abrir a rota e a clínica no mapa depende de um aplicativo de mapas instalado.
- Abrir o SMS depende de um aplicativo de mensagens instalado.

## Limitações conhecidas

- **Expo Go:** não suporta notificações push remotas. Notificações locais devem ser validadas num aparelho real
  antes da entrega final, porque o comportamento varia entre sistemas.
- **Mapa:** a clínica é mostrada no aplicativo de mapas do aparelho, não há mapa embutido (ver `docs/decisoes/004-localizacao-e-mapa.md`).
- **Distância:** em linha reta, com tempo estimado a 30 km/h, sem considerar trânsito.
- **SMS:** não há envio real. A contagem de segmentos é uma estimativa por caracteres, sem considerar a codificação
  (acentos podem reduzir o limite real).
- **Sincronização:** local e demonstrativa, sem execução em segundo plano.
- **Bluetooth:** não implementado (ver "Estado do projeto").
- **Login de novos usuários:** a autenticação mockada tem só os usuários de demonstração. Médicos e pacientes
  cadastrados não conseguem entrar.
- **Interface:** as cores seguem `docs/`. Os testes de interface ainda não foram executados.

## Documentação de decisões

- `docs/decisoes/003-servico-de-cep.md`: ViaCEP para o endereço no cadastro (exceção à regra de não usar HTTP).
- `docs/decisoes/004-localizacao-e-mapa.md`: links para o aplicativo de mapas em vez de mapa embutido.
- `docs/decisoes/005-sms.md`: SMS pelo app do aparelho e envio simulado, sem gateway.
- `docs/CHECKLIST_ACEITE.md`: critérios de aceite do guia com o que foi verificado.
- `docs/TESTE_MANUAL.md`: roteiro passo a passo para testar login, perfis, dados fictícios e recursos no aparelho.

## Estrutura

```
App.js                       navegação (Stack) e rotas protegidas por perfil
index.js                     ponto de entrada
src/config.js                constantes do app, clínica fictícia e antecedência do lembrete
src/theme/                   cores, espaçamentos e raios de docs/
src/components/              componentes reutilizados (formulários, botões, estados, cartão da clínica, foto, SMS)
src/screens/                 telas, uma pasta por funcionalidade
src/services/                recursos do aparelho e regras de negócio
  biometria.js, camera.js, localizacao.js, sms.js, lembretes.js, sessao.js, agendamento.js, conflitos.js, viacep.js
src/services/mocks/          dados fictícios, repositórios locais, persistência e falhas simuladas
src/hooks/                   carregamento de listas, busca de CEP e tarefas pesadas
src/utils/                   validação, máscaras, agrupamento e regras da agenda (funções puras)
tests/logica/                suítes de regras (Jest)
tests/interface/             suítes de telas (React Native Testing Library)
tests/stubs/                 substitutos dos módulos nativos para os testes
docs/decisoes/               registros de decisão arquitetural
```
