# CLAUDE.md

Guidance for working in `app_clinica`, the most actively developed project in this repo (see
the root `CLAUDE.md` for repo-wide conventions).

## Architecture notes

`app_clinica` is the most actively developed project and the one most likely to receive
further work. Structure:

- `App.js` — sets up a single `@react-navigation/stack` `NavigationContainer` as the app's only
  navigation structure. `Splash` is the initial route; screens are registered here with
  `Stack.Screen`. Screens not yet implemented are commented out directly in `App.js` rather
  than removed (e.g. `Paciente`, `Consulta` screens exist under `src/screens/` but aren't wired
  up yet).
- `src/screens/<Feature>/<Feature>.js` — one folder per feature/screen (`Splash`, `Menu`,
  `Medico`, `Paciente`, `Consulta`). `Medico/CadastroEdicaoMedicoScreen.js` is the
  create/edit form screen, separate from the `Medico/Medico.js` list screen.
- `src/components/` — shared UI pieces (`BotaoMenu.js`, `BarraAbas.js`, `MedicoForm.js`) reused across screens.
- `src/theme/index.js` — cores, espaçamentos e raios extraídos de `docs/` (identidade visual oficial).
- **Dados são mockados e locais**: não há servidor próprio. Única chamada externa: ViaCEP (`src/services/viacep.js`, via `httpExterno.js`). Todo dado de negócio passa por
  `src/services/mocks/repositories/*` (médicos, pacientes, especialidades, horários, consultas, autenticação,
  endereços). As telas importam só os repositórios, nunca `fetch`. Os dados são fictícios e persistem no
  AsyncStorage (`src/services/mocks/armazenamento.js`). Cenários de falha: `src/services/mocks/falhas.js`.
  Para trocar por uma API real no futuro, troque a implementação do repositório, sem mexer nas telas.
- Assets (icons, logos) live in `assets/` and are referenced by relative path from screens.

Other projects in `ProjetoClinica` (`app_cardexpan`, `app_form_medico`) are smaller,
self-contained demos of a single UI pattern (expandable list cards, form handling/validation)
and are not wired into `app_clinica` — treat them as reference material, not shared code.
