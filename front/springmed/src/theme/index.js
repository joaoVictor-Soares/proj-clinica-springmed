// src/theme/index.js
// Tokens extraídos das telas de referência em docs/ (login, cadastro, perfil, agenda).
// Só entram cores observadas nessas telas; o que não foi documentado usa o padrão já existente no projeto.

export const cores = {
  primaria: '#00AD60',       // cabeçalhos, botões principais, abas ativas
  primariaTexto: '#FFFFFF',  // texto sobre a cor primária
  fundo: '#FFFFFF',
  fundoSecundario: '#F0F0F0', // áreas de conteúdo e campos de atualização
  campo: '#D9D9D9',          // campos de formulário e barra de abas inativa
  texto: '#1A1A1A',
  textoSecundario: '#666666',
  erro: '#A33333',           // erros de validação e ações destrutivas (já usado no projeto)
  borda: '#BDBDBD',
  desativado: '#8FA8A0',
  abaAtiva: '#A3CDA8',       // aba selecionada na barra inferior (amostrada de docs/MeuPerfilMedico.png)
};

export const espacamento = {
  pequeno: 8,
  medio: 16,
  grande: 24,
};

export const raio = {
  campo: 8,
  botao: 10,
  pilula: 24,
};

export const tipografia = {
  titulo: { fontSize: 22, fontWeight: 'bold', color: cores.texto },
  subtitulo: { fontSize: 16, fontWeight: 'bold', color: cores.texto },
  rotulo: { fontSize: 14, color: cores.texto, marginBottom: 4 },
  texto: { fontSize: 16, color: cores.texto },
  pequeno: { fontSize: 12, color: cores.textoSecundario },
};
