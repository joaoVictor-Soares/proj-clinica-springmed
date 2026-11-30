export const requestCameraPermissionsAsync = async () => globalThis.__cameraPerm ?? { granted: true, canAskAgain: true };
export const launchCameraAsync = async () => {
  if (globalThis.__cameraErro) throw new Error('câmera indisponível');
  return globalThis.__cameraRes ?? { canceled: false, assets: [{ uri: 'file:///foto.jpg' }] };
};
