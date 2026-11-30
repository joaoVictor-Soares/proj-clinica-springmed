// Stub de react-native para testes em Node. Linking e Platform controlados pelo teste.
export const Platform = {
  get OS() { return globalThis.__so ?? 'android'; },
  select: (o) => o[globalThis.__so ?? 'android'] ?? o.default,
};
export const Linking = {
  canOpenURL: async (url) => { globalThis.__urlsVerificadas = [...(globalThis.__urlsVerificadas ?? []), url]; return globalThis.__linkingOk ?? true; },
  openURL: async (url) => { if (globalThis.__linkingFalha) throw new Error('falha'); globalThis.__urlsAbertas = [...(globalThis.__urlsAbertas ?? []), url]; },
  openSettings: async () => {},
};
export const Alert = { alert: () => {} };
