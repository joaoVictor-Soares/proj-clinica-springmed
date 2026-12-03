# Matriz de Contribuições

**Squad:** Alice Prado e Silva / João Victor da Silva Neves Soares
**Repositório:** proj-clinica-springmed
**Base da análise:** histórico de commits até o commit `94ab26a` (3 de dezembro de 2026)

Cada linha é um integrante. As evidências são commits (hash), pull requests (PR) e merges, conforme o histórico do repositório.

## Quadro geral

| Integrante | Commits (autoria) | PRs mesclados | Pull requests revisados |
|---|---|---|---|
| João Victor da Silva Neves Soares | 42 | 15 (todos, como autor do merge) | Não há registro de revisão por outro integrante |
| Alice Prado e Silva | 15 | 0 | Não há registro de PR próprio mesclado por ela |
| Claude (assistência de IA) | 1 (`b833ef1`, com trailer `Co-Authored-By`) | — | — |

## Matriz

| Integrante | Aulas / recursos sob sua responsabilidade | Telas, services e arquivos principais | Evidências (commits, PRs, revisões) | O que demonstra |
|---|---|---|---|---|
| **João Victor da Silva Neves Soares** | Aulas 01–02 (estrutura do repositório, README, branches por módulo, PRs). Aula 03 (CRUD de médicos e pacientes pela API, backend). Aula 04 (login e integração com a API de usuários). Aula 05 (ViaCEP em pacientes). Aula 06 (foto de cadastro). Aulas 08–09 (lembrete local). Integração com o banco de dados. | Backend `back/springmed-backend`: módulo de médicos (`b833ef1`, `ea1b8d6`), módulo de pacientes com exclusão lógica (`b833ef1`), migrações V4–V6 (`b833ef1`), integração com o banco (`94ab26a`). Mobile: lógica e telas de login (`315ba82`, `a5a5526`), ViaCEP em pacientes (`243e959`), foto de cadastro de médico e paciente (`c3a9871`), listagem de pacientes via API (`4781004`), estrutura de edição de paciente (`3e65ae6`), notificações e agendamento (`4ff7a90`), estilização final (`1044392`), remoção de arquivos mortos (`c06a933`). Organização: `553d38b`, `6b1d18b` (estrutura Maven), `7b570c9`, `2e65838`, `a9d2b19`. | **Autor de 42 commits** e de todos os 15 merges de PR (`#1` a `#15`). PRs: #1 e #3 e #4 (listagem de médico), #2 (CRUD de paciente), #5 e #6 (login e API), #7 (ViaCEP), #8 (biometria, PR de Alice), #9 (consultas, PR de Alice), #10 e #11 (backend), #12 (pacientes e correções), #13 (estilização), #14 e #15 (layout de perfis, PRs de Alice). Commit `b833ef1` (módulo de pacientes e correções do backend) foi gerado com assistência do Claude, com co-autoria registrada. | API REST com CRUD, validação e exclusão lógica. Login integrado a uma API. Integração com ViaCEP. Foto de cadastro. Notificação local. Organização do repositório, com branches por funcionalidade e merges registrados por PR. |
| **Alice Prado e Silva** | Aula 06 (login biométrico). Aula 03 (exclusão de médico e ajustes da listagem). Aulas 01–02 (documentação de decisões arquitetural). Aula 14 (arquivo de teste). Prototipação das telas no Figma e layouts de Meu Perfil e Mudar Senha. Correções de layout. | Biometria (`f198fd9`). Listagem de consultas (`2f52b13`). Exclusão e ajuste de médico (`3cf4990`, `7280646`). Página de pacientes (`dab8df1`). Layout de Meu Perfil e Mudar Senha do médico (`5ab15ab`). Telas de cadastro de médico e cliente no Figma (`bf7cc61`). Documentos de decisão arquitetural 01 e 02 (`f83ea98`, `f946d98`). Arquivo de teste (`7cbb2b8`). Correção de cabeçalho duplicado e da barra inferior (`fc55198`) e ajuste dos erros (`8745bc0`). | **Autora de 15 commits**. PRs: #1 (`7cbb2b8`), #3 e #4 (`7280646`, `3cf4990`), #8 (`f198fd9`), #9 (`2f52b13`), #14 (`fc55198`), #15 (`8745bc0`). Todos os PRs dela foram mesclados por João Victor. | Login biométrico. Listagem de consultas. Prototipação e documentação de decisões. Correção de problemas visuais encontrados em revisão. |

## Cobertura por aula

Status segundo o histórico de commits. "Sem evidência" significa que não há commit correspondente no histórico analisado.

| Aula | Evidência esperada na apresentação | Responsável | Status no histórico |
|---|---|---|---|
| 01–02 | Repositório com README, branch principal protegida, branches por módulo, commits descritivos e PRs revisados | João Victor (README, branches, merges) e Alice (PRs e documentação) | Parcial. Branches e PRs existem. **Proteção da `main` não é verificável pelo histórico.** |
| 03 | CRUD de médicos e pacientes pela API, com estados de carregamento e erro | João Victor (backend e listagem), Alice (exclusão de médico) | Feito |
| 04 | Login com token no cofre do aparelho, cliente HTTP único, 401 tratado | João Victor (`315ba82`, `a5a5526`) | Feito, com HTTP na rede local |
| 05 | Serviço HTTP externo separado e integração real, com registro de decisão | João Victor (`243e959`, ViaCEP). Alice (documentos de decisão `f83ea98`, `f946d98`) | Feito |
| 06 | Foto de perfil, login biométrico, distância até a clínica, permissão negada tratada | Alice (biometria `f198fd9`). João Victor (foto `c3a9871`) | Parcial. **Distância até a clínica não tem commit no histórico.** |
| 07 | Sinais vitais via Bluetooth | — | **Sem evidência** (fora do escopo, por decisão da squad) |
| 08–09 | Lembrete local que acompanha a consulta e push registrado na API | João Victor (`4ff7a90`) | Parcial. **Lembrete local tem commit. Push não tem.** |
| 10–11 | Verificação de conflitos sem travar a interface, medições no README e sincronização com histórico | — | **Sem evidência no histórico.** |
| 12–13 | Mapa da clínica, SMS pelos dois caminhos e matriz preenchida | — | **Sem evidência no histórico.** Esta matriz é a entrega da aula 13. |
| 14 | `npm test` verde e relatório de bugs | Alice (`7cbb2b8`, arquivo de teste) | Parcial. **Não há commit de suíte de testes com relatório de bugs.** |

## Pontos de atenção

1. **Autoria registrada.** A commit `b833ef1` (módulo de pacientes e correções do backend) tem autor "Claude". A co-autoria aparece no trailer. Informe essa assistência na apresentação.
2. **Revisão de PRs.** Todos os 15 PRs foram mesclados por João Victor. Alice não aparece como mescladora de nenhum PR. Se houve revisão de PRs de João Victor por Alice, ela não está registrada no histórico (no GitHub, uma aprovação de revisão fica registrada no PR, e não nos commits).
3. **Trabalho posterior ao histórico.** O histórico termina em `94ab26a`. O trabalho de integração do aplicativo com o backend, a camada de API, os testes de regras e de interface, as correções de layout e a documentação feitos depois dessa data não aparecem neste histórico. Antes da apresentação, faça commits desse trabalho com a autoria de quem o realizou, e atualize esta matriz.
4. **Lacunas.** As aulas 07, 10, 11, 12 e 13 não têm evidência no histórico. Para cada uma, ou se registra o trabalho feito com commit e arquivo, ou se declara que ele não foi implementado.
