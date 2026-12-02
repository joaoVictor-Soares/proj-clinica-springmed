// Stub do expo-notifications para testes: registra agendamentos, cancelamentos e pedidos de permissão.
const agendadas = new Map();
let seq = 0;
export const __estado = { permissao: { granted: true, canAskAgain: true }, pedidos: 0, toqueListener: null };
export const SchedulableTriggerInputTypes = { DATE: 'date' };
export const AndroidImportance = { HIGH: 4, DEFAULT: 3 };
export const __agendadas = agendadas;
export const getPermissionsAsync = async () => __estado.permissao;
export const requestPermissionsAsync = async () => { __estado.pedidos++; return __estado.permissao; };
export const scheduleNotificationAsync = async ({ content, trigger }) => { const id = `n${++seq}`; agendadas.set(id, { content, trigger }); return id; };
export const cancelScheduledNotificationAsync = async (id) => { agendadas.delete(id); };
export const getAllScheduledNotificationsAsync = async () => [...agendadas.keys()].map((identifier) => ({ identifier }));
export const setNotificationHandler = () => {};
export const setNotificationChannelAsync = async () => {};
export const deleteNotificationChannelAsync = async () => {};
export const addNotificationResponseReceivedListener = (fn) => { __estado.toqueListener = fn; return { remove() { __estado.toqueListener = null; } }; };
export const getLastNotificationResponseAsync = async () => null;
