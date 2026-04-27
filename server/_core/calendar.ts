/**
 * Google Calendar - deshabilitado por defecto.
 * Para habilitarlo, agregá GOOGLE_CLIENT_EMAIL y GOOGLE_PRIVATE_KEY al .env
 * y descomentá la integración con la librería 'googleapis'.
 */
import * as db from '../db';

export class CalendarService {
  static async createEvent(_appointmentId: number, _details: {
    summary: string;
    description?: string;
    startTime: Date;
    endTime: Date;
    attendeeEmail: string;
  }): Promise<string | null> {
    // Google Calendar no configurado - sin efecto
    return null;
  }

  static async deleteEvent(_eventId: string): Promise<boolean> {
    return false;
  }

  static async isConfigured(): Promise<boolean> {
    return false;
  }
}
