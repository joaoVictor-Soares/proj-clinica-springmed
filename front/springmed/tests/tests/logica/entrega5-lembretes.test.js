jest.mock('@react-native-async-storage/async-storage', () => require('../stubs/async-storage.js'));
jest.mock('expo-notifications', () => require('../stubs/expo-notifications.js'));
jest.mock('react-native', () => require('../stubs/react-native.js'));
jest.mock('expo-local-authentication', () => require('../stubs/expo-local-authentication.js'));
jest.mock('expo-image-picker', () => require('../stubs/expo-image-picker.js'));
jest.mock('expo-location', () => require('../stubs/expo-location.js'));
import * as N from '../../src/services/lembretes.js';
import * as NS from 'expo-notifications';

describe('Entrega 5 — lembretes locais', () => {
  test('cenários do comportamento esperado', async () => {
    const falhas = [];

    const ok = (nome, cond, extra = '') => { if (!cond) falhas.push(nome + (extra ? ' — ' + extra : '')); };
    const amanha = () => { const d = new Date(); d.setDate(d.getDate() + 1); return { id: '77', data: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`, hora: '14:30', status: 'agendada', medico: { especialidade: 'Cardiologia', nome: 'Dra. X' }, motivo: 'dor no peito' }; };
    const reset = () => { NS.__agendadas.clear(); NS.__estado.permissao = { granted: true, canAskAgain: true }; NS.__estado.pedidos = 0; };

    // ---- Agendamento e conteúdo discreto (5.9) ----
    reset();
    const c = amanha();
    const r = await N.agendarLembreteDetalhado(c, 60);
    ok('agendar cria lembrete e devolve ok', r.ok === true && r.id);
    const agendado = [...NS.__agendadas.values()][0];
    ok('lembrete dispara 60 min antes da consulta', agendado && new Date(agendado.trigger.date).getHours() === 13 && new Date(agendado.trigger.date).getMinutes() === 30);
    ok('título e corpo não revelam especialidade, médico nem motivo',
      !JSON.stringify(agendado.content).match(/cardio|dra\.|dor no peito|motivo/i), JSON.stringify(agendado.content));
    ok('corpo informa o horário da consulta', agendado.content.body.includes('14:30'));

    // ---- Toque abre os detalhes da consulta (5.9) ----
    ok('dados do toque apontam para DetalheConsulta com consultaId', agendado.content.data.tela === 'DetalheConsulta' && agendado.content.data.consultaId === '77');

    // ---- Remarcação substitui o lembrete (um por consulta) ----
    const c2 = { ...c, hora: '16:00' };
    await N.agendarLembreteDetalhado(c2, 60);
    const doMesmaConsulta = [...NS.__agendadas.values()].filter((n) => n.content.data.consultaId === '77');
    ok('remarcar deixa um único lembrete para a consulta', doMesmaConsulta.length === 1 && doMesmaConsulta[0].content.body.includes('16:00'));

    // ---- Cancelamento remove o lembrete ----
    await N.cancelarLembrete('77');
    ok('cancelar remove o lembrete da consulta', [...NS.__agendadas.values()].every((n) => n.content.data.consultaId !== '77'));

    // ---- Permissão: pedido só no agendamento, nunca na sincronização ----
    reset();
    NS.__estado.permissao = { granted: false, canAskAgain: true };
    let pr = await N.agendarLembreteDetalhado(amanha(), 60);
    ok('agendar sem permissão pede permissão uma vez (contexto do usuário)', NS.__estado.pedidos === 1 && pr.motivo === 'sem_permissao');
    reset();
    NS.__estado.permissao = { granted: false, canAskAgain: true };
    await N.sincronizarLembretes([amanha()], 60);
    ok('sincronização automática NÃO abre o pedido de permissão', NS.__estado.pedidos === 0);
    ok('sincronização sem permissão não cria lembrete', NS.__agendadas.size === 0);
    reset();
    NS.__estado.permissao = { granted: false, canAskAgain: false };
    pr = await N.agendarLembreteDetalhado(amanha(), 60);
    ok('permissão negada definitivamente: não insiste e informa', pr.motivo === 'sem_permissao' && NS.__estado.pedidos === 0);

    // ---- Sincronização: cria o que falta e remove o de consulta cancelada ----
    reset();
    const v1 = amanha(); const v2 = { ...amanha(), id: '78' };
    await N.sincronizarLembretes([v1, v2], 60);
    ok('sincronização cria lembretes das consultas agendadas', NS.__agendadas.size === 2);
    await N.sincronizarLembretes([v1], 60);
    ok('sincronização remove lembrete de consulta que saiu da agenda', NS.__agendadas.size === 1 && [...NS.__agendadas.values()][0].content.data.consultaId === '77');
    const cancelada = { ...v1, status: 'cancelada' };
    await N.sincronizarLembretes([cancelada], 60);
    ok('consulta cancelada na lista limpa o lembrete', NS.__agendadas.size === 0);

    // ---- Lembrete de consulta que já passou ----
    reset();
    const passada = { ...amanha(), data: '2000-01-03' };
    pr = await N.agendarLembreteDetalhado(passada, 60);
    ok('consulta no passado não gera lembrete', pr.motivo === 'passou' && NS.__agendadas.size === 0);

    // ---- Toque: tratado uma vez ----
    reset();
    const recebidos = [];
    const parar = N.registrarToqueNotificacao((d) => recebidos.push(d));
    const resposta = { notification: { request: { identifier: 'abc', content: { data: { consultaId: '77', tela: 'DetalheConsulta' } } } } };
    NS.__estado.toqueListener(resposta);
    NS.__estado.toqueListener(resposta);
    ok('o mesmo toque não é tratado duas vezes', recebidos.length === 1 && recebidos[0].consultaId === '77');
    parar();
    ok('parar o registro remove o listener', NS.__estado.toqueListener === null);

    expect(falhas).toEqual([]);
  });
});
