jest.mock('@react-native-async-storage/async-storage', () => require('../stubs/async-storage.js'));
jest.mock('expo-notifications', () => require('../stubs/expo-notifications.js'));
jest.mock('react-native', () => require('../stubs/react-native.js'));
jest.mock('expo-local-authentication', () => require('../stubs/expo-local-authentication.js'));
jest.mock('expo-image-picker', () => require('../stubs/expo-image-picker.js'));
jest.mock('expo-location', () => require('../stubs/expo-location.js'));
import { normalizarTelefone, contarSegmentos, mensagemLembreteConsulta, abrirAppDeMensagens, enviarSimulado, LIMITE_SEGMENTO } from '../../src/services/sms.js';
import { distanciaKm, tempoEstimadoMin, urlRota, urlMapa, obterPosicao } from '../../src/services/localizacao.js';
import { capturarFoto } from '../../src/services/camera.js';
import { biometriaDisponivel, autenticarComBiometria } from '../../src/services/biometria.js';
import { detectarConflitos } from '../../src/services/conflitos.js';
import { CLINICA } from '../../src/config.js';

describe('Entrega 4 — SMS, localização, câmera, biometria e sincronização', () => {
  test('cenários do comportamento esperado', async () => {
    const falhas = [];

    const ok = (nome, cond, extra = '') => { if (!cond) falhas.push(nome + (extra ? ' — ' + extra : '')); };

    // ---- SMS: telefone ----
    ok('telefone com máscara vira E.164', normalizarTelefone('(11) 90000-0101') === '+5511900000101');
    ok('telefone só dígitos vira E.164', normalizarTelefone('11900000101') === '+5511900000101');
    ok('telefone já com +55 não duplica o DDI', normalizarTelefone('+55 11 90000-0101') === '+5511900000101');
    ok('telefone com 0055 é aceito', normalizarTelefone('005511900000101') === '+5511900000101');
    ok('telefone fixo (10 dígitos) é aceito', normalizarTelefone('(11) 3333-4444') === '+551133334444');
    ok('telefone curto é recusado', normalizarTelefone('9000-0101') === null);
    ok('DDD inválido (começa com 0) é recusado', normalizarTelefone('(01) 90000-0101') === null);

    // ---- SMS: segmentos (regra do guia: 160 = 1, 161 = 2) ----
    ok('0 caracteres = 0 segmentos', contarSegmentos('') === 0);
    ok('160 caracteres = 1 segmento', contarSegmentos('a'.repeat(160)) === 1);
    ok('161 caracteres = 2 segmentos', contarSegmentos('a'.repeat(161)) === 2);
    ok('306 caracteres = 2 segmentos', contarSegmentos('a'.repeat(306)) === 2);
    ok('307 caracteres = 3 segmentos', contarSegmentos('a'.repeat(307)) === 3);

    // ---- SMS: mensagem sem dados clínicos ----
    const msg = mensagemLembreteConsulta({ data: '01/12/2026', hora: '09:00' });
    ok('lembrete cabe em um segmento', contarSegmentos(msg) === 1, `${msg.length} caracteres`);
    ok('lembrete não cita especialidade, diagnóstico, medicação ou exame',
      !/cardio|derma|pediatr|ginec|neuro|oftalm|diagn|medica|exame|receita/i.test(msg));

    // ---- SMS: abrir app de mensagens e envio simulado ----
    globalThis.__linkingOk = true;
    let r = await abrirAppDeMensagens('(11) 90000-0101', 'Oi & tchau');
    ok('abre app de mensagens com telefone E.164 e texto codificado', r.status === 'aberto' && globalThis.__urlsAbertas.at(-1).includes('+5511900000101') && globalThis.__urlsAbertas.at(-1).includes('Oi%20%26%20tchau'), globalThis.__urlsAbertas.at(-1));
    ok('usa separador ? no Android', globalThis.__urlsAbertas.at(-1).includes('?body='));
    globalThis.__so = 'ios';
    r = await abrirAppDeMensagens('(11) 90000-0101', 'x');
    ok('usa separador & no iOS', globalThis.__urlsAbertas.at(-1).includes('&body='));
    globalThis.__so = 'android';
    globalThis.__linkingOk = false;
    r = await abrirAppDeMensagens('(11) 90000-0101', 'x');
    ok('sem app de mensagens: status indisponivel', r.status === 'indisponivel');
    globalThis.__linkingOk = true;
    r = await abrirAppDeMensagens('123', 'x');
    ok('telefone inválido não abre app', r.status === 'telefone_invalido');
    const antesSim = (globalThis.__urlsAbertas ?? []).length;
    const sim = enviarSimulado('(11) 90000-0101', 'a'.repeat(161));
    ok('envio simulado nunca devolve "enviado"', sim.status === 'simulado' && !/enviad|entreg/i.test(sim.rotulo));
    ok('envio simulado informa segmentos', sim.segmentos === 2);
    ok('envio simulado não abre nenhum app nem faz chamada', (globalThis.__urlsAbertas ?? []).length === antesSim);

    // ---- Localização ----
    ok('distância zero entre o mesmo ponto', distanciaKm(CLINICA, CLINICA) === 0);
    const sp = { latitude: -23.5505, longitude: -46.6333 }, rio = { latitude: -22.9068, longitude: -43.1729 };
    const d = distanciaKm(sp, rio);
    ok('São Paulo–Rio em linha reta ≈ 357 km (haversine)', d > 340 && d < 370, `${d.toFixed(1)} km`);
    ok('tempo estimado mínimo de 1 min', tempoEstimadoMin(0.01) === 1);
    ok('tempo estimado a 30 km/h: 15 km = 30 min', tempoEstimadoMin(15) === 30);
    ok('URL de rota usa coordenadas do destino', urlRota({ latitude: 1.5, longitude: -2.5 }).includes('destination=1.5,-2.5'));
    ok('URL do mapa usa busca por coordenadas', urlMapa({ latitude: 1.5, longitude: -2.5 }).includes('query=1.5,-2.5'));

    globalThis.__gpsPerm = { granted: true };
    let pos = await obterPosicao();
    ok('GPS concedido devolve posição', pos.status === 'ok' && pos.latitude === -23.5629);
    globalThis.__gpsPerm = { granted: false, canAskAgain: false };
    pos = await obterPosicao();
    ok('GPS negado (sem nova pergunta) oferece ajustes', pos.status === 'sem_permissao' && pos.podeAbrirAjustes === true);
    globalThis.__gpsPerm = { granted: false, canAskAgain: true };
    pos = await obterPosicao();
    ok('GPS negado (pode perguntar de novo) não oferece ajustes', pos.status === 'sem_permissao' && pos.podeAbrirAjustes === false);
    globalThis.__gpsPerm = { granted: true };
    globalThis.__gpsErro = true;
    pos = await obterPosicao();
    ok('GPS com falha vira "indisponivel", sem lançar erro', pos.status === 'indisponivel');
    globalThis.__gpsErro = false;

    // ---- Câmera ----
    globalThis.__cameraPerm = { granted: true };
    globalThis.__cameraRes = { canceled: false, assets: [{ uri: 'file:///a.jpg' }] };
    let c = await capturarFoto();
    ok('foto capturada devolve uri', c.status === 'capturada' && c.uri === 'file:///a.jpg');
    globalThis.__cameraRes = { canceled: true, assets: [] };
    c = await capturarFoto();
    ok('captura cancelada devolve status cancelada', c.status === 'cancelada');
    globalThis.__cameraPerm = { granted: false, canAskAgain: false };
    c = await capturarFoto();
    ok('câmera negada oferece ajustes', c.status === 'sem_permissao' && c.podeAbrirAjustes === true);
    globalThis.__cameraPerm = { granted: true };
    globalThis.__cameraErro = true;
    c = await capturarFoto();
    ok('câmera com falha vira "indisponivel"', c.status === 'indisponivel');
    globalThis.__cameraErro = false;

    // ---- Biometria ----
    globalThis.__sensor = true; globalThis.__cadastrada = true;
    ok('biometria disponível com sensor e digital', await biometriaDisponivel() === true);
    globalThis.__cadastrada = false;
    ok('sem digital cadastrada, biometria não é oferecida', await biometriaDisponivel() === false);
    globalThis.__sensor = false; globalThis.__cadastrada = true;
    ok('sem sensor, biometria não é oferecida', await biometriaDisponivel() === false);
    globalThis.__sensor = true;
    globalThis.__authResultado = { success: true };
    ok('autenticação ok', (await autenticarComBiometria('x')).ok === true);
    globalThis.__authResultado = { success: false, error: 'user_cancel' };
    ok('autenticação cancelada pelo usuário', (await autenticarComBiometria('x')).motivo === 'cancelada');
    globalThis.__authResultado = { success: false, error: 'lockout' };
    ok('autenticação bloqueada por excesso de tentativas', (await autenticarComBiometria('x')).motivo === 'bloqueada');

    // ---- Sincronização: o motor encontra conflitos de agenda ----
    const agendaComConflito = [
      { id: '1', medicoId: '1', data: '2099-06-15', hora: '09:00', status: 'agendada' },
      { id: '2', medicoId: '1', data: '2099-06-15', hora: '09:15', status: 'agendada' },
      { id: '3', medicoId: '1', data: '2099-06-15', hora: '10:00', status: 'agendada' },
      { id: '4', medicoId: '1', data: '2099-06-15', hora: '10:30', status: 'cancelada' },
    ];
    const det = await detectarConflitos(agendaComConflito, { tamanhoFatia: 2 });
    ok('verificação encontra o conflito entre 09:00 e 09:15', det.conflitos.length === 1);
    ok('consulta cancelada não entra na verificação', det.total === 3, `total=${det.total}`);
    const semConflito = await detectarConflitos([agendaComConflito[0], agendaComConflito[2]]);
    ok('agenda sem sobreposição não tem conflitos', semConflito.conflitos.length === 0);

    expect(falhas).toEqual([]);
  });
});
