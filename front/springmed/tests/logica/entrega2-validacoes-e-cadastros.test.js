jest.mock('@react-native-async-storage/async-storage', () => require('../stubs/async-storage.js'));
jest.mock('expo-notifications', () => require('../stubs/expo-notifications.js'));
jest.mock('react-native', () => require('../stubs/react-native.js'));
jest.mock('expo-local-authentication', () => require('../stubs/expo-local-authentication.js'));
jest.mock('expo-image-picker', () => require('../stubs/expo-image-picker.js'));
jest.mock('expo-location', () => require('../stubs/expo-location.js'));
import * as V from '../../src/utils/validacao.js';
import * as M from '../../src/utils/mascaras.js';
import { agruparMedicos, agruparPacientes, enderecoDe } from '../../src/utils/agrupamento.js';
import { medicosRepository, pacientesRepository } from '../../src/services/mocks/repositories/cadastros.js';
import { consultasRepository } from '../../src/services/mocks/repositories/consultas.js';
import { excluirMedico, excluirPaciente } from '../../src/services/mocks/repositories/exclusoes.js';

describe('Entrega 2 — validações, máscaras, busca e regras de exclusão', () => {
  test('cenários do comportamento esperado', async () => {
    const falhas = [];
    // Os formulários exibem a data em DD/MM/AAAA (conversão feita ao abrir a edição, como na tela).
    const paraForm = (x) => ({ ...x, dataNascimento: M.isoParaBr(x.dataNascimento) });

    const ok = (nome, cond, extra = '') => { if (!cond) falhas.push(nome + (extra ? ' — ' + extra : '')); };
    const erroDe = async (fn) => { try { await fn(); return null; } catch (e) { return e; } };

    // ---- CPF ----
    ok('CPF válido aceito (com máscara)', V.validarCpf('529.982.247-25'));
    ok('CPF válido aceito (só dígitos)', V.validarCpf('52998224725'));
    ok('CPF com dígito verificador errado recusado', !V.validarCpf('529.982.247-26'));
    ok('CPF com sequência repetida recusado', !V.validarCpf('111.111.111-11'));
    ok('CPF com tamanho errado recusado', !V.validarCpf('123.456.789-0'));

    // ---- Telefone, CEP, e-mail, UF, CRM ----
    ok('telefone celular com DDD aceito', V.validarTelefone('(11) 90000-0001'));
    ok('telefone fixo com DDD aceito', V.validarTelefone('(11) 3333-4444'));
    ok('telefone sem DDD recusado', !V.validarTelefone('90000-0001'));
    ok('telefone com DDD 01 recusado', !V.validarTelefone('(01) 90000-0001'));
    ok('CEP com 8 dígitos aceito', V.validarCep('11111-111'));
    ok('CEP incompleto recusado', !V.validarCep('11111-11'));
    ok('e-mail válido aceito', V.validarEmail('ana@exemplo.com'));
    ok('e-mail sem @ recusado', !V.validarEmail('ana.exemplo.com'));
    ok('UF válida aceita (minúscula)', V.validarUf('sp'));
    ok('UF inexistente recusada', !V.validarUf('XX'));
    ok('CRM no formato NNNNN/UF aceito', V.validarCrm('12345/SP'));
    ok('CRM com UF inválida recusado', !V.validarCrm('12345/XX'));
    ok('CRM sem barra recusado', !V.validarCrm('12345SP'));

    // ---- Data e senha ----
    ok('data inexistente (31/02) recusada', V.dataBrParaIso('31/02/2000') === null);
    ok('data válida convertida para ISO', V.dataBrParaIso('29/02/2000') === '2000-02-29');
    ok('data de nascimento futura recusada', !V.validarDataNascimento('01/01/2999'));
    ok('data de nascimento antes de 1900 recusada', !V.validarDataNascimento('01/01/1899'));
    ok('data de nascimento válida aceita', V.validarDataNascimento('14/03/1975'));
    ok('senha com 5 caracteres recusada (abaixo do limite)', !V.validarSenha('12345'));
    ok('senha com exatamente o limite (6) aceita', V.validarSenha('123456'));

    // ---- Formulários ----
    const medicoValido = { nome: 'Ana', especialidade: 'Cardiologia', crm: '12345/SP', cpf: '529.982.247-25', dataNascimento: '01/01/1980', email: 'ana@exemplo.com', telefone: '(11) 90000-0001', cep: '11111-111', logradouro: 'Rua A', numero: '10', cidade: 'São Paulo', uf: 'SP' };
    ok('formulário de médico válido não tem erros', Object.keys(V.validarFormularioMedico(medicoValido)).length === 0);
    const erMed = V.validarFormularioMedico({ ...medicoValido, nome: '', cpf: '123', crm: 'x' });
    ok('médico: nome vazio vira "obrigatório"', erMed.nome === V.MSG_OBRIGATORIO);
    ok('médico: CPF inválido é apontado', erMed.cpf === 'CPF inválido');
    ok('médico: CRM inválido é apontado', erMed.crm === 'CRM inválido (ex.: 12345/SP)');
    const pacValido = { nome: 'Bia', cpf: '529.982.247-25', dataNascimento: '01/01/1990', email: 'bia@exemplo.com', telefone: '(11) 90000-0002', cep: '', logradouro: '', numero: '', bairro: '', cidade: '', uf: '' };
    ok('paciente sem endereço é válido (endereço opcional)', Object.keys(V.validarFormularioPaciente(pacValido)).length === 0);
    ok('paciente com CEP parcial é apontado', V.validarFormularioPaciente({ ...pacValido, cep: '1111' }).cep === 'CEP deve ter 8 dígitos');

    // ---- Dados fictícios: todos válidos (senão a edição já nasceria com erro) ----
    const medicos = await medicosRepository.listar();
    const pacientes = await pacientesRepository.listar();
    ok('todos os médicos fictícios passam na validação', medicos.every((m) => Object.keys(V.validarFormularioMedico(paraForm(m))).length === 0),
      medicos.map((m) => JSON.stringify(V.validarFormularioMedico(paraForm(m)))).filter((x) => x !== '{}').join(' | '));
    ok('todos os pacientes fictícios passam na validação', pacientes.every((p) => Object.keys(V.validarFormularioPaciente(paraForm(p))).length === 0),
      pacientes.map((p) => JSON.stringify(V.validarFormularioPaciente(paraForm(p)))).filter((x) => x !== '{}').join(' | '));

    // ---- Máscaras ----
    ok('máscara CPF completa', M.mascaraCpf('12345678909') === '123.456.789-09');
    ok('máscara CPF parcial (6 dígitos)', M.mascaraCpf('123456') === '123.456');
    ok('máscara CPF ignora letras', M.mascaraCpf('12a34') === '123.4');
    ok('máscara telefone celular', M.mascaraTelefone('11900000101') === '(11) 90000-0101');
    ok('máscara telefone fixo', M.mascaraTelefone('1133334444') === '(11) 3333-4444');
    ok('máscara telefone parcial', M.mascaraTelefone('119') === '(11) 9');
    ok('máscara CEP', M.mascaraCep('11111111') === '11111-111');
    ok('máscara data', M.mascaraData('31022000') === '31/02/2000');
    ok('máscara UF limita a 2 letras maiúsculas', M.mascaraUf('sp1x') === 'SP');
    ok('ISO para DD/MM/AAAA', M.isoParaBr('2000-02-29') === '29/02/2000');

    // ---- Agrupamento e busca ----
    const grupos = agruparMedicos(medicos, '');
    ok('médicos agrupados por inicial em ordem alfabética', grupos.map((g) => g.title).join('') === [...new Set(grupos.map((g) => g.title))].sort().join(''));
    ok('busca de médico por especialidade', agruparMedicos(medicos, 'pediatria').flatMap((g) => g.data).every((m) => m.especialidade === 'Pediatria'));
    ok('busca de médico sem resultado devolve lista vazia', agruparMedicos(medicos, 'zzzz').length === 0);
    ok('busca de paciente por CPF com máscara', agruparPacientes(pacientes, '222.333.444-05').flatMap((g) => g.data).length === 1);
    ok('busca de paciente por CPF só dígitos', agruparPacientes(pacientes, '22233344405').flatMap((g) => g.data).length === 1);
    ok('busca de paciente por nome (sem diferenciar maiúsculas)', agruparPacientes(pacientes, 'ANA').flatMap((g) => g.data).some((p) => p.nome.startsWith('Ana')));
    ok('enderecoDe monta endereço completo', enderecoDe({ logradouro: 'Rua A', numero: '10', complemento: 'Sala 2', bairro: 'Centro', cidade: 'Rio', uf: 'RJ' }) === 'Rua A, 10 - Sala 2 · Centro · Rio/RJ');
    ok('enderecoDe sem dados mostra "Não informado"', enderecoDe({}) === 'Não informado');

    // ---- Regras de exclusão ----
    let e = await erroDe(() => excluirMedico('1'));
    ok('médico com consulta agendada não pode ser excluído', e?.codigo === 'TEM_CONSULTAS', e?.message);
    const antesMed = (await medicosRepository.listar()).length;
    e = await erroDe(() => excluirMedico('4'));
    ok('médico sem consulta agendada pode ser excluído', !e);
    ok('exclusão de médico reduz a lista', (await medicosRepository.listar()).length === antesMed - 1);
    e = await erroDe(() => excluirPaciente('7'));
    ok('paciente com consulta agendada não pode ser excluído', e?.codigo === 'TEM_CONSULTAS');
    e = await erroDe(() => excluirPaciente('9'));
    ok('paciente só com consulta realizada pode ser excluído', !e);
    ok('paciente excluído sai da lista', !(await pacientesRepository.listar()).some((p) => p.id === '9'));

    // ---- Médico: lista restrita a seus pacientes (regressão da entrega anterior) ----
    const pacMed1 = await consultasRepository.listarPacientesDoMedico('1');
    ok('médico 1 continua vendo só o paciente 7', pacMed1.length === 1 && pacMed1[0].id === '7');

    expect(falhas).toEqual([]);
  });
});
