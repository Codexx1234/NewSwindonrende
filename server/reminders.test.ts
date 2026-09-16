import { beforeEach, describe, expect, it, vi } from "vitest";
import { sendEmail } from "./_core/email";
import { getDb } from "./db";
import { sendAppointmentReminders } from "./reminders";

vi.mock("./db", () => ({
  getDb: vi.fn(),
}));

vi.mock("./_core/email", () => ({
  sendEmail: vi.fn(),
}));

vi.mock("./_core/logger", () => ({
  logger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  },
  serializeError: vi.fn(error => ({
    message: error instanceof Error ? error.message : String(error),
  })),
}));

const mockedGetDb = vi.mocked(getDb);
const mockedSendEmail = vi.mocked(sendEmail);

function appointment() {
  return {
    id: 1,
    email: "test@example.com",
    fullName: "Test User",
    appointmentDate: new Date("2026-09-17T15:00:00.000Z"),
    appointmentType: "consulta_general" as const,
  };
}

function mockDatabase(rows: ReturnType<typeof appointment>[]) {
  const where = vi.fn().mockResolvedValue(rows);
  const updateWhere = vi.fn().mockResolvedValue(undefined);
  const set = vi.fn().mockReturnValue({ where: updateWhere });
  const update = vi.fn().mockReturnValue({ set });
  const db = {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({ where }),
    }),
    update,
  };
  mockedGetDb.mockReturnValue(db as unknown as ReturnType<typeof getDb>);
  return { db, update, set, updateWhere };
}

describe("sendAppointmentReminders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not throw when loading reminders fails", async () => {
    const error = new Error("Database selection failed");
    const db = {
      select: vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockRejectedValue(error),
        }),
      }),
    };
    mockedGetDb.mockReturnValue(db as unknown as ReturnType<typeof getDb>);

    await expect(sendAppointmentReminders()).resolves.toBeUndefined();
  });

  it("does not mark a reminder as sent when the provider throws", async () => {
    const { update } = mockDatabase([appointment()]);
    mockedSendEmail.mockRejectedValueOnce(new Error("Email sending failed"));

    await sendAppointmentReminders();

    expect(update).not.toHaveBeenCalled();
  });

  it("does not mark a reminder as sent when the provider rejects delivery", async () => {
    const { update } = mockDatabase([appointment()]);
    mockedSendEmail.mockResolvedValueOnce(null);

    await sendAppointmentReminders();

    expect(update).not.toHaveBeenCalled();
  });

  it("marks the reminder only after successful delivery", async () => {
    const { update, set, updateWhere } = mockDatabase([appointment()]);
    mockedSendEmail.mockResolvedValueOnce({ id: "email-1" });

    await sendAppointmentReminders();

    expect(mockedSendEmail).toHaveBeenCalledOnce();
    expect(update).toHaveBeenCalledOnce();
    expect(set).toHaveBeenCalledWith(
      expect.objectContaining({ reminderSent: true })
    );
    expect(updateWhere).toHaveBeenCalledOnce();
  });
});
