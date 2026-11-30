// Configuração da suíte de testes. Os testes rodam sem backend, sem servidor e sem aparelho:
// os módulos nativos são substituídos por mocks (tests/stubs e jest.mock nos testes).
module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@react-navigation/.*|@react-native-async-storage/async-storage)',
  ],
};
