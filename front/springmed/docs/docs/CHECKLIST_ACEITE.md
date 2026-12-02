# Checklist de aceite — SpringMed Mobile

Legenda:
- **Verificado**: coberto por teste executado ou por verificação estática (grep, sintaxe, imports).
- **Escrito, não executado**: há teste, mas ele não foi rodado no ambiente de preparação.
- **Parcial**: parte coberta, parte pendente.
- **Fora de escopo**: decisão registrada no README.

## Critérios de aceite (guia, seção 10)

| Critério | Situação | Evidência |
|---|---|---|
| O app inicia conforme as instruções do README | Parcial | Sintaxe e imports verificados em 55+ arquivos. Execução em aparelho **não verificada** (sem Expo Go neste ambiente). |
| Fluxos principais navegáveis sem backend | Parcial | Repositórios e regras verificados. Navegação entre telas **não executada**. |
| Login, sessão e logout com autenticação mockada | Verificado (lógica) / Escrito (interface) | `tests/logica/entrega1` (login válido, inválido, token), `tests/interface/login.test.js` (não executado). |
| Perfis com acesso às respectivas experiências | Parcial | Regras de visibilidade verificadas (consultas e pacientes por perfil). Menu por perfil **não executado**. |
| CRUDs mockados atualizam dados compartilhados entre telas | Verificado | `teste.js`: criar, editar e excluir refletidos na listagem; concorrência preservada. |
| Agendamento, visualização e cancelamento ponta a ponta | Parcial | Regras de agendamento, remarcação, cancelamento e lembrete verificadas. Fluxo de telas **não executado**. |
| Estados de carregamento, vazio, erro e sucesso | Escrito (interface) | `tests/interface/estados-lista.test.js` (não executado). Falha de camada de dados verificada na lógica. |
| Câmera, biometria, GPS, Bluetooth, notificações e SMS com indisponibilidade e cancelamento | Verificado, exceto Bluetooth | `teste4.js` e `teste5.js`: cada recurso com negação, cancelamento e falha. **Bluetooth: fora de escopo** (decisão do README). |
| Nenhuma tela depende de HTTP ou servidor | Verificado | Busca por `fetch`, `services/api` e `json-server` sem resultado, exceto `httpExterno.js` (ViaCEP, ADR 003). |
| Recursos nativos encapsulados em services | Verificado | Busca por imports de bibliotecas nativas em `src/screens` e `src/components` sem resultado. |
| Identidade visual segue `docs/` | Parcial | Tema e componentes principais seguem as telas de referência. Nem todas as telas foram revisadas. |
| Testes automatizados relevantes passam | Parcial | Lógica: 195 cenários passaram num executor mínimo que reproduz `describe`, `test`, `expect` e `jest.mock`. Interface e `npm test` **não executados**. |
| README explica execução, mocks, build e limitações | Verificado | `README.md` (execução, testes, build, recursos, limitações). |
| Nenhuma credencial, chave ou dado real versionado | Verificado | `.gitignore` cobre `.env`, keystores e arquivos de serviço. Varredura de e-mails e telefones sem resultado fora do padrão fictício. |

## Cenários de falha dos recursos (guia, seção 8.2)

| Cenário | Situação | Evidência |
|---|---|---|
| GPS com permissão negada: endereço visível e orientação | Verificado (lógica) / Escrito (interface) | `teste4.js` (status), `recursos-indisponiveis.test.js` (texto na tela). |
| Câmera cancelada: formulário funcional e cadastro sem foto | Verificado (lógica) / Escrito (interface) | `teste4.js`, `foto-perfil.test.js`. |
| Biometria sem sensor: opção não oferecida, login por senha disponível | Verificado (lógica) / Escrito (interface) | `teste4.js`, `recursos-indisponiveis.test.js`. |
| Bluetooth sem dispositivos e instável | Fora de escopo | Decisão do README. |
| Notificação sem permissão: informa que o lembrete não será criado | Verificado | `teste5.js` (motivo `sem_permissao`, pedido só no agendamento). |
| Falha simulada na camada de dados: erro e nova tentativa | Verificado (lógica) / Escrito (interface) | `teste.js` (falhas controladas), `estados-lista.test.js`. |

## Fluxos críticos (guia, seção 8.3)

| Fluxo | Situação |
|---|---|
| Login inválido e válido | Escrito (interface) |
| Agendamento incompleto e completo | Verificado (lógica): `teste3.js` |
| Cancelamento com confirmação e cancelamento do lembrete | Lógica verificada (`teste3.js`, `teste5.js`). A confirmação na tela **não tem teste**. |
| Jornada completa: login → médico e horário → confirmação → resumo | Parcial: a parte de regras está verificada. Não há teste de interface ponta a ponta. |
| Limpeza das seleções ao reiniciar o fluxo | Garantida pela tela, que começa com estado vazio a cada entrada. **Sem teste automatizado.** |

## Pendências para fechar a entrega

1. Instalar as dependências de teste e rodar `npm test` na máquina de desenvolvimento.
2. Instalar `expo-location` com `npx expo install expo-location`.
3. Executar o app no Expo Go e percorrer os fluxos principais, incluindo permissões negadas.
4. Cadastrar a digital no aparelho e validar biometria, câmera, localização e lembretes.
5. Revisar as telas restantes contra `docs/` (cores e espaçamentos).
6. Decidir se o cadastro de especialidades e horários terá telas.
