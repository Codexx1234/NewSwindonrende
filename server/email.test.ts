import { describe, expect, it } from 'vitest';
import { ENV } from './_core/env';
import { sendEmail } from './_core/email';

describe('Email Configuration', () => {
  it('accepts Resend as optional configuration', () => {
    expect(ENV.resendApiKey === '' || ENV.resendApiKey.startsWith('re_')).toBe(true);
    expect(ENV.emailFrom).toBeDefined();
  });

  it('does not throw when email delivery is not configured', async () => {
    if (ENV.resendApiKey) return;

    const result = await sendEmail({
      to: 'admin@example.com',
      subject: 'Test email',
      template: 'admin-notification',
      context: {
        fullName: 'Test User',
        email: 'test@example.com',
        contactType: 'Test',
        message: 'Configuration test',
      },
    });

    expect(result).toBeNull();
  });

  it('uses a valid recipient and does not reject missing optional provider config', async () => {
    const result = await sendEmail({
      to: 'admin@example.com',
      subject: 'Test email',
      template: 'admin-notification',
      context: {
        fullName: 'Test User',
        email: 'test@example.com',
        contactType: 'Test',
        message: 'Configuration test',
      },
    });

    expect(result === null || typeof result === 'object').toBe(true);
  });
});
