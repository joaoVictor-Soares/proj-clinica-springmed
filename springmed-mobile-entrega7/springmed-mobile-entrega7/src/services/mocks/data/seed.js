// src/services/mocks/data/seed.js
// DADOS TOTALMENTE FICTÍCIOS. Nomes, CPFs, telefones, e-mails e CRMs são inventados.
// Não substitua por dados reais: este arquivo é versionado no repositório.

// Datas relativas a hoje, para a demonstração sempre ter consultas futuras.
const emDias = (dias) => {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  const ano = d.getFullYear();
  const mes = String(d.getMonth() + 1).padStart(2, '0');
  const dia = String(d.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};

// Credenciais de demonstração (fictícias). Documentadas no README.
export const USUARIOS_DEMO = [
  { id: 'u1', nome: 'Recepção Demonstração', email: 'recepcao@exemplo.com', senha: 'recepcao123', perfil: 'recepcao' },
  { id: 'u2', nome: 'Dra. Helena Duarte', email: 'medico@exemplo.com', senha: 'medico123', perfil: 'medico', medicoId: '1' },
  { id: 'u3', nome: 'Ana Clara Mendes', email: 'paciente@exemplo.com', senha: 'paciente123', perfil: 'paciente', pacienteId: '7' },
];

const enderecoFicticio = (numero, cidade = 'Cidade Demonstração', uf = 'SP') => ({
  cep: '11111-111', logradouro: 'Rua Exemplo', numero, complemento: '', bairro: 'Centro', cidade, uf,
});

export const MEDICOS_SEED = () => [
  { id: '1', nome: 'Helena Duarte', especialidade: 'Cardiologia', crm: '00001/SP', cpf: '123.456.789-09', dataNascimento: '1975-03-14', email: 'helena@exemplo.com', telefone: '(11) 90000-0001', ...enderecoFicticio('100') },
  { id: '2', nome: 'Marcos Ribeiro', especialidade: 'Pediatria', crm: '00002/SP', cpf: '987.654.321-00', dataNascimento: '1980-07-22', email: 'marcos@exemplo.com', telefone: '(11) 90000-0002', ...enderecoFicticio('200') },
  { id: '3', nome: 'Lívia Andrade', especialidade: 'Dermatologia', crm: '00003/SP', cpf: '111.222.333-96', dataNascimento: '1983-11-05', email: 'livia@exemplo.com', telefone: '(11) 90000-0003', ...enderecoFicticio('300') },
  { id: '4', nome: 'Beatriz Nogueira', especialidade: 'Ginecologia', crm: '00004/SP', cpf: '555.666.777-20', dataNascimento: '1978-01-30', email: 'beatriz@exemplo.com', telefone: '(11) 90000-0004', ...enderecoFicticio('400') },
  { id: '5', nome: 'Renato Prado', especialidade: 'Neurologia', crm: '00005/SP', cpf: '444.555.666-19', dataNascimento: '1970-09-18', email: 'renato@exemplo.com', telefone: '(11) 90000-0005', ...enderecoFicticio('500') },
];

export const PACIENTES_SEED = () => [
  { id: '7', nome: 'Ana Clara Mendes', cpf: '222.333.444-05', dataNascimento: '1990-04-12', telefone: '(11) 90000-0101', email: 'paciente@exemplo.com', cep: '', logradouro: '', numero: '', bairro: '', cidade: '', uf: '', complemento: '' },
  { id: '8', nome: 'Bruno Teixeira', cpf: '777.888.999-41', dataNascimento: '1985-09-03', telefone: '(11) 90000-0102', email: 'bruno@exemplo.com', cep: '', logradouro: '', numero: '', bairro: '', cidade: '', uf: '', complemento: '' },
  { id: '9', nome: 'Carla Rocha', cpf: '100.200.300-88', dataNascimento: '2001-01-27', telefone: '(11) 90000-0103', email: 'carla@exemplo.com', cep: '', logradouro: '', numero: '', bairro: '', cidade: '', uf: '', complemento: '' },
];

export const ESPECIALIDADES_SEED = () => [
  { id: '1', nome: 'Cardiologia' },
  { id: '2', nome: 'Pediatria' },
  { id: '3', nome: 'Dermatologia' },
  { id: '4', nome: 'Ginecologia' },
  { id: '5', nome: 'Neurologia' },
  { id: '6', nome: 'Oftalmologia' },
  { id: '7', nome: 'Clínica Geral' },
];

// Clínicas fictícias da tela "Agendar consultas" (Figma). Endereços e coordenadas são inventados.
export const CLINICAS_SEED = () => [
  { id: '1', nome: 'Clinica X', logradouro: 'Rua das Ruas', numero: '7', latitude: -23.5560, longitude: -46.6400 },
  { id: '2', nome: 'Clinica Y', logradouro: 'Rua das Outras Ruas', numero: '55', latitude: -23.5210, longitude: -46.6100 },
  { id: '3', nome: 'Clinica XY', logradouro: 'Avenida Modelo', numero: '120', latitude: -23.5450, longitude: -46.6650 },
];

export const HORARIOS_SEED = () => [
  { id: '1', medicoId: '1', diaSemana: 'Segunda-feira', horaInicio: '08:00', horaFim: '12:00' },
  { id: '2', medicoId: '1', diaSemana: 'Quarta-feira', horaInicio: '14:00', horaFim: '18:00' },
  { id: '3', medicoId: '2', diaSemana: 'Terça-feira', horaInicio: '09:00', horaFim: '13:00' },
  { id: '4', medicoId: '3', diaSemana: 'Quinta-feira', horaInicio: '13:00', horaFim: '17:00' },
];

export const CONSULTAS_SEED = () => [
  { id: '1', pacienteId: '7', medicoId: '1', data: emDias(3), hora: '09:00', status: 'agendada', motivo: 'Consulta de rotina' },
  { id: '2', pacienteId: '8', medicoId: '3', data: emDias(5), hora: '14:30', status: 'agendada', motivo: 'Avaliação dermatológica' },
  { id: '3', pacienteId: '7', medicoId: '5', data: emDias(10), hora: '08:30', status: 'agendada', motivo: 'Dores de cabeça frequentes' },
  { id: '4', pacienteId: '9', medicoId: '2', data: emDias(-7), hora: '10:00', status: 'realizada', motivo: 'Acompanhamento' },
];
