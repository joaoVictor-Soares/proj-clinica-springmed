// src/utils/validacao.js
// Regras de validação de formulários. Funções puras: sem React, sem rede, fáceis de testar.
// Cada validador devolve true/false. Os validarFormulario* devolvem { campo: mensagem } (vazio = válido).

export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB',
  'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

// Limite mínimo de senha (usado quando houver criação de senha). Valor exato aceito: 6 caracteres.
export const MINIMO_SENHA = 6;

export const MSG_OBRIGATORIO = 'Campo obrigatório';

export const somenteDigitos = (valor) => String(valor ?? '').replace(/\D/g, '');
const vazio = (valor) => String(valor ?? '').trim() === '';

export function validarEmail(valor) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(valor ?? '').trim());
}

// CPF com dígitos verificadores. Rejeita sequências repetidas (ex.: 111.111.111-11).
export function validarCpf(valor) {
  const c = somenteDigitos(valor);
  if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
  const digito = (base) => {
    let soma = 0;
    for (let i = 0; i < base.length; i++) soma += Number(base[i]) * (base.length + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  return digito(c.slice(0, 9)) === Number(c[9]) && digito(c.slice(0, 10)) === Number(c[10]);
}

// Telefone brasileiro: 10 dígitos (fixo) ou 11 (celular), com DDD.
export function validarTelefone(valor) {
  const d = somenteDigitos(valor);
  return (d.length === 10 || d.length === 11) && /^[1-9][1-9]/.test(d);
}

export function validarCep(valor) {
  return somenteDigitos(valor).length === 8;
}

export function validarUf(valor) {
  return UFS.includes(String(valor ?? '').trim().toUpperCase());
}

// CRM no formato NNNNN/UF (4 a 6 dígitos), com UF válida.
export function validarCrm(valor) {
  const m = /^(\d{4,6})\/([A-Za-z]{2})$/.exec(String(valor ?? '').trim());
  return !!m && UFS.includes(m[2].toUpperCase());
}

// Data no formato DD/MM/AAAA que existe no calendário (ex.: 31/02 é inválida).
export function dataBrParaIso(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(texto ?? '').trim());
  if (!m) return null;
  const [, dd, mm, aaaa] = m.map(Number);
  const d = new Date(aaaa, mm - 1, dd);
  const existe = d.getFullYear() === aaaa && d.getMonth() === mm - 1 && d.getDate() === dd;
  if (!existe) return null;
  return `${aaaa}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
}

// Data de nascimento: existe, não é futura e não é anterior a 1900.
export function validarDataNascimento(texto) {
  const iso = dataBrParaIso(texto);
  if (!iso) return false;
  const [aaaa, mm, dd] = iso.split('-').map(Number);
  if (aaaa < 1900) return false;
  const hoje = new Date();
  const nascimento = new Date(aaaa, mm - 1, dd);
  return nascimento.getTime() <= new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).getTime();
}

export function validarSenha(valor) {
  return String(valor ?? '').length >= MINIMO_SENHA;
}

// ---------- Formulários ----------
const obrigatorios = (dados, campos) => {
  const erros = {};
  campos.forEach((campo) => { if (vazio(dados[campo])) erros[campo] = MSG_OBRIGATORIO; });
  return erros;
};

// Aplica as regras de formato só em campos preenchidos (campo vazio já é tratado como obrigatório).
export function validarFormularioMedico(dados) {
  const erros = obrigatorios(dados, [
    'nome', 'especialidade', 'crm', 'cpf', 'dataNascimento', 'email', 'telefone',
    'cep', 'logradouro', 'numero', 'cidade', 'uf',
  ]);
  const formato = (campo, valido, mensagem) => {
    if (!erros[campo] && !valido(dados[campo])) erros[campo] = mensagem;
  };
  formato('cpf', validarCpf, 'CPF inválido');
  formato('dataNascimento', validarDataNascimento, 'Data inválida (use DD/MM/AAAA, não futura)');
  formato('email', validarEmail, 'E-mail inválido');
  formato('telefone', validarTelefone, 'Telefone inválido (DDD + número)');
  formato('cep', validarCep, 'CEP deve ter 8 dígitos');
  formato('crm', validarCrm, 'CRM inválido (ex.: 12345/SP)');
  formato('uf', validarUf, 'UF inválida');
  return erros;
}

// Cadastro de conta (médico ou cliente). A tela é fictícia: valida, mas não cria login.
export function validarFormularioCadastroConta(tipo, dados) {
  const campos = ['nome', 'email', 'cpf', 'dataNascimento', 'telefone', 'cep', 'logradouro', 'senha', 'confirmarSenha'];
  if (tipo === 'medico') campos.push('crm', 'especialidade');
  const erros = obrigatorios(dados, campos);
  const formato = (campo, valido, mensagem) => {
    if (!erros[campo] && !valido(dados[campo])) erros[campo] = mensagem;
  };
  formato('email', validarEmail, 'E-mail inválido');
  formato('cpf', validarCpf, 'CPF inválido');
  formato('dataNascimento', validarDataNascimento, 'Data inválida (use DD/MM/AAAA, não futura)');
  formato('telefone', validarTelefone, 'Telefone inválido (DDD + número)');
  formato('cep', validarCep, 'CEP deve ter 8 dígitos');
  if (tipo === 'medico') formato('crm', validarCrm, 'CRM inválido (ex.: 12345/SP)');
  if (!erros.senha && !validarSenha(dados.senha)) erros.senha = `Use pelo menos ${MINIMO_SENHA} caracteres`;
  if (!erros.confirmarSenha && dados.confirmarSenha !== dados.senha) erros.confirmarSenha = 'As senhas não coincidem';
  return erros;
}

export function validarFormularioPaciente(dados) {
  const erros = obrigatorios(dados, ['nome', 'cpf', 'dataNascimento', 'email', 'telefone']);
  const formato = (campo, valido, mensagem) => {
    if (!erros[campo] && !valido(dados[campo])) erros[campo] = mensagem;
  };
  formato('cpf', validarCpf, 'CPF inválido');
  formato('dataNascimento', validarDataNascimento, 'Data inválida (use DD/MM/AAAA, não futura)');
  formato('email', validarEmail, 'E-mail inválido');
  formato('telefone', validarTelefone, 'Telefone inválido (DDD + número)');
  // Endereço é opcional no paciente, mas se preenchido precisa estar no formato.
  if (!vazio(dados.cep) && !validarCep(dados.cep)) erros.cep = 'CEP deve ter 8 dígitos';
  if (!vazio(dados.uf) && !validarUf(dados.uf)) erros.uf = 'UF inválida';
  return erros;
}
