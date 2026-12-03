// Mock oficial do AsyncStorage para o Jest (sem ele, o módulo nativo é nulo nos testes).
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
