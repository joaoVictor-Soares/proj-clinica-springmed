// src/config.js
// Constantes do aplicativo. Não coloque chaves ou credenciais aqui.

export const ANTECEDENCIA_LEMBRETE_MIN = 1;

// Clínica de demonstração. Endereço e coordenadas são FICTÍCIOS.
export const CLINICA = {
  nome: 'springmed clínica médica',
  logradouro: 'Rua Exemplo',
  numero: '100',
  bairro: 'Centro',
  cidade: 'Cidade Demonstração',
  uf: 'SP',
  telefone: '(11) 3000-0000',
  latitude: -23.5505,
  longitude: -46.6333,
};

// Servidor (backend Spring). Uma única variável global: SERVIDOR_IP é o IP do computador que roda o backend
// (o celular precisa estar na mesma rede Wi-Fi). Usada pela camada de API (src/services/api).
export const SERVIDOR_IP = '10.110.12.54';
export const SERVIDOR_PORTA = 8080;
export const URL_API = `http://${SERVIDOR_IP}:${SERVIDOR_PORTA}/api`;
