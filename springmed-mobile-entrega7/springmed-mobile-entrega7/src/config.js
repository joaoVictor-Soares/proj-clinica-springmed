// src/config.js
// Constantes do aplicativo. Não há endereços de servidor: os dados são mockados localmente
// (ver src/services/mocks). Não coloque chaves ou credenciais aqui.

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

// Servidor (backend Spring). Uma única variável global: troque SERVIDOR_IP pelo IP da máquina que roda o backend
// (na mesma rede Wi-Fi do celular). Ainda NÃO é usada por nenhuma tela: a integração HTTP é uma etapa própria.
export const SERVIDOR_IP = '192.168.1.13';
export const SERVIDOR_PORTA = 8080;
export const URL_API = `http://${SERVIDOR_IP}:${SERVIDOR_PORTA}/api`;
