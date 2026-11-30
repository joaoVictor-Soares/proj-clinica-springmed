export const hasHardwareAsync = async () => globalThis.__sensor ?? true;
export const isEnrolledAsync = async () => globalThis.__cadastrada ?? true;
export const authenticateAsync = async () => globalThis.__authResultado ?? { success: true };
