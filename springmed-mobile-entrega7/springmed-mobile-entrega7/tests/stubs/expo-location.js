export const requestForegroundPermissionsAsync = async () => globalThis.__gpsPerm ?? { granted: true, canAskAgain: true };
export const getCurrentPositionAsync = async () => {
  if (globalThis.__gpsErro) throw new Error('gps desligado');
  return globalThis.__gpsPos ?? { coords: { latitude: -23.5629, longitude: -46.6544 } };
};
export const Accuracy = { Balanced: 3 };
