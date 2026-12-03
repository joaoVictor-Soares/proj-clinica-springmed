# SpringMed — Sistema de Agendamento para Clínica Médica

Aplicativo mobile e API para agendamento de consultas em uma clínica médica. Pacientes agendam, remarcam e
cancelam consultas; a recepção cuida do cadastro; o médico acompanha a própria agenda.

Projeto integrador da unidade curricular **Aplicações Mobile**.

**Squad:** Alice Prado e Silva / João Victor da Silva Neves Soares
**Curso:** Superior de Tecnologia em Análise e Desenvolvimento de Sistemas — Turma STADS
**Professor:** Prof. Dr. Maurício Falvo

---

## Sumário

1. [Sobre o projeto](#sobre-o-projeto)
2. [Estrutura do repositório](#estrutura-do-repositório)
3. [Funcionalidades](#funcionalidades)
4. [Telas principais](#telas-principais)
5. [Tecnologias](#tecnologias)
6. [Pré-requisitos](#pré-requisitos)
7. [Passo a passo: rodar a aplicação](#passo-a-passo-rodar-a-aplicação)
8. [Credenciais de demonstração](#credenciais-de-demonstração)
9. [Permissões do aparelho](#permissões-do-aparelho)
10. [Testes](#testes)
11. [Problemas comuns](#problemas-comuns)
12. [Build de produção](#build-de-produção)
13. [Limitações conhecidas](#limitações-conhecidas)
14. [Documentação complementar](#documentação-complementar)
15. [Equipe e licença](#equipe-e-licença)

---

## Sobre o projeto

O aplicativo conversa com uma API REST própria, construída em Spring Boot com banco MySQL. Toda a agenda
(médicos, pacientes, especialidades, horários e consultas) fica no servidor. O celular guarda apenas a sessão
de login e a foto de perfil.

Durante o desenvolvimento, a comunicação é feita por HTTP dentro da rede local do laboratório. Para uso real,
a API deve ser publicada com HTTPS, porque trafega dados sensíveis de pacientes.

## Estrutura do repositório

```
proj-clinica-springmed/
├── front/springmed/          Aplicativo mobile (React Native + Expo, SDK 58)
│   ├── App.js                Navegação e rotas protegidas por perfil
│   ├── src/config.js         IP do servidor (SERVIDOR_IP) e constantes
│   ├── src/screens/          Telas
│   ├── src/services/         Acesso ao servidor, sessão e recursos do aparelho
│   ├── src/utils/            Validações, máscaras e regras da agenda
│   ├── tests/                Testes automatizados
│   └── docs/                 Decisões de arquitetura e roteiro de teste manual
└── back/springmed-backend/   API REST (Spring Boot 4, Java 21, MySQL)
    ├── src/main/java/        Controllers, serviços, regras e entidades
    ├── src/main/resources/   application.properties e migrações Flyway (db/migration)
    └── BACKEND.md            Endpoints, códigos de erro e variáveis de ambiente
```

## Funcionalidades

Estado atual, conforme implementado no código e verificado nos testes.

- [x] Protótipo das interfaces no Figma, seguido na implementação
- [x] Projeto configurado e versionado no Git
- [x] Foto de perfil de médico e paciente pela câmera (guardada no aparelho)
- [x] Login com biometria, com fallback para senha
- [x] Localização (GPS) com distância e tempo estimado até a clínica
- [ ] Importação de sinais vitais por Bluetooth — **fora do escopo desta versão**
- [x] Listagem de pacientes, médicos e especialidades consumindo a API
- [ ] Escrita de especialidades e horários (cadastro, edição e exclusão) — **parcial**: a API tem as rotas, mas não há telas
- [x] Cadastro, edição e exclusão de médicos e pacientes (com validação de CPF, CRM, data e telefone)
- [x] Login integrado ao backend via HTTP na rede local (HTTPS fica para a publicação)
- [x] Identificação de dependências de serviços de terceiros (ViaCEP para busca de CEP; ver ADR 003)
- [x] Lembrete local de consulta agendada (notificações do aparelho; push remoto não implementado)
- [x] Processamento em partes para tarefas pesadas, sem travar a tela (a verificação de conflitos da agenda)
- [ ] Sincronização da agenda em segundo plano — **não implementado**: a verificação roda quando o usuário abre a tela
- [ ] Mapa com a localização da clínica dentro do app — **não implementado**: a clínica abre no aplicativo de mapas do aparelho
- [ ] Confirmação ou cancelamento de consulta por SMS — **não implementado**: o app abre o aplicativo de mensagens, e o envio simulado não sai do aparelho
- [x] Agendamento de consultas pelo paciente (especialidade, médico, data e horário livre)
- [x] Listagem das consultas agendadas, com filtros por status e busca
- [x] Cancelamento de consulta (exclusão lógica: o registro continua no histórico)
- [x] Agenda do médico (somente leitura: ele vê, mas não altera)
- [ ] Testes end-to-end — **não implementado**: há testes de regras e de interface (ver [Testes](#testes))
- [ ] Documentação do usuário — **parcial**: roteiro de teste manual e guia técnico do backend existem
- [ ] Build de produção e publicação nas lojas — **não configurado** (ver [Build de produção](#build-de-produção))
- [ ] Versão final pronta para apresentação

## Telas principais

| Tela | Função | Navega para |
|---|---|---|
| Splash | Abertura do app por 3 segundos | Login por digital (ou senha) |
| Login por digital | Entrada com biometria, quando disponível | Principal, ou Login por senha |
| Login por senha | E-mail e senha | Principal |
| Criar login | Cadastro de cliente ou médico (**fictício**: valida, mas não cria conta) | Login |
| Principal | Barra de abas conforme o perfil | Abas (ver abaixo) |
| Meu perfil | Dados do médico ou paciente, bloquear e sair | Atualizar senha |
| Atualizar senha | Troca da senha do usuário logado | Meu perfil |
| Médico(a)s (recepção) | Lista com busca e exclusão | Cadastro e edição de médico |
| Cadastro e edição de médico | Formulário com validação e busca de CEP | — |
| Pacientes | Lista em cards; o médico vê o histórico, a recepção edita | Cadastro e edição de paciente |
| Agendar consultas (paciente) | Clínicas próximas e lista de especialidades | Agendamento |
| Agendamento | Especialidade, médico, data e horário livre | Detalhe da consulta |
| Consultas | Lista com filtros por status e busca | Detalhe da consulta |
| Detalhe da consulta | Dados, como chegar, remarcar, cancelar; SMS (recepção) | — |
| Sincronizar agenda (equipe) | Verifica conflitos de horário | — |

**Abas por perfil**

- **Paciente:** Meu perfil, Agendar consultas, Histórico de consultas.
- **Médico:** Meu perfil, Minha agenda, Pacientes, Histórico de consultas.
- **Recepção:** Meu perfil, Médicos, Pacientes, Consultas.

## Tecnologias

**Aplicativo**
- React Native 0.88 com Expo SDK 58 e React 19
- React Navigation (pilha nativa e abas próprias)
- expo-local-authentication (biometria), expo-image-picker (câmera), expo-location (GPS),
  expo-notifications (lembretes), expo-secure-store (sessão), expo-font (fonte do design)
- AsyncStorage (fotos e dados de apoio no aparelho)

**Backend**
- Java 21 com Spring Boot 4.1.2 (Spring MVC, Spring Data JPA, Bean Validation)
- MySQL 8, com migrações versionadas pelo Flyway (V1 a V13)
- Senhas com PBKDF2-HmacSHA256 (biblioteca padrão do Java)
- Lombok

## Pré-requisitos

| Item | Para quê | Observação |
|---|---|---|
| Node.js LTS | App | Verifique com `node -v` |
| npm | App | Vem com o Node |
| Expo Go | Rodar no celular | Instale no celular, ou use emulador Android/iOS |
| JDK 21 | Backend | Verifique com `java -version` |
| MySQL 8 | Banco do backend | Com um usuário e senha conhecidos |
| MySQL Workbench | Conferir o banco (opcional) | — |
| Git | Clonar o repositório | — |

Computador e celular devem estar **na mesma rede Wi-Fi** para o app conversar com o backend.

---

## Passo a passo: rodar a aplicação

Os passos abaixo partem do zero. Use o **PowerShell** do Windows, na pasta do repositório.

### Parte 1 — Preparar o Windows (uma vez só)

O PowerShell bloqueia scripts por padrão (`npm.ps1`, `npx.ps1`). Libere para o seu usuário:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

Confirme com `S` (ou `Y`). Feche e abra o PowerShell depois.

### Parte 2 — Banco de dados MySQL

1. Abra o MySQL Workbench (ou o terminal do MySQL) e crie o banco:

   ```sql
   CREATE DATABASE springmed_api;
   ```

2. Anote o usuário e a senha do MySQL. Você vai usá-los na Parte 3.

As tabelas são criadas sozinhas, pelo Flyway, na primeira vez que o backend sobe.

### Parte 3 — Backend (API)

1. Entre na pasta do backend:

   ```powershell
   cd back\springmed-backend
   ```

2. Defina as variáveis de ambiente **nesta mesma janela** do PowerShell:

   ```powershell
   $env:DB_SENHA = 'sua-senha-do-mysql'
   $env:SERVIDOR_IP = '0.0.0.0'
   ```

   - `DB_SENHA` é obrigatória. Use aspas simples, para o PowerShell não interpretar caracteres como `$`.
   - `SERVIDOR_IP = '0.0.0.0'` aceita conexões da rede local.
   - Se o usuário do MySQL não for `root`, defina também `$env:DB_USUARIO = 'seu-usuario'`.

3. Compile e teste:

   ```powershell
   .\mvnw clean package
   ```

   Ao final, deve aparecer `BUILD SUCCESS`.

4. Suba o servidor:

   ```powershell
   .\mvnw spring-boot:run
   ```

   Espere a linha que indica o servidor iniciado (na porta 8080). Deixe esta janela aberta.

5. **Confirme que a API responde.** Em outra janela do PowerShell:

   ```powershell
   Invoke-RestMethod -Method Post -Uri http://localhost:8080/api/auth/login `
     -ContentType 'application/json' `
     -Body '{"email":"medico@exemplo.com","senha":"medico123"}'
   ```

   Se aparecer um `token` na resposta, o backend está funcionando.

> A primeira execução cria os dados de demonstração (médicos, pacientes e consultas fictícios). Para desligar,
> defina `$env:SEED_DEMO = 'false'` antes de subir o servidor.

### Parte 4 — Descobrir o IP do computador

No PowerShell:

```powershell
ipconfig
```

Procure em **Adaptador de Rede sem Fio Wi-Fi** o campo **Endereço IPv4** (algo como `10.110.12.54` ou `192.168.0.10`).

### Parte 5 — Apontar o app para o servidor

Abra o arquivo `front\springmed\src\config.js` e troque o IP pelo do seu computador:

```js
export const SERVIDOR_IP = '10.110.12.54';   // <- coloque aqui o IPv4 do seu computador
```

Esse é o **único** lugar onde o IP do servidor é definido. Se o IP mudar (outra rede, outro computador), basta trocar este valor.

### Parte 6 — Liberar a porta no firewall (se o celular não conectar)

Como administrador, no PowerShell:

```powershell
New-NetFirewallRule -DisplayName "SpringMed API 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Allow
```

Teste no navegador do **celular** (com o Wi-Fi da mesma rede):

```
http://SEU_IP:8080/api/clinicas
```

Uma resposta em JSON com erro 401 significa que o servidor é acessível. Se a página não abrir, o problema é de
rede ou de firewall, e não do app.

### Parte 7 — Instalar e subir o aplicativo

Abra **outra** janela do PowerShell:

```powershell
cd front\springmed
npm install
npx expo install expo-location expo-font
npx expo start -c
```

- `npm install` instala as dependências do projeto.
- `npx expo install ...` instala os pacotes na versão compatível com o SDK 58. **Não use `npm install` direto nesses pacotes.**
- `-c` limpa o cache do Metro, o que evita erros de cache após mudanças de configuração.

Quando o terminal mostrar o QR Code:

- **No celular:** abra o aplicativo **Expo Go** e leia o QR Code.
- **No emulador:** pressione `a` (Android) ou `i` (iOS).

### Parte 8 — Usar o aplicativo

1. Aguarde o splash (3 segundos).
2. Na tela de digital, toque em **Entrar com senha** (se o aparelho não tiver digital cadastrada, essa é a única opção).
3. Entre com uma das [credenciais de demonstração](#credenciais-de-demonstração).
4. Use a barra de abas inferior para navegar conforme o perfil.

Para o roteiro completo de testes manuais, veja `front/springmed/docs/TESTE_MANUAL.md`.

---

## Credenciais de demonstração

Dados fictícios, criados pelo backend na primeira execução.

| Perfil | E-mail | Senha |
|---|---|---|
| Recepção | recepcao@exemplo.com | recepcao123 |
| Médico (Dra. Helena Duarte) | medico@exemplo.com | medico123 |
| Paciente (Ana Clara Mendes) | paciente@exemplo.com | paciente123 |

A troca de senha feita no app é persistida no servidor. Se você alterar uma senha de demonstração e quiser
voltar à original, recrie o banco (`DROP DATABASE springmed_api;`, depois `CREATE DATABASE springmed_api;`).

---

## Permissões do aparelho

O app pede cada permissão apenas no momento em que a função é usada.

| Recurso | Quando é pedido | Se for negado |
|---|---|---|
| Câmera | Ao tocar em "Tirar foto" (cadastros e criar login) | O cadastro segue sem foto. Se o sistema permitir, o app oferece abrir os ajustes. |
| Biometria | Ao abrir o login por digital | Volta para a tela de senha. Sem sensor ou digital cadastrada, a opção nem aparece. |
| Localização | Ao tocar em "Ver distância" ou "Abrir rota" | O endereço da clínica continua visível, com orientação para ativar a permissão. |
| Notificações | Ao agendar ou remarcar uma consulta | O app avisa que não haverá lembrete. A sincronização automática nunca pede a permissão. |
| Bluetooth | Não usado | — |
| SMS | Não pede permissão | O app abre o aplicativo de mensagens; o envio é feito pelo usuário. |

---

## Testes

### Backend

```powershell
cd back\springmed-backend
.\mvnw test
```

- `AgendaRegrasTest` (11 testes): regras de agenda, conflitos e datas. Não precisam de banco.
- `SpringmedApplicationTests` está **desabilitado**: ele sobe o contexto completo e exige o MySQL configurado.

### Aplicativo

Na primeira vez, instale as dependências de teste (elas não estão no `package.json`):

```powershell
cd front\springmed
npx expo install jest-expo jest @testing-library/react-native
```

Depois rode:

```powershell
npm test                  # todas as suítes
npm run test:logica       # regras, validações, agenda e recursos
npm run test:interface    # telas
```

Último resultado registrado: **10 suítes e 21 testes passaram**.

**Não há testes end-to-end.** Os testes de interface renderizam as telas com dados mockados e não sobem o servidor.
Para validar o fluxo completo com o backend real, use o roteiro manual em `front/springmed/docs/TESTE_MANUAL.md`.

---

## Problemas comuns

| Mensagem | Causa | Solução |
|---|---|---|
| `scripts ... não pode ser carregado` (npm.ps1, npx.ps1) | Política de execução do PowerShell | Parte 1: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` |
| `release version 25 not supported` | JDK diferente do configurado | Use JDK 21 (o `pom.xml` já está em Java 21) |
| `No plugin found for prefix 'spring-bot'` | Erro de digitação | O comando é `spring-boot:run` |
| `Access denied for user 'root'@'localhost'` | Senha do MySQL diferente de `DB_SENHA` | Confirme com `SELECT user, host FROM mysql.user;` e alinhe a senha. Para uma conta dedicada, defina `DB_USUARIO`. |
| `Lookup method resolution failed` / `NoClassDefFoundError` | Pasta `target/` antiga | `.\mvnw clean package` antes de subir |
| `PluginError: Failed to resolve plugin for module "expo-location"` | Pacote do plugin não instalado | `npx expo install expo-location expo-font` |
| `Cannot find module 'expo-modules-core'` nos testes | `node_modules` incompleta | Apague `node_modules`, rode `npm install` e depois `npx expo install jest-expo jest @testing-library/react-native` |
| "Não foi possível conectar ao servidor" no app | IP errado, rede diferente ou firewall | Confira o IP em `config.js`, a mesma rede Wi-Fi e a regra de firewall (Parte 6) |
| `AsyncStorage is null` nos testes | Mock do AsyncStorage ausente | Já resolvido em `tests/setup.js`; confira se o arquivo existe |
| Fonte não carregada | Arquivo `Jua-Regular.ttf` ausente | O app usa a fonte do sistema. Para ativar a Jua, veja `src/theme/fontes.js` |

## Build de produção

**Não configurado nesta versão.** O projeto não tem `eas.json` nem `projectId`, e a publicação depende de:

1. Conta no Expo (EAS) e configuração do `eas.json`.
2. Backend publicado com **HTTPS** (hoje o app usa HTTP na rede local).
3. Contas de desenvolvedor da Apple (App Store) e do Google (Google Play).
4. Credenciais de assinatura, que **não** devem ser versionadas (o `.gitignore` já ignora `.env`, keystores e arquivos de serviço).

Permissões de câmera e localização já estão declaradas em `app.json`, com as mensagens exibidas ao usuário.

## Limitações conhecidas

- **HTTP em desenvolvimento.** A comunicação é feita sem criptografia na rede local. Não use assim em produção.
- **Tokens sem expiração.** Um token emitido continua válido enquanto estiver no banco (tabela `sessoes`); reiniciar o servidor não o invalida. Não há logout no servidor: sair apaga apenas a sessão do aparelho.
- **Sem limite de tentativas no login.**
- **Foto de perfil** fica só no aparelho; não vai para o servidor.
- **Sem telas** para cadastrar especialidades e horários (a API já tem as rotas).
- **Sem mapa embutido:** a clínica abre no aplicativo de mapas do aparelho.
- **Sem SMS real:** o app só prepara a mensagem no aplicativo de mensagens.
- **Sem sincronização em segundo plano:** a agenda é verificada quando a tela é aberta.
- **Expo Go:** notificações push remotas não funcionam; apenas notificações locais.
- **Senha antiga do MySQL:** a senha que esteve escrita no `application.properties` original continua no histórico do Git. Troque-a e não a reutilize.

## Documentação complementar

| Documento | Conteúdo |
|---|---|
| `back/springmed-backend/BACKEND.md` | Endpoints, códigos de erro, regras de agenda, migrações e variáveis de ambiente |
| `front/springmed/docs/TESTE_MANUAL.md` | Roteiro passo a passo de testes manuais do app |
| `front/springmed/docs/decisoes/` | Decisões de arquitetura (CEP, localização e mapa, SMS) |
| `front/springmed/docs/CHECKLIST_ACEITE.md` | Critérios de aceite e o que foi verificado |

## Equipe e licença

**Squad:** Alice Prado e Silva e João Victor da Silva Neves Soares.

Projeto acadêmico, para fins educacionais. A licença será definida pela squad.
