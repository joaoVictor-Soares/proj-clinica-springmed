// Configuração da suíte de testes. Os testes rodam sem backend, sem servidor e sem aparelho:
// os módulos nativos são substituídos por mocks (tests/stubs, tests/setup.js e jest.mock nos testes).
module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  setupFiles: ['<rootDir>/tests/setup.js'],
  // Suítes de regras fazem muitas operações com latência simulada (250 ms cada): o padrão de 5 s não basta.
  testTimeout: 60000,
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@react-navigation/.*|@react-native-async-storage/async-storage)',
  ],
};
