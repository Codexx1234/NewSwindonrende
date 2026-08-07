import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { sendAppointmentReminders } from "./reminders";
import { sendEmail } from "./_core/email";
import { getDb } from "./db";

// Mock the email module
vi.mock("./_core/email", () => ({
  sendEmail: vi.fn(),
}));

// Mock the db module
vi.mock("./db", () => {
  const updateWhereMock = vi.fn();
  const selectWhereMock = vi.fn();
  const mockDb = {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: selectWhereMock,
    update: vi.fn().mockReturnThis(),
    set: vi.fn().mockReturnThis(),
  };
  // Drizzle methods chain update -> set -> where
  mockDb.set.mockReturnValue({ where: updateWhereMock });

  return {
    getDb: vi.fn(() => mockDb),
  };
});

describe("sendAppointmentReminders", () => {
  let mockDb: any;
  let consoleLogSpy: any;
  let consoleErrorSpy: any;

  beforeEach(async () => {
    vi.clearAllMocks();

    mockDb = await getDb();

    // Silence console output for tests, but track it
    consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it("should process all appointments when sendEmail succeeds (happy path)", async () => {
    const mockAppointments = [
      { id: 1, email: "test1@example.com", fullName: "User 1", appointmentDate: new Date(), appointmentType: "Consultation" },
      { id: 2, email: "test2@example.com", fullName: "User 2", appointmentDate: new Date(), appointmentType: "Checkup" },
    ];

    mockDb.where.mockResolvedValueOnce(mockAppointments);
    (sendEmail as any).mockResolvedValue(true);

    await sendAppointmentReminders();

    expect(mockDb.select).toHaveBeenCalled();
    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(mockDb.update).toHaveBeenCalledTimes(2);

    // Access the chained 'where' from 'set'
    const updateWhereMock = mockDb.set().where;
    expect(updateWhereMock).toHaveBeenCalledTimes(2);

    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining("Sent reminder to test1@example.com"));
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining("Sent reminder to test2@example.com"));
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it("should continue processing if sendEmail fails for one appointment (error path)", async () => {
    const mockAppointments = [
      { id: 1, email: "test1@example.com", fullName: "User 1", appointmentDate: new Date(), appointmentType: "Consultation" },
      { id: 2, email: "test2@example.com", fullName: "User 2", appointmentDate: new Date(), appointmentType: "Checkup" },
      { id: 3, email: "test3@example.com", fullName: "User 3", appointmentDate: new Date(), appointmentType: "Review" },
    ];

    mockDb.where.mockResolvedValueOnce(mockAppointments);

    // Make sendEmail fail for the second appointment
    (sendEmail as any).mockImplementation((opts: any) => {
      if (opts.to === "test2@example.com") {
        return Promise.reject(new Error("SMTP Error"));
      }
      return Promise.resolve(true);
    });

    await sendAppointmentReminders();

    expect(mockDb.select).toHaveBeenCalled();
    expect(sendEmail).toHaveBeenCalledTimes(3);

    // Should update DB only for the successful ones
    expect(mockDb.update).toHaveBeenCalledTimes(2);

    const updateWhereMock = mockDb.set().where;
    expect(updateWhereMock).toHaveBeenCalledTimes(2);

    // Should log the error
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      expect.stringContaining("Failed to send reminder for appointment 2"),
      expect.any(Error)
    );

    // Should have continued and processed the third appointment
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining("Sent reminder to test3@example.com"));
  });
});
