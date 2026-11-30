const mapa = new Map();
const AsyncStorage = {
  getItem: async (k) => (mapa.has(k) ? mapa.get(k) : null),
  setItem: async (k, v) => { mapa.set(k, String(v)); },
  removeItem: async (k) => { mapa.delete(k); },
  multiRemove: async (ks) => ks.forEach((k) => mapa.delete(k)),
  getAllKeys: async () => [...mapa.keys()],
};
export default AsyncStorage;
