# Roteiro de teste manual — login e dados fictícios

Use este roteiro para validar o app no Expo Go (ou emulador) antes de considerar a entrega aceita.
Cada passo traz o resultado esperado. Se algo diferir, anote o número do passo e o que apareceu.

## Atualização desta versão (entrega 6)

O menu inicial foi substituído pela barra de abas. Onde os passos abaixo dizem "menu", use a barra de abas:
- **Bloquear** e **Trocar de conta / Sair** ficam na aba **Meu perfil**.
- **Médico(a)s** e **Pacientes** ficam nas abas da recepção e do médico (Pacientes).
- **Sincronizar agenda** fica no topo das abas da equipe.
- **Consultas** do paciente é a aba **Histórico de consultas**.

Também mudaram: a tela de login tem os links **Crie sua conta aqui** (cadastro fictício) e **Acesse por digital**.
A lista de pacientes do médico e da recepção agora é de cards que expandem. Este roteiro ainda não foi revisado
por completo para a nova navegação; a revisão será feita após o seu retorno sobre a entrega.

## Antes de começar

1. Instale as dependências e inicie o app:
   ```bash
   npm install
   npx expo install expo-location expo-font
   npx expo start
   ```
   A fonte Jua é opcional: sem ela, o app usa a fonte do sistema (ver README, seção de fonte).
2. Leia o QR code com o Expo Go, ou pressione `a` (Android) / `i` (iOS).
3. Para começar do zero, apague os dados do app no aparelho (ou desinstale e reinstale). Assim os dados
   voltam aos valores iniciais de demonstração.

## Credenciais de demonstração (fictícias)

| Perfil | E-mail | Senha |
|---|---|---|
| Recepção | recepcao@exemplo.com | recepcao123 |
| Médico | medico@exemplo.com | medico123 |
| Paciente | paciente@exemplo.com | paciente123 |

---

## Parte 1 — Login

### 1.1 Campos vazios
1. Abra o app. Se aparecer a tela de digital, toque em **Entrar com senha**.
2. Sem preencher nada, toque em **Entrar**.
- **Esperado:** mensagem "Preencha e-mail e senha." em vermelho. Nenhuma navegação.

### 1.2 Senha errada
1. Digite `recepcao@exemplo.com` e a senha `errada`.
2. Toque em **Entrar**.
- **Esperado:** "E-mail ou senha inválidos". Você continua na tela de login.

### 1.3 E-mail com espaços e maiúsculas
1. Digite ` RECEPCAO@exemplo.com ` (com espaços) e `recepcao123`.
2. Toque em **Entrar**.
- **Esperado:** entra normalmente. O e-mail é normalizado.

### 1.4 Login válido — recepção
1. Entre com `recepcao@exemplo.com` / `recepcao123`.
- **Esperado:** cai no menu com a saudação "Olá, Recepção Demonstração". O menu mostra os botões
  **Médico(a)s**, **Pacientes**, **Consultas**, **Sincronizar agenda (conflitos)**, **Bloquear** e **Trocar de conta / Sair**.
  A barra inferior mostra **Meu perfil**, **Pacientes** e **Consultas**.

### 1.5 Login válido — médico e paciente
1. Saia (**Trocar de conta / Sair**) e entre com `medico@exemplo.com` / `medico123`.
   - **Esperado:** saudação "Olá, Dra. Helena Duarte". Barra: **Meu perfil**, **Minha agenda**,
     **Pacientes** e **Histórico de consultas**.
2. Saia e entre com `paciente@exemplo.com` / `paciente123`.
   - **Esperado:** saudação "Olá, Ana Clara Mendes". Menu com **Minhas Consultas** (sem Médico(a)s,
     Pacientes ou Sincronizar agenda). Barra: **Meu perfil**, **Agendar consultas**, **Histórico de consultas**.

### 1.6 Sessão persiste após fechar o app
1. Com um usuário logado, feche o app por completo (remova-o da lista de apps recentes).
2. Reabra o app.
- **Esperado:** aparece a tela de digital com a saudação "Olá, <nome>". Como o aparelho de teste pode não ter
  digital cadastrada, o botão **Entrar com senha** deve estar disponível. Use-o para voltar ao menu.

### 1.7 Sair (logout)
1. No menu, toque em **Trocar de conta / Sair**.
- **Esperado:** volta para a tela de login, sem saudação. Ao fechar e reabrir o app, a tela de digital
  não mostra a saudação, porque não há mais sessão guardada.

### 1.8 Bloquear
1. Entre com qualquer usuário. No menu, toque em **Bloquear (voltar à biometria)**.
- **Esperado:** volta para a tela inicial (de digital). A sessão continua guardada.

### 1.9 Biometria (somente em aparelho com digital cadastrada)
1. Cadastre uma digital ou rosto nos ajustes do aparelho.
2. Faça login com senha e use **Bloquear**. Na tela inicial, toque em **Entrar com biometria**.
- **Esperado:** o prompt do sistema aparece. Após confirmar, entra no menu.
3. Cancele o prompt.
- **Esperado:** continua na tela inicial, sem mensagem de erro.
4. Sem digital cadastrada, o botão **Entrar com biometria** não aparece. Só **Entrar com senha** fica disponível.

---

## Parte 2 — Dados fictícios e perfis

Os dados ficam salvos no aparelho. Os passos abaixo começam com os dados de demonstração.

### 2.1 Visibilidade por perfil — consultas
| Perfil | O que deve aparecer |
|---|---|
| Recepção | Todas as consultas (4 no início, de datas e status variados) |
| Médico (Dra. Helena Duarte) | Só as consultas dela (uma com Ana Clara Mendes, em 3 dias, às 09:00) |
| Paciente (Ana Clara Mendes) | Só as dela (duas: uma em 3 dias, às 09:00, e uma em 10 dias, às 08:30) |

1. Entre com cada perfil e abra **Consultas** (ou **Minha agenda** / **Minhas Consultas**).
2. Confira se a lista corresponde à tabela.

### 2.2 Visibilidade por perfil — pacientes
1. Entre como **médico**. Abra **Pacientes** (aba ou menu).
   - **Esperado:** só **Ana Clara Mendes**. Não há botões de editar, excluir ou cadastrar.
2. Entre como **recepção**. Abra **Pacientes**.
   - **Esperado:** Ana Clara Mendes, Bruno Teixeira e Carla Rocha. Há o botão **Cadastrar novo paciente**, e
     ao expandir um paciente aparecem **Editar** e **Excluir**.

### 2.3 Busca e filtros
1. Em **Consultas** (recepção), digite `dermatologia` na busca.
   - **Esperado:** só consultas com a Dra. Lívia Andrade.
2. Toque no filtro **Canceladas**.
   - **Esperado:** lista vazia com a mensagem "Nenhuma consulta encontrada com esse filtro."
3. Digite `zzz` na busca com o filtro **Todas**.
   - **Esperado:** "Nenhuma consulta encontrada com esse filtro." (ou a mensagem de busca sem resultado).

---

## Parte 3 — Cadastro de médicos (recepção ou médico)

### 3.1 Criar médico com dados válidos
1. Entre como recepção. Abra **Médico(a)s** e toque em **Cadastrar novo médico**.
2. Preencha:
   - Nome: `Teste Silva`
   - Especialidade: escolha `Oftalmologia`
   - CRM: `54321/SP`
   - CPF: `529.982.247-25`
   - Data de nascimento: `10/10/1980`
   - E-mail: `teste@exemplo.com`
   - Telefone: `11 98888-7777`
   - CEP: `01001-000` (precisa de internet; o endereço é preenchido sozinho)
   - Número: `10`, Cidade e UF preenchidas se o CEP não preencher
3. Toque em **Concluir cadastro**.
- **Esperado:** alerta "Cadastro concluído". Volta à lista, e **Teste Silva** aparece na letra T.

### 3.2 Validação de formato
1. Abra **Cadastrar novo médico** e preencha os campos com erros:
   - CPF: `111.111.111-11` → "CPF inválido"
   - CRM: `123` → "CRM inválido (ex.: 12345/SP)"
   - Data de nascimento futura, como `01/01/2999` → "Data inválida (use DD/MM/AAAA, não futura)"
   - Telefone: `123` → "Telefone inválido (DDD + número)"
   - E-mail: `abc` → "E-mail inválido"
2. Toque em **Concluir cadastro**.
- **Esperado:** alerta "Revise o formulário" e os campos com erro em vermelho. Nada é salvo.

### 3.3 Campos obrigatórios
1. Abra o formulário e toque em **Concluir cadastro** sem preencher nada.
- **Esperado:** cada campo obrigatório mostra "Campo obrigatório".

### 3.4 Editar médico
1. Abra **Médico(a)s**, expanda **Helena Duarte** e toque em **Editar**.
- **Esperado:** o formulário abre com os dados preenchidos, e a data aparece em `DD/MM/AAAA`.
2. Troque o telefone e toque em **Salvar alterações**.
- **Esperado:** alerta "Dados do médico atualizados." e o novo telefone aparece ao expandir o card.

### 3.5 Excluir médico com consulta agendada (regra)
1. Expanda **Helena Duarte** e toque em **Excluir**. Confirme.
- **Esperado:** alerta "Não foi possível excluir" com a mensagem "Este médico tem 1 consulta(s) agendada(s). Cancele-as antes de excluir."
  Ela continua na lista.

### 3.6 Excluir médico sem consulta
1. Expanda **Beatriz Nogueira** (não tem consultas) e toque em **Excluir**. Confirme.
- **Esperado:** alerta "Médico excluído." Ela sai da lista.

### 3.7 Busca de médicos
1. Digite `pediatria` na busca.
- **Esperado:** só Marcos Ribeiro.
2. Digite `Helena` na busca.
- **Esperado:** só Helena Duarte.

---

## Parte 4 — Cadastro de pacientes (recepção)

### 4.1 Criar paciente
1. Entre como recepção. Abra **Pacientes** → **Cadastrar novo paciente**.
2. Preencha nome, CPF `529.982.247-25`, data `01/01/1990`, e-mail e telefone válidos.
3. Toque em **Concluir cadastro**.
- **Esperado:** volta à lista com o paciente novo.

### 4.2 Excluir paciente com consulta agendada (regra)
1. Expanda **Ana Clara Mendes** e toque em **Excluir**. Confirme.
- **Esperado:** "Não foi possível excluir" com a mensagem sobre consultas agendadas. Ela continua na lista.

### 4.3 Excluir paciente sem consulta agendada
1. Expanda **Carla Rocha** (só tem consulta realizada) e toque em **Excluir**. Confirme.
- **Esperado:** "Paciente excluído." Ela sai da lista.

---

## Parte 5 — Agendamento e cancelamento (paciente)

### 5.1 Agendar consulta
1. Entre como **paciente** (Ana Clara). Toque em **Agendar consultas** ou **Agendar consulta**.
2. Escolha a especialidade `Pediatria`. O médico muda para Dr. Marcos Ribeiro.
3. Digite a data da próxima **terça-feira** (DD/MM/AAAA). O Dr. Marcos atende só às terças, das 09:00 às 13:00.
4. Toque em um dos horários que aparecem.
5. Toque em **Revisar agendamento** e confirme no alerta.
- **Esperado:** alerta "Consulta agendada". A consulta aparece em **Histórico de consultas** / **Minhas Consultas**.

### 5.2 Horário fora da agenda ou no passado
1. Digite uma data passada, como `01/01/2020`.
- **Esperado:** mensagem "Escolha uma data a partir de hoje." e nenhum horário é oferecido.
2. Escolha um sábado ou uma segunda (Dr. Marcos não atende nesses dias).
- **Esperado:** "Nenhum horário livre nesse dia. Escolha outra data."

### 5.3 Conflito de horário
1. Agende duas consultas com o mesmo médico no mesmo horário, com pacientes diferentes (use a recepção).
- **Esperado:** na segunda tentativa, o horário some da lista. Se ele tiver sido escolhido antes de outra
  pessoa confirmar, o alerta "Horário indisponível" aparece e a lista é atualizada.

### 5.4 Detalhes, remarcação e cancelamento
1. Toque em uma consulta **agendada** da lista.
- **Esperado:** tela de detalhes com status "Agendada", médico, paciente, motivo e a seção **Como chegar**.
2. Toque em **Remarcar**, escolha outro horário e confirme.
- **Esperado:** alerta "Consulta remarcada". Os detalhes mostram a nova data e hora.
3. Toque em **Cancelar consulta** e depois em **Não**.
- **Esperado:** nada muda.
4. Toque em **Cancelar consulta** e depois em **Sim, cancelar**.
- **Esperado:** alerta "Consulta cancelada". Na lista, a consulta aparece com status **Cancelada** e continua no histórico.

### 5.5 Médico não altera consulta
1. Entre como médico e abra uma consulta agendada.
- **Esperado:** os detalhes aparecem, sem os botões **Remarcar** e **Cancelar consulta**. A mensagem diz para procurar a recepção.

---

## Parte 6 — Recursos do aparelho (pode exigir permissão)

### 6.1 Foto de perfil
1. No formulário de médico ou paciente, toque em **Tirar foto** e permita a câmera.
- **Esperado:** a foto aparece no círculo. Ao salvar, ela fica no cadastro.
2. Toque em **Tirar foto** e depois em cancelar a câmera.
- **Esperado:** nada muda e o formulário continua funcionando.
3. Negue a permissão da câmera (ajustes do aparelho) e toque em **Tirar foto**.
- **Esperado:** alerta "Permissão da câmera", com a opção de abrir os ajustes quando o sistema permitir.

### 6.2 Distância até a clínica
1. Abra o agendamento ou o detalhe de uma consulta. Veja o cartão da clínica.
2. Toque em **Ver distância até a clínica** e permita a localização.
- **Esperado:** "Você está a X km (≈ Y min, estimativa em linha reta)".
3. Negue a localização e toque de novo.
- **Esperado:** "Permissão de localização negada..." e o endereço continua visível.

### 6.3 Rota e mapa
1. Toque em **Abrir rota no aplicativo de mapas**.
- **Esperado:** abre o app de mapas com a rota até a clínica. Sem app de mapas, aparece um alerta com o endereço.

### 6.4 SMS (recepção)
1. Entre como recepção, abra o detalhe de uma consulta **agendada**.
2. Na seção **Lembrete por SMS**, confira o contador "N caracteres · 1 segmento".
3. Toque em **Enviar (simulado)** e confirme.
- **Esperado:** o resultado aparece como "Status: simulado." Nenhuma mensagem é enviada.
4. Toque em **Abrir no app de mensagens**.
- **Esperado:** o app de SMS abre com o número e o texto. O envio final é feito lá, pelo usuário.

### 6.5 Lembrete de consulta
1. Para ver o lembrete sem esperar, em `src/config.js` troque `ANTECEDENCIA_LEMBRETE_MIN` para `1`, gere
   novamente o app e agende uma consulta alguns minutos à frente, num horário da agenda do médico.
2. Permita as notificações quando o app pedir.
- **Esperado:** o aviso "Você será lembrado(a) às HH:MM." aparece após agendar. Na hora marcada, chega a
   notificação "Você tem uma consulta às HH:MM.".
3. Toque na notificação.
- **Esperado:** o app abre direto na tela de **detalhes** daquela consulta.
4. Negue as notificações e agende outra consulta.
- **Esperado:** o aviso informa que a permissão está desativada e que não haverá lembrete.

### 6.6 Sincronização da agenda (recepção ou médico)
1. Abra **Sincronizar agenda (conflitos)**. Toque em **Verificar agenda**.
- **Esperado:** estado "Processando" com barra de progresso, depois "Concluído". Com os dados de
  demonstração, aparece "nenhum conflito encontrado".
2. Durante o processamento, toque em **Cancelar verificação**.
- **Esperado:** estado "Cancelado". A tela continua respondendo durante o cálculo.

---

## Parte 7 — Persistência e reinício

1. Crie um médico (Parte 3.1) e agende uma consulta (Parte 5.1).
2. Feche o app por completo e reabra.
- **Esperado:** o médico e a consulta continuam lá.
3. Para voltar aos dados de demonstração, apague os dados do app no aparelho.
- **Esperado:** o médico criado some e as consultas voltam às iniciais.

---

## Parte 8 — Falhas simuladas (somente para desenvolvedores)

A camada de dados tem cenários de falha em `src/services/mocks/falhas.js`. Eles não têm botão na interface.
Para testar o tratamento de erro, um desenvolvedor pode chamar `definirCenario` temporariamente (por exemplo,
dentro de `useEffect` numa tela) com um dos valores:

- `falhaLeitura`: as listas falham ao carregar. Esperado: "Não foi possível carregar os dados. Tente novamente."
  com o botão **Tentar novamente**. Ao tocar nele, com o cenário desativado, a lista volta.
- `falhaEscrita`: salvar falha. Esperado: "Não foi possível salvar o paciente. Nada foi alterado." (ou equivalente).
- `conexaoInterrompida`: login e leitura falham. Esperado: "Não foi possível entrar agora. Tente novamente."

Lembre-se de remover a chamada depois do teste.

---

## Registro dos resultados

| Parte | Passos | OK | Observação |
|---|---|---|---|
| 1 Login | 1.1 a 1.9 | | |
| 2 Perfis e dados | 2.1 a 2.3 | | |
| 3 Médicos | 3.1 a 3.7 | | |
| 4 Pacientes | 4.1 a 4.3 | | |
| 5 Agendamento | 5.1 a 5.5 | | |
| 6 Aparelho | 6.1 a 6.6 | | |
| 7 Persistência | 7.1 a 7.3 | | |
| 8 Falhas simuladas | — | | |

## Observações importantes

- Os nomes e horários citados são os da demonstração. Se você apagar dados ou criar novos, adapte os passos.
- O médico tem acesso à lista de médicos e pode editá-los. Esse é o comportamento atual do código.
- Os passos com CEP precisam de internet.
- Biometria, câmera, localização, notificações e SMS dependem do aparelho. Se o recurso não existir, o app deve
  informar isso, sem travar.
