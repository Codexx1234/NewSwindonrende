import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { sendAppointmentReminders } from './reminders';
import { getDb } from './db';
import { sendEmail } from './_core/email';

// Mock dependencies
vi.mock('./db', () => ({
  getDb: vi.fn(),
}));

vi.mock('./_core/email', () => ({
  sendEmail: vi.fn(),
}));

vi.mock('../drizzle/schema', () => ({
  appointments: {
    status: 'status',
    reminderSent: 'reminderSent',
    appointmentDate: 'appointmentDate',
    id: 'id',
  },
}));

// We mock drizzle-orm just to return dummy objects, so where() doesn't fail if we check args
vi.mock('drizzle-orm', () => ({
  eq: vi.fn(),
  and: vi.fn(),
  lte: vi.fn(),
  gte: vi.fn(),
  isNull: vi.fn(),
  or: vi.fn(),
}));

describe('sendAppointmentReminders', () => {
  let mockDb: any;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T10:00:00.000Z'));

    // Setup mock DB chain
    mockDb = {
      select: vi.fn().mockReturnThis(),
      from: vi.fn().mockReturnThis(),
      where: vi.fn().mockResolvedValue([]),
      update: vi.fn().mockReturnThis(),
      set: vi.fn().mockReturnThis(),
    };
    // update chain: update().set().where()
    // select chain: select().from().where()
    // we can override where to return different things for select vs update

    const mockSelectWhere = vi.fn().mockResolvedValue([]);
    const mockUpdateWhere = vi.fn().mockResolvedValue([]);

    mockDb.select = vi.fn(() => ({
      from: vi.fn(() => ({
        where: mockSelectWhere,
      }))
    }));

    mockDb.update = vi.fn(() => ({
      set: vi.fn(() => ({
        where: mockUpdateWhere,
      }))
    }));

    // Expose these for tests to modify/assert
    mockDb.mockSelectWhere = mockSelectWhere;
    mockDb.mockUpdateWhere = mockUpdateWhere;

    (getDb as any).mockResolvedValue(mockDb);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return early if db is not available', async () => {
    (getDb as any).mockResolvedValue(null);
    await sendAppointmentReminders();
    expect(mockDb.select).not.toHaveBeenCalled();
  });

  it('should not send emails if no upcoming appointments are found', async () => {
    mockDb.mockSelectWhere.mockResolvedValue([]);

    await sendAppointmentReminders();

    expect(mockDb.select).toHaveBeenCalled();
    expect(sendEmail).not.toHaveBeenCalled();
    expect(mockDb.update).not.toHaveBeenCalled();
  });

  it('should send emails and update db for upcoming appointments', async () => {
    const appointmentDate = new Date('2024-01-02T10:00:00.000Z');
    const mockAppointments = [
      {
        id: 1,
        email: 'test@example.com',
        fullName: 'Test User',
        appointmentDate,
        appointmentType: 'Consultation',
      }
    ];
    mockDb.mockSelectWhere.mockResolvedValue(mockAppointments);
    (sendEmail as any).mockResolvedValue(true);

    await sendAppointmentReminders();

    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'test@example.com',
      template: 'appointment-confirmation',
    }));

    expect(mockDb.update).toHaveBeenCalledTimes(1);
    expect(mockDb.mockUpdateWhere).toHaveBeenCalledTimes(1);
  });

  it('should handle database query errors gracefully', async () => {
    const error = new Error('Database connection failed');
    mockDb.mockSelectWhere.mockRejectedValue(error);

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await sendAppointmentReminders();

    expect(consoleSpy).toHaveBeenCalledWith(
      "[Reminders] Error fetching upcoming appointments:",
      error
    );
    expect(sendEmail).not.toHaveBeenCalled();

    consoleSpy.mockRestore();
  });

  it('should handle email sending errors and not update db for that appointment', async () => {
    const appointmentDate = new Date('2024-01-02T10:00:00.000Z');
    const mockAppointments = [
      {
        id: 1,
        email: 'fail@example.com',
        fullName: 'Fail User',
        appointmentDate,
        appointmentType: 'Consultation',
      },
      {
        id: 2,
        email: 'success@example.com',
        fullName: 'Success User',
        appointmentDate,
        appointmentType: 'Follow-up',
      }
    ];
    mockDb.mockSelectWhere.mockResolvedValue(mockAppointments);

    // Fail first email, succeed second
    (sendEmail as any)
      .mockRejectedValueOnce(new Error('SMTP error'))
      .mockResolvedValueOnce(true);

    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    await sendAppointmentReminders();

    expect(sendEmail).toHaveBeenCalledTimes(2);
    // Only the successful one should trigger an update
    expect(mockDb.update).toHaveBeenCalledTimes(1);

    expect(consoleSpy).toHaveBeenCalledWith(
      "[Reminders] Failed to send reminder for appointment 1:",
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });
});
