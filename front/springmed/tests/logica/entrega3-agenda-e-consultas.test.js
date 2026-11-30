jest.mock('@react-native-async-storage/async-storage', () => require('../stubs/async-storage.js'));
jest.mock('expo-notifications', () => require('../stubs/expo-notifications.js'));
jest.mock('react-native', () => require('../stubs/react-native.js'));
jest.mock('expo-local-authentication', () => require('../stubs/expo-local-authentication.js'));
jest.mock('expo-image-picker', () => require('../stubs/expo-image-picker.js'));
jest.mock('expo-location', () => require('../stubs/expo-location.js'));
import * as A from '../../src/utils/agenda.js';
import { consultasRepository } from '../../src/services/mocks/repositories/consultas.js';
import { horariosRepository } from '../../src/services/mocks/repositories/cadastros.js';
import { agendarConsulta, remarcarConsulta, cancelarConsulta } from '../../src/services/agendamento.js';
import { agruparConsultas } from '../../src/utils/agrupamento.js';

describe('Entrega 3 — agenda, conflitos, concorrência e lembrete do agendamento', () => {
  test('cenários do comportamento esperado', async () => {
    const falhas = [];

    const ok = (nome, cond, extra = '') => { if (!cond) falhas.push(nome + (extra ? ' — ' + extra : '')); };
    const erroDe = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };
    const hojeMais = (dias) => { const d = new Date(); d.setDate(d.getDate() + dias); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
    // Próxima segunda-feira a partir de hoje +7 (a agenda seed do médico 1 tem segunda 08:00–12:00)
    const proximaSegunda = (() => { let i = 7; while (new Date(hojeMais(i) + 'T12:00:00').getDay() !== 1) i++; return hojeMais(i); })();

    // ---- Dia da semana e geração de horários (puro) ----
    ok('2024-01-01 é segunda-feira', A.nomeDiaDaSemana('2024-01-01') === 'Segunda-feira');
    ok('formatarDataLonga monta dia da semana com data', A.formatarDataLonga('2024-01-01') === 'Segunda-feira, 01/01/2024');
    const horariosSeed = await horariosRepository.listar();
    const slotsSeg = A.gerarHorarios(horariosSeed, '1', '2024-01-01');
    ok('médico 1 numa segunda 08–12 gera 8 horários de 30 min', slotsSeg.length === 8 && slotsSeg[0] === '08:00' && slotsSeg[7] === '11:30', slotsSeg.join(' '));
    ok('médico 1 num sábado não tem horário', A.gerarHorarios(horariosSeed, '1', '2024-01-06').length === 0);
    ok('médico 2 não atende segunda na agenda seed (atende terça)', A.gerarHorarios(horariosSeed, '2', '2024-01-01').length === 0 && A.gerarHorarios(horariosSeed, '2', '2024-01-02').length > 0);

    // ---- Conflitos (puro) ----
    const futuro = '2099-06-15';
    const base = [{ id: '10', medicoId: '1', pacienteId: '7', data: futuro, hora: '09:00', status: 'agendada' }];
    ok('sobreposição parcial do médico é conflito', A.verificarConflito(base, { medicoId: '1', pacienteId: '8', data: futuro, hora: '09:15' })?.codigo === 'CONFLITO_MEDICO');
    ok('horário encostado (09:30 após 09:00–09:30) não conflita', A.verificarConflito(base, { medicoId: '1', pacienteId: '8', data: futuro, hora: '09:30' }) === null);
    ok('horário anterior encostado (08:30) não conflita', A.verificarConflito(base, { medicoId: '1', pacienteId: '8', data: futuro, hora: '08:30' }) === null);
    ok('outro médico no mesmo horário não conflita com o médico', A.verificarConflito(base, { medicoId: '2', pacienteId: '8', data: futuro, hora: '09:00' }) === null);
    ok('mesmo paciente com outro médico no mesmo horário é conflito', A.verificarConflito(base, { medicoId: '2', pacienteId: '7', data: futuro, hora: '09:00' })?.codigo === 'CONFLITO_PACIENTE');
    ok('a própria consulta não conflita na remarcação', A.verificarConflito(base, { medicoId: '1', pacienteId: '7', data: futuro, hora: '09:00' }, '10') === null);
    ok('consulta cancelada não ocupa horário', A.verificarConflito([{ ...base[0], status: 'cancelada' }], { medicoId: '1', pacienteId: '8', data: futuro, hora: '09:00' }) === null);
    ok('data no passado é recusada', A.verificarConflito([], { medicoId: '1', pacienteId: '7', data: '2000-01-03', hora: '09:00' })?.codigo === 'DATA_PASSADA');
    ok('horariosLivres exclui horários ocupados', !A.horariosLivres({ horarios: horariosSeed, consultas: base, medicoId: '1', dataIso: futuro, pacienteId: '8' }).includes('09:00')
      && A.horariosLivres({ horarios: horariosSeed, consultas: base, medicoId: '1', dataIso: futuro, pacienteId: '8' }).includes('09:30'));

    // ---- Repositório: regras e concorrência ----
    const seg = proximaSegunda;
    let e = await erroDe(() => consultasRepository.agendar({ pacienteId: '8', medicoId: '1', data: '2000-01-03', hora: '08:00' }));
    ok('agendar no passado é recusado', e?.codigo === 'DATA_PASSADA', e?.message);
    e = await erroDe(() => consultasRepository.agendar({ pacienteId: '8', medicoId: '1', data: seg, hora: '07:30' }));
    ok('agendar fora da agenda do médico é recusado', e?.codigo === 'FORA_DA_AGENDA');
    const c1 = await consultasRepository.agendar({ pacienteId: '8', medicoId: '1', data: seg, hora: '08:00', motivo: ' rotina ' });
    ok('agendamento válido é gravado como agendada, motivo sem espaços', c1.status === 'agendada' && c1.motivo === 'rotina');
    e = await erroDe(() => consultasRepository.agendar({ pacienteId: '9', medicoId: '1', data: seg, hora: '08:00' }));
    ok('dois pacientes no mesmo horário do médico: segundo é recusado', e?.codigo === 'CONFLITO_MEDICO');
    // Médico 2 passa a atender segunda 08–12 (dado de teste), para isolar o conflito de paciente.
    await horariosRepository.criar({ medicoId: '2', diaSemana: 'Segunda-feira', horaInicio: '08:00', horaFim: '12:00' });
    e = await erroDe(() => consultasRepository.agendar({ pacienteId: '8', medicoId: '2', data: seg, hora: '08:00' }));
    ok('mesmo paciente em dois médicos no mesmo horário é recusado (conflito de paciente)', e?.codigo === 'CONFLITO_PACIENTE', e?.codigo);

    const livres = await consultasRepository.horariosLivres({ medicoId: '1', dataIso: seg });
    ok('horariosLivres do repositório não inclui o 08:00 já marcado', !livres.includes('08:00') && livres.length === 7, livres.join(' '));

    // remarcação
    const r1 = await consultasRepository.remarcar(c1.id, { data: seg, hora: '08:00' });
    ok('remarcar para o mesmo horário não conflita consigo mesma', r1.hora === '08:00');
    const c2 = await consultasRepository.agendar({ pacienteId: '9', medicoId: '1', data: seg, hora: '09:00' });
    e = await erroDe(() => consultasRepository.remarcar(c1.id, { data: seg, hora: '09:00' }));
    ok('remarcar para horário de outro paciente é recusado', e?.codigo === 'CONFLITO_MEDICO');

    // cancelamento e status
    const cancelada = await consultasRepository.cancelar(c2.id);
    ok('cancelar muda status e mantém o registro', cancelada.status === 'cancelada' && (await consultasRepository.buscarPorId(c2.id)) !== null);
    e = await erroDe(() => consultasRepository.cancelar(c2.id));
    ok('cancelar de novo é recusado (STATUS_INVALIDO)', e?.codigo === 'STATUS_INVALIDO');
    e = await erroDe(() => consultasRepository.remarcar(c2.id, { data: seg, hora: '10:00' }));
    ok('remarcar consulta cancelada é recusado', e?.codigo === 'STATUS_INVALIDO');
    const reuso = await consultasRepository.agendar({ pacienteId: '9', medicoId: '1', data: seg, hora: '09:00' });
    ok('horário liberado por cancelamento pode ser reservado de novo', reuso.status === 'agendada');

    // concorrência: dois agendamentos simultâneos no mesmo horário -> exatamente um passa
    const dataCorrida = hojeMais(20);
    const dataCorridaSeg = (() => { let i = 20; while (new Date(hojeMais(i) + 'T12:00:00').getDay() !== 1) i++; return hojeMais(i); })();
    const resultados = await Promise.allSettled([
      consultasRepository.agendar({ pacienteId: '8', medicoId: '1', data: dataCorridaSeg, hora: '10:00' }),
      consultasRepository.agendar({ pacienteId: '9', medicoId: '1', data: dataCorridaSeg, hora: '10:00' }),
      consultasRepository.agendar({ pacienteId: '7', medicoId: '1', data: dataCorridaSeg, hora: '10:00' }),
    ]);
    const aceitas = resultados.filter((r) => r.status === 'fulfilled').length;
    ok('três agendamentos simultâneos no mesmo horário: exatamente um é aceito', aceitas === 1, `aceitas=${aceitas}`);

    // ---- Serviço de agendamento com lembrete (stub do expo-notifications) ----
    const cSeg = await agendarConsulta({ pacienteId: '7', medicoId: '1', data: seg, hora: '10:30' }, 60);
    ok('agendarConsulta com lembrete possível devolve aviso de lembrete', /lembrado/.test(cSeg.aviso), cSeg.aviso);
    const cancel = await cancelarConsulta(cSeg.consulta.id);
    ok('cancelarConsulta remove o lembrete', cancel.lembreteRemovido === true);
    e = await erroDe(() => remarcarConsulta(cSeg.consulta.id, { data: seg, hora: '11:00' }, 60));
    ok('remarcar consulta cancelada é recusado pelo serviço', e?.codigo === 'STATUS_INVALIDO');

    // ---- Agrupamento da lista (puro) ----
    const lista = [
      { id: 1, data: '2099-07-02', hora: '10:00', paciente: { nome: 'Carla' }, medico: { nome: 'Ana', especialidade: 'Cardiologia' }, status: 'agendada' },
      { id: 2, data: '2099-07-01', hora: '09:00', paciente: { nome: 'Bruno' }, medico: { nome: 'Lívia', especialidade: 'Dermatologia' }, status: 'realizada' },
      { id: 3, data: '2099-07-02', hora: '08:00', paciente: { nome: 'Ana' }, medico: { nome: 'Helena', especialidade: 'Cardiologia' }, status: 'cancelada' },
    ];
    const todas = agruparConsultas(lista, '', 'todas');
    ok('lista agrupa por dia em ordem cronológica', todas.length === 2 && todas[0].data.length === 1 && todas[0].data[0].id === 2);
    ok('dentro do dia, ordena por hora', todas[1].data.map((c) => c.id).join() === '3,1');
    ok('filtro por status', agruparConsultas(lista, '', 'cancelada').flatMap((g) => g.data).map((c) => c.id).join() === '3');
    ok('busca por especialidade', agruparConsultas(lista, 'dermatologia', 'todas').flatMap((g) => g.data).map((c) => c.id).join() === '2');
    ok('busca sem resultado devolve vazio', agruparConsultas(lista, 'zzz', 'todas').length === 0);

    expect(falhas).toEqual([]);
  });
});
