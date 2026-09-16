import { and, eq, gte, lt } from "drizzle-orm";
import { appointments } from "../drizzle/schema";
import { sendEmail } from "./_core/email";
import { logger, serializeError } from "./_core/logger";
import { getDb } from "./db";

export async function sendAppointmentReminders() {
  const db = getDb();

  // Pick appointments roughly one day ahead. The two-hour window makes the job
  // tolerant of small scheduler delays without repeatedly selecting old rows.
  const now = new Date();
  const tomorrowStart = new Date(now.getTime() + 23 * 60 * 60 * 1000);
  const tomorrowEnd = new Date(now.getTime() + 25 * 60 * 60 * 1000);

  try {
    const upcomingAppointments = await db
      .select()
      .from(appointments)
      .where(
        and(
          eq(appointments.status, "confirmada"),
          eq(appointments.reminderSent, false),
          gte(appointments.appointmentDate, tomorrowStart),
          lt(appointments.appointmentDate, tomorrowEnd)
        )
      );

    logger.info(
      { count: upcomingAppointments.length },
      "Appointment reminders selected"
    );

    for (const appointment of upcomingAppointments) {
      try {
        const delivery = await sendEmail({
          to: appointment.email,
          subject: "Recordatorio: Tu cita en NewSwindon mañana",
          template: "appointment-confirmation",
          context: {
            fullName: appointment.fullName,
            appointmentDate: appointment.appointmentDate.toLocaleString("es-AR", {
              timeZone: "America/Argentina/Buenos_Aires",
            }),
            appointmentType: appointment.appointmentType,
            isReminder: true,
          },
          idempotencyKey: `appointment-reminder-${appointment.id}`,
        });

        if (!delivery) {
          logger.warn(
            { appointmentId: appointment.id },
            "Appointment reminder was not delivered; leaving it pending"
          );
          continue;
        }

        await db
          .update(appointments)
          .set({ reminderSent: true, updatedAt: new Date() })
          .where(eq(appointments.id, appointment.id));

        logger.info(
          { appointmentId: appointment.id },
          "Appointment reminder delivered"
        );
      } catch (error) {
        logger.error(
          {
            err: serializeError(error),
            appointmentId: appointment.id,
          },
          "Appointment reminder failed"
        );
      }
    }
  } catch (error) {
    logger.error(
      { err: serializeError(error) },
      "Unable to load appointments for reminders"
    );
  }
}
