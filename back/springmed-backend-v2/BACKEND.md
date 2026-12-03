# SpringMed — backend

API REST que sustenta o app mobile. Os dados que o app hoje guarda em mocks locais passam a vir daqui
quando a integração for feita. Esta versão está pronta para ser executada, mas a integração com o app ainda não foi feita.

## Pré-requisitos

- JDK 21 (o `pom.xml` usa `java.version` 21). Confira com `java -version`. Se preferir JDK 25, altere `java.version` no `pom.xml`.
- MySQL 8 em execução.
- Não é preciso instalar Maven: use o wrapper `./mvnw` (ou `mvnw.cmd` no Windows).

## Variáveis de ambiente

| Variável | Padrão | Para que serve |
|---|---|---|
| `SERVIDOR_IP` | `0.0.0.0` | **Variável global do IP do servidor.** `0.0.0.0` aceita conexões da rede local. |
| `SERVIDOR_PORTA` | `8080` | Porta HTTP. |
| `DB_HOST` | `localhost` | Host do MySQL. |
| `DB_PORTA` | `3306` | Porta do MySQL. |
| `DB_NOME` | `springmed_api` | Nome do banco. |
| `DB_USUARIO` | `root` | Usuário do banco. |
| `DB_SENHA` | — | **Obrigatória.** Não existe valor padrão: o servidor não sobe sem ela. |
| `SEED_DEMO` | `true` | Carrega dados fictícios de demonstração (só se não houver médicos). Use `false` em qualquer ambiente real. |

Exemplo (Linux/macOS):

```bash
export DB_SENHA='sua-senha'
export SERVIDOR_IP=192.168.0.10
./mvnw spring-boot:run
```

Crie o banco antes da primeira execução: `CREATE DATABASE springmed_api;`. As tabelas são criadas pelo Flyway.

## Testes

```bash
./mvnw test
```

- `AgendaRegrasTest`: regras da agenda (conflitos, horários, data passada). Não precisa de banco.
- `SpringmedApplicationTests`: **desabilitado** porque sobe o contexto completo e exige MySQL. Reative quando o banco estiver disponível.

## Usuários de demonstração (fictícios)

| Perfil | E-mail | Senha |
|---|---|---|
| Recepção | recepcao@exemplo.com | recepcao123 |
| Médico (Dra. Helena Duarte) | medico@exemplo.com | medico123 |
| Paciente (Ana Clara Mendes) | paciente@exemplo.com | paciente123 |

## Autenticação

`POST /api/auth/login` devolve um token. Envie-o nas demais rotas no header `Authorization: Bearer <token>`.
O token é opaco e fica guardado na tabela `sessoes`. As senhas são guardadas com PBKDF2 (ver `util/SenhaHash`). **Ainda não expira** (ver pendências).

## Endpoints

Todas as rotas, exceto `/api/auth/login`, exigem o header `Authorization`.

| Método | Rota | Quem | Descrição |
|---|---|---|---|
| POST | `/api/auth/login` | todos | Entrar com e-mail e senha |
| GET | `/api/auth/perfil` | logado | Dados do usuário do token |
| PUT | `/api/auth/senha` | logado | Trocar a própria senha |
| GET | `/api/medicos` | logado | Médicos ativos |
| GET | `/api/medicos/{id}` | logado | Um médico |
| POST | `/api/medicos` | recepção | Cadastrar médico |
| PUT | `/api/medicos/{id}` | recepção ou o próprio médico | Atualizar |
| DELETE | `/api/medicos/{id}` | recepção | Exclusão lógica (bloqueada se houver consulta agendada) |
| GET | `/api/pacientes` | logado | Recepção: todos. Médico: só os com consulta com ele. Paciente: o próprio. |
| GET | `/api/pacientes/{id}` | logado | Um paciente (conforme a visibilidade acima) |
| POST | `/api/pacientes` | recepção | Cadastrar paciente |
| PUT | `/api/pacientes/{id}` | recepção ou o próprio paciente | Atualizar |
| DELETE | `/api/pacientes/{id}` | recepção | Exclusão lógica (bloqueada se houver consulta agendada) |
| GET | `/api/consultas` | logado | Recepção: todas. Médico: as dele. Paciente: as dele. |
| GET | `/api/consultas/{id}` | logado | Uma consulta (conforme a visibilidade) |
| GET | `/api/consultas/horarios-livres` | logado | Parâmetros: `medicoId`, `data` (AAAA-MM-DD), opcionais `pacienteId`, `ignorarId` |
| POST | `/api/consultas` | recepção ou paciente | Agendar |
| PUT | `/api/consultas/{id}` | recepção ou paciente | Remarcar (só agendada) |
| PATCH | `/api/consultas/{id}/cancelamento` | recepção ou paciente | Cancelar (exclusão lógica, só agendada) |
| GET/POST/PUT/DELETE | `/api/especialidades` | leitura: logado. Escrita: recepção | Especialidades (não é possível excluir uma em uso) |
| GET/POST/PUT/DELETE | `/api/horarios` | leitura: logado. Escrita: recepção | Horários de atendimento do médico |
| GET | `/api/clinicas` | logado | Clínicas com coordenadas |

Formato de dados: datas `AAAA-MM-DD`, horas `HH:mm`, campos em camelCase, como no app.

## Erros

Toda falha responde no mesmo formato: `{"codigo": "...", "mensagem": "..."}`.

| Código | HTTP | Quando |
|---|---|---|
| `CREDENCIAIS_INVALIDAS` | 401 | E-mail ou senha errados |
| `SESSAO_INVALIDA` | 401 | Token ausente ou inexistente |
| `ACESSO_NEGADO` | 403 | Perfil sem permissão para a ação |
| `NAO_ENCONTRADO` | 404 | Registro inexistente ou fora da visibilidade do usuário |
| `DADOS_INCOMPLETOS` / `DADOS_INVALIDOS` | 400 | Campos ausentes ou com formato errado |
| `DATA_INVALIDA` | 400 | Data ou hora em formato inválido |
| `DATA_PASSADA` | 400 | Horário no passado |
| `FORA_DA_AGENDA` | 400 | Horário fora da disponibilidade do médico |
| `CONFLITO_MEDICO` / `CONFLITO_PACIENTE` | 409 | Horário ocupado para o médico ou para o paciente |
| `STATUS_INVALIDO` | 409 | Remarcar ou cancelar consulta que não está agendada |
| `TEM_CONSULTAS` | 409 | Excluir médico ou paciente com consulta agendada |
| `DADO_DUPLICADO` | 409 | E-mail, CPF ou CRM já cadastrado |
| `SENHA_ATUAL_INCORRETA`, `SENHA_CURTA`, `SENHA_IGUAL` | 400 | Troca de senha recusada |

## Regras de agenda

- Consulta dura 30 minutos. Só consultas **agendadas** ocupam horário.
- O horário precisa estar na disponibilidade do médico no dia da semana.
- Médico e paciente são travados (lock pessimista) antes da verificação de conflito. Dois agendamentos
  simultâneos para o mesmo horário não conseguem os dois.
- Remarcar ignora a própria consulta.
- Cancelar não apaga: a consulta fica no histórico com status `cancelada`.

## Banco de dados

As migrações V1 a V6 são o histórico original e não foram alteradas. As novas são:

- V7: tabela `especialidades` (com as 7 do app).
- V8: médicos ganham `cpf`, `data_nascimento`; `crm` passa a aceitar até 20 caracteres (formato `12345/SP`).
- V9: pacientes ganham `data_nascimento`; `cpf` passa a aceitar a máscara; endereço vira opcional.
- V10: tabela `horarios`.
- V11: tabela `clinicas` (com as 3 do app).
- V12: tabela `consultas`.
- V13: tabelas `usuarios` (senha só em hash PBKDF2-HmacSHA256, do próprio JDK) e `sessoes`.

## Diferenças em relação aos mocks do app

- O servidor guarda CPF e CEP com máscara, como o app.
- Exclusão de médico e paciente é lógica no servidor (o registro permanece com `ativo = false`). No mock do app, o registro é removido.
- Foto de perfil não é guardada no servidor: a foto no app é um caminho local do aparelho.
- A especialidade é validada contra a tabela `especialidades`, não contra uma enum fixa.
- As rotas agora estão sob `/api/...`.

## Pendências e riscos

1. **Senha do banco exposta.** O `application.properties` original tinha a senha do MySQL escrita no código, e ela
   continua no histórico do Git. Troque a senha do banco e remova o histórico, se o repositório for público.
2. **Tokens sem expiração.** Qualquer token emitido vale para sempre. Antes de produção, adicione validade e logout.
3. **Sem limite de tentativas no login.** Não há proteção contra força bruta.
4. **Sem CORS configurado.** Não é necessário para o app nativo; seria para uma versão web.
5. **`ddl-auto` não definido.** O esquema é controlado só pelo Flyway. Use `validate` quando quiser conferir o mapeamento na inicialização.
6. **Não compilado com Maven nesta preparação.** Ver a seção de verificação abaixo.

## Verificação realizada nesta preparação

- Todos os 47 arquivos Java foram analisados com o `javac` do JDK 21: **nenhum erro de sintaxe**. Os erros que restaram são
  símbolos do Spring, Lombok e Jakarta, que não estavam disponíveis no ambiente.
- As 24 regras de agenda, CPF, CEP e CRM foram executadas em Java com o código real de `AgendaRegras` e `Formatos`
  (as entidades usaram equivalentes escritos à mão, no lugar do Lombok). Todas passaram.
- **Não foi executado:** `./mvnw test`, a subida do servidor, as migrações Flyway e as rotas HTTP. Rode essas etapas antes de usar.

## Solução de problemas

**`release version 25 not supported`.** Seu JDK é mais antigo que o configurado. Confirme com `java -version` e
mantenha `java.version` igual à versão instalada (ou instale o JDK 25).

**`Lookup method resolution failed` / `NoClassDefFoundError` ao subir o servidor.** Costuma ser um `target/` antigo,
compilado antes de uma mudança de dependência. Limpe e recompile:

```bash
./mvnw clean package
./mvnw spring-boot:run
```

Nesta versão a dependência externa de criptografia foi removida (a senha usa o PBKDF2 do próprio JDK),
então esse erro não deve voltar por causa dela.

## Próxima etapa: integração com o app

O app ainda usa mocks locais. A constante `URL_API` em `src/config.js` do app já aponta para `http://SERVIDOR_IP:8080/api`.
A integração troca a implementação dos repositórios (`src/services/mocks/repositories`) por chamadas a essa API, sem mexer nas telas.
