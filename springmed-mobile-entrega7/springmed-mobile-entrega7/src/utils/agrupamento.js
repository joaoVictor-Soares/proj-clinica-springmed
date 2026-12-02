// src/utils/agrupamento.js
// Filtro por busca e agrupamento alfabético para as listas. Funções puras, testáveis sem interface.
import { somenteDigitos } from './validacao';
import { formatarDataLonga } from './agenda';

const inicial = (nome) => nome.trim()[0]?.toUpperCase() ?? '#';
const porNome = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR');

const agrupar = (itens) => {
  const grupos = {};
  itens.forEach((item) => { (grupos[inicial(item.nome)] ||= []).push(item); });
  return Object.keys(grupos).sort().map((letra) => ({ title: letra, data: grupos[letra].sort(porNome) }));
};

// Busca por nome ou especialidade.
export const agruparMedicos = (medicos, busca = '') => {
  const termo = busca.trim().toLowerCase();
  const filtrados = termo
    ? medicos.filter((m) => m.nome.toLowerCase().includes(termo) || m.especialidade.toLowerCase().includes(termo))
    : medicos;
  return agrupar(filtrados);
};

// Busca por nome ou CPF. Aceita CPF com ou sem máscara.
export const agruparPacientes = (pacientes, busca = '') => {
  const termo = busca.trim().toLowerCase();
  const digitos = somenteDigitos(busca);
  const filtrados = termo
    ? pacientes.filter((p) => p.nome.toLowerCase().includes(termo) || (digitos !== '' && somenteDigitos(p.cpf).includes(digitos)))
    : pacientes;
  return agrupar(filtrados);
};

export const enderecoDe = (m) => {
  const linha1 = [m.logradouro, m.numero].filter(Boolean).join(', ');
  const complemento = m.complemento ? ` - ${m.complemento}` : '';
  const cidadeUf = [m.cidade, m.uf].filter(Boolean).join('/');
  return [linha1 + complemento, m.bairro, cidadeUf].filter(Boolean).join(' · ') || 'Não informado';
};

// Filtra por status e busca (paciente, médico ou especialidade) e agrupa por dia, em ordem cronológica.
export const agruparConsultas = (consultas, busca = '', filtro = 'todas') => {
  const termo = busca.trim().toLowerCase();
  const filtradas = consultas
    .filter((c) => filtro === 'todas' || c.status === filtro)
    .filter((c) => !termo
      || (c.paciente?.nome || '').toLowerCase().includes(termo)
      || (c.medico?.nome || '').toLowerCase().includes(termo)
      || (c.medico?.especialidade || '').toLowerCase().includes(termo))
    .sort((a, b) => `${a.data} ${a.hora}`.localeCompare(`${b.data} ${b.hora}`));

  const grupos = new Map();
  filtradas.forEach((c) => {
    if (!grupos.has(c.data)) grupos.set(c.data, []);
    grupos.get(c.data).push(c);
  });
  return Array.from(grupos.entries()).map(([data, itens]) => ({ title: formatarDataLonga(data), data: itens }));
};

