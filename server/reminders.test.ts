import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { sendAppointmentReminders } from "./reminders";
import { sendEmail } from "./_core/email";
import * as dbModule from "./db";

// Mock dependencies
vi.mock("./_core/email", () => ({
  sendEmail: vi.fn().mockResolvedValue(true),
}));

// We need to mock getDb to return our mocked db instance
const mockWhere = vi.fn();
const mockFrom = vi.fn(() => ({ where: mockWhere }));
const mockSelect = vi.fn(() => ({ from: mockFrom }));
const mockUpdateSet = vi.fn();
const mockUpdateWhere = vi.fn();
const mockUpdate = vi.fn(() => ({ set: vi.fn(() => ({ where: mockUpdateWhere })) }));

const mockDb = {
  select: mockSelect,
  update: mockUpdate,
};

vi.mock("./db", () => ({
  getDb: vi.fn(),
}));

describe("sendAppointmentReminders", () => {
  let consoleErrorSpy: any;
  let consoleLogSpy: any;

  beforeEach(() => {
    vi.clearAllMocks();
    consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    consoleLogSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    // Default getDb implementation
    vi.mocked(dbModule.getDb).mockReturnValue(mockDb as any);
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    consoleLogSpy.mockRestore();
  });

  it("should process upcoming appointments and send emails", async () => {
    const mockAppointments = [
      {
        id: 1,
        email: "test1@example.com",
        fullName: "Test One",
        appointmentDate: new Date(),
        appointmentType: "consulta",
      },
      {
        id: 2,
        email: "test2@example.com",
        fullName: "Test Two",
        appointmentDate: new Date(),
        appointmentType: "control",
      },
    ];

    mockWhere.mockResolvedValueOnce(mockAppointments);
    mockUpdateWhere.mockResolvedValue(undefined);

    await sendAppointmentReminders();

    expect(mockSelect).toHaveBeenCalled();
    expect(mockFrom).toHaveBeenCalled();
    expect(mockWhere).toHaveBeenCalled();

    expect(sendEmail).toHaveBeenCalledTimes(2);
    expect(sendEmail).toHaveBeenNthCalledWith(1, expect.objectContaining({
      to: "test1@example.com"
    }));
    expect(sendEmail).toHaveBeenNthCalledWith(2, expect.objectContaining({
      to: "test2@example.com"
    }));

    expect(mockUpdate).toHaveBeenCalledTimes(2);
  });

  it("should safely catch and log errors when fetching appointments fails (outer error path)", async () => {
    const testError = new Error("Database connection failed");
    mockWhere.mockRejectedValueOnce(testError);

    // This should not throw an unhandled rejection
    await expect(sendAppointmentReminders()).resolves.not.toThrow();

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "[Reminders] Error fetching upcoming appointments:",
      testError
    );
    expect(sendEmail).not.toHaveBeenCalled();
  });

  it("should safely catch and log errors when sending individual email fails (inner error path)", async () => {
    const mockAppointments = [
      {
        id: 1,
        email: "fail@example.com",
        fullName: "Test Fail",
        appointmentDate: new Date(),
        appointmentType: "consulta",
      },
    ];

    mockWhere.mockResolvedValueOnce(mockAppointments);
    const emailError = new Error("SMTP failed");
    vi.mocked(sendEmail).mockRejectedValueOnce(emailError);

    await expect(sendAppointmentReminders()).resolves.not.toThrow();

    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      "[Reminders] Failed to send reminder for appointment 1:",
      emailError
    );
  });
});
