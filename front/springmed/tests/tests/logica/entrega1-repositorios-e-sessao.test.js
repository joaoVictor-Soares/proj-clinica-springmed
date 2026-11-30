jest.mock('@react-native-async-storage/async-storage', () => require('../stubs/async-storage.js'));
jest.mock('expo-notifications', () => require('../stubs/expo-notifications.js'));
jest.mock('react-native', () => require('../stubs/react-native.js'));
jest.mock('expo-local-authentication', () => require('../stubs/expo-local-authentication.js'));
jest.mock('expo-image-picker', () => require('../stubs/expo-image-picker.js'));
jest.mock('expo-location', () => require('../stubs/expo-location.js'));
import { autenticacaoRepository } from '../../src/services/mocks/repositories/autenticacao.js';
import { medicosRepository, pacientesRepository, especialidadesRepository, horariosRepository } from '../../src/services/mocks/repositories/cadastros.js';
import { consultasRepository } from '../../src/services/mocks/repositories/consultas.js';
import { consultarCep } from '../../src/services/viacep.js';
import { ServicoExternoIndisponivel } from '../../src/services/httpExterno.js';
import { definirCenario, CENARIOS } from '../../src/services/mocks/falhas.js';

describe('Entrega 1 — repositórios, sessão, ViaCEP e falhas controladas', () => {
  test('cenários do comportamento esperado', async () => {
    const falhas = [];

    // Médico 2 atende às terças (agenda seed). Datas de teste precisam cair num dia em que ele atende.
    const proximaTerca = (a = 0) => { const d = new Date(2030, 0, 1); while (d.getDay() !== 2) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + a); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
    const TERCA = proximaTerca(0), TERCA2 = proximaTerca(7);
    const ok = (nome, cond, extra = '') => { if (!cond) falhas.push(nome + (extra ? ' — ' + extra : '')); };
    const erroDe = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };

    // --- Autenticação ---
    let r = await autenticacaoRepository.entrar('recepcao@exemplo.com', 'recepcao123');
    ok('login válido devolve token e perfil', !!r.token && r.usuario.perfil === 'recepcao');
    ok('usuário público não expõe senha', r.usuario.senha === undefined);
    let e = await erroDe(() => autenticacaoRepository.entrar('recepcao@exemplo.com', 'errada'));
    ok('senha errada gera CREDENCIAIS_INVALIDAS', e?.codigo === 'CREDENCIAIS_INVALIDAS' && e.message === 'E-mail ou senha inválidos');
    e = await erroDe(() => autenticacaoRepository.entrar('  RECEPCAO@exemplo.com ', 'recepcao123'));
    ok('e-mail é normalizado (espaços e caixa)', !e);
    const tokenPac = (await autenticacaoRepository.entrar('paciente@exemplo.com', 'paciente123')).token;
    const perfil = await autenticacaoRepository.perfilDoToken(tokenPac);
    ok('perfilDoToken devolve o paciente vinculado', perfil.perfil === 'paciente' && perfil.pacienteId === '7');
    e = await erroDe(() => autenticacaoRepository.perfilDoToken('lixo'));
    ok('token inválido gera SESSAO_INVALIDA', e?.codigo === 'SESSAO_INVALIDA');

    // --- Listagens ---
    const medicos = await medicosRepository.listar();
    const pacientes = await pacientesRepository.listar();
    ok('há 5 médicos fictícios', medicos.length === 5);
    ok('especialidades e horários carregam', (await especialidadesRepository.listar()).length === 7 && (await horariosRepository.listar()).length === 4);

    // --- Consultas: visibilidade por perfil e formato aninhado ---
    const todas = await consultasRepository.listarParaUsuario({ perfil: 'recepcao' });
    const doPaciente = await consultasRepository.listarParaUsuario({ perfil: 'paciente', pacienteId: '7' });
    ok('recepção vê todas as consultas', todas.length === 4, `total=${todas.length}`);
    ok('paciente vê só as próprias', doPaciente.length === 2 && doPaciente.every((c) => c.pacienteId === '7'));
    ok('consulta traz médico e paciente aninhados', doPaciente[0].medico?.nome && doPaciente[0].paciente?.nome);

    // --- Agendamento ---
    e = await erroDe(() => consultasRepository.agendar({ pacienteId: '7', medicoId: '1', data: '', hora: '10:00' }));
    ok('agendamento incompleto é recusado', e?.codigo === 'DADOS_INCOMPLETOS');
    const nova = await consultasRepository.agendar({ pacienteId: '7', medicoId: '2', data: TERCA, hora: '10:00', motivo: 'Teste' });
    ok('agendamento completo cria consulta agendada com id', nova.id && nova.status === 'agendada');
    const depois = await consultasRepository.listarParaUsuario({ perfil: 'paciente', pacienteId: '7' });
    ok('nova consulta aparece na lista do paciente', depois.some((c) => c.id === nova.id));

    // --- Remarcar e cancelar ---
    const remarcada = await consultasRepository.remarcar(nova.id, { data: TERCA2, hora: '11:00' });
    ok('remarcar atualiza data e hora', remarcada.data === TERCA2 && remarcada.hora === '11:00');
    await consultasRepository.cancelar(nova.id);
    const cancelada = await consultasRepository.buscarPorId(nova.id);
    ok('cancelar muda o status para cancelada', cancelada.status === 'cancelada');

    // --- CRUD compartilhado entre telas ---
    const novoMedico = await medicosRepository.criar({ nome: 'Teste Médico', especialidade: 'Oftalmologia', crm: '99999/SP' });
    ok('médico criado aparece na listagem', (await medicosRepository.listar()).some((m) => m.id === novoMedico.id));
    await medicosRepository.atualizar(novoMedico.id, { nome: 'Teste Editado' });
    ok('edição reflete na listagem', (await medicosRepository.buscarPorId(novoMedico.id)).nome === 'Teste Editado');
    await medicosRepository.excluir(novoMedico.id);
    ok('exclusão remove da listagem', !(await medicosRepository.listar()).some((m) => m.id === novoMedico.id));
    e = await erroDe(() => medicosRepository.excluir('inexistente'));
    ok('excluir id inexistente falha de forma explícita', e?.codigo === 'NAO_ENCONTRADO');

    // --- Cadastro de paciente ---
    const novoPac = await pacientesRepository.criar({ nome: 'Paciente Teste', cpf: '000.000.000-09' });
    ok('paciente criado tem id gerado', !!novoPac.id);

    // --- ViaCEP (fetch simulado: nenhuma rede real) ---
    let respostaFake = null;
    globalThis.fetch = async (url) => { globalThis.__url = url; return respostaFake(url); };
    respostaFake = async () => ({ ok: true, status: 200, json: async () => ({ logradouro: 'Praça da Sé', bairro: 'Sé', localidade: 'São Paulo', uf: 'SP' }) });
    const endereco = await consultarCep('01001-000');
    ok('ViaCEP monta endereço no vocabulário do app', endereco.logradouro === 'Praça da Sé' && endereco.cidade === 'São Paulo' && endereco.uf === 'SP');
    ok('ViaCEP chama a URL com CEP só com dígitos', globalThis.__url === 'https://viacep.com.br/ws/01001000/json/', globalThis.__url);
    respostaFake = async () => ({ ok: true, status: 200, json: async () => ({ erro: true }) });
    e = await erroDe(() => consultarCep('99999999'));
    ok('ViaCEP com erro de negócio gera "CEP não encontrado."', e?.message === 'CEP não encontrado.');
    e = await erroDe(() => consultarCep('123'));
    ok('CEP com menos de 8 dígitos é recusado antes da chamada', e?.message.includes('8 dígitos'));
    respostaFake = async () => ({ ok: false, status: 429, json: async () => ({}) });
    e = await erroDe(() => consultarCep('01001000'));
    ok('HTTP 429 vira ServicoExternoIndisponivel', e instanceof ServicoExternoIndisponivel);
    globalThis.fetch = async () => { throw new TypeError('network down'); };
    e = await erroDe(() => consultarCep('01001000'));
    ok('falha de rede vira ServicoExternoIndisponivel', e instanceof ServicoExternoIndisponivel && /ViaCEP/.test(e.message));

    // --- Médico vê só os seus pacientes e consultas ---
    const agendaMed1 = await consultasRepository.listarParaUsuario({ perfil: 'medico', medicoId: '1' });
    ok('médico 1 vê só consultas com ele', agendaMed1.length > 0 && agendaMed1.every((c) => c.medicoId === '1'), `total=${agendaMed1.length}`);
    const pacMed1 = await consultasRepository.listarPacientesDoMedico('1');
    ok('médico 1 vê só pacientes com consulta com ele (paciente 7)', pacMed1.length === 1 && pacMed1[0].id === '7', pacMed1.map((p) => p.id).join(','));
    const pacMed2 = await consultasRepository.listarPacientesDoMedico('2');
    // O teste agendou antes uma consulta do paciente 7 com o médico 2, então a lista correta é [7, 9].
    ok('médico 2 vê os pacientes com consulta com ele (7 e 9)', pacMed2.map((p) => p.id).sort().join(',') === '7,9', pacMed2.map((p) => p.id).join(','));
    const pacSemConsulta = await consultasRepository.listarPacientesDoMedico('4');
    ok('médico sem consultas vê lista vazia', pacSemConsulta.length === 0);

    // --- Exclusão lógica da consulta ---
    const antes = (await consultasRepository.listar()).length;
    await consultasRepository.cancelar('1');
    const aposCancelar = await consultasRepository.listar();
    ok('cancelar não remove o registro (exclusão lógica)', aposCancelar.length === antes);
    ok('consulta cancelada mantém histórico com status', aposCancelar.find((c) => c.id === '1').status === 'cancelada');

    // --- Cenários de falha controlados ---
    definirCenario(CENARIOS.falhaLeitura);
    ok('falha de leitura não derruba o login', !(await erroDe(() => autenticacaoRepository.entrar('recepcao@exemplo.com', 'recepcao123'))));
    e = await erroDe(() => medicosRepository.listar());
    ok('falha de leitura simulada gera FALHA_SIMULADA', e?.codigo === 'FALHA_SIMULADA');
    ok('falha de leitura não bloqueia escrita', !(await erroDe(() => medicosRepository.criar({ nome: 'X' }))));
    definirCenario(CENARIOS.falhaEscrita);
    e = await erroDe(() => pacientesRepository.criar({ nome: 'Y' }));
    ok('falha de escrita simulada gera FALHA_SIMULADA', e?.codigo === 'FALHA_SIMULADA');
    definirCenario(CENARIOS.conexaoInterrompida);
    e = await erroDe(() => autenticacaoRepository.entrar('recepcao@exemplo.com', 'recepcao123'));
    ok('conexão interrompida afeta o login com FALHA_SIMULADA', e?.codigo === 'FALHA_SIMULADA');
    definirCenario(CENARIOS.nenhum);

    // --- Sequência de operações concorrentes não corrompe a coleção ---
    await Promise.all([1, 2, 3, 4, 5].map((i) => medicosRepository.criar({ nome: `Concorrente ${i}` })));
    const apos = await medicosRepository.listar();
    ok('criações concorrentes não se perdem', apos.filter((m) => m.nome.startsWith('Concorrente')).length === 5, `total=${apos.filter((m) => m.nome.startsWith('Concorrente')).length}`);

    expect(falhas).toEqual([]);
  });
});
