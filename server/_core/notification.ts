/**
 * Notificaciones al owner - reemplaza servicio de Manus.
 * Actualmente registra en consola. Se puede extender para enviar email al admin.
 */

export type NotificationPayload = {
  title: string;
  content: string;
};

export async function notifyOwner(payload: NotificationPayload): Promise<boolean> {
  // Loguear en consola (se puede extender para enviar email)
  console.log(`[Notificación] ${payload.title}: ${payload.content}`);
  return true;
}
