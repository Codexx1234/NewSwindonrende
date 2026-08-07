import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { sendAppointmentReminders } from "./reminders";
import { getDb } from "./db";
import { sendEmail } from "./_core/email";

vi.mock("./db", () => ({
  getDb: vi.fn(),
}));

vi.mock("./_core/email", () => ({
  sendEmail: vi.fn(),
}));

describe("sendAppointmentReminders", () => {
  let mockConsoleLog: any;
  let mockConsoleError: any;

  beforeEach(() => {
    vi.clearAllMocks();
    mockConsoleLog = vi.spyOn(console, "log").mockImplementation(() => {});
    mockConsoleError = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    mockConsoleLog.mockRestore();
    mockConsoleError.mockRestore();
  });

  it("should handle error in outer try-catch when db.select throws", async () => {
    const error = new Error("Database selection failed");

    // Mock the db object with a chained query builder that throws
    const mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockRejectedValue(error),
    };

    (getDb as any).mockResolvedValue(mockDb);

    // Should not throw, should be caught by outer try-catch
    await sendAppointmentReminders();

    // Verify outer catch caught the error
    expect(mockConsoleError).toHaveBeenCalledWith(
      "[Reminders] Error fetching upcoming appointments:",
      error
    );
  });

  it("should handle error in inner try-catch when sendEmail throws", async () => {
    const emailError = new Error("Email sending failed");
    (sendEmail as any).mockRejectedValue(emailError);

    // Mock db to return one appointment
    const mockApt = {
      id: 1,
      email: "test@example.com",
      fullName: "Test User",
      appointmentDate: new Date(),
      appointmentType: "General",
    };

    const mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue([mockApt]),
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
    };

    (getDb as any).mockResolvedValue(mockDb);

    // Should not throw, should be caught by inner try-catch
    await sendAppointmentReminders();

    // Verify inner catch caught the error
    expect(mockConsoleError).toHaveBeenCalledWith(
      `[Reminders] Failed to send reminder for appointment ${mockApt.id}:`,
      emailError
    );

    // Verify update was not called since sendEmail failed
    expect(mockDb.update).not.toHaveBeenCalled();
  });
});
