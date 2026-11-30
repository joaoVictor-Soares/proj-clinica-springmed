// src/services/biometria.js
// Único ponto de contato com o módulo de biometria. Telas nunca importam expo-local-authentication.
// Devolve resultados simples: a tela decide o texto, este arquivo decide o que aconteceu.
import * as LocalAuthentication from 'expo-local-authentication';

// Dispositivo tem sensor E há digital/rosto cadastrado. Sem as duas coisas, a opção não é oferecida.
export async function biometriaDisponivel() {
  try {
    const temSensor = await LocalAuthentication.hasHardwareAsync();
    const temCadastro = await LocalAuthentication.isEnrolledAsync();
    return temSensor && temCadastro;
  } catch (e) {
    return false;
  }
}

// Resultado: { ok: true } ou { ok: false, motivo: 'cancelada' | 'bloqueada' | 'falhou' | 'indisponivel' }
export async function autenticarComBiometria(mensagem) {
  try {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: mensagem, cancelLabel: 'Usar senha' });
    if (r.success) return { ok: true };
    if (r.error === 'user_cancel' || r.error === 'system_cancel' || r.error === 'app_cancel') return { ok: false, motivo: 'cancelada' };
    if (r.error === 'lockout') return { ok: false, motivo: 'bloqueada' };
    return { ok: false, motivo: 'falhou' };
  } catch (e) {
    return { ok: false, motivo: 'indisponivel' };
  }
}
