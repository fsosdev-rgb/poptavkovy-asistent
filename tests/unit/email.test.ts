import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ createTransport: vi.fn(), sendMail: vi.fn(), close: vi.fn() }));
vi.mock('nodemailer', () => ({ default: { createTransport: mocks.createTransport } }));
import { deliverMail } from '@/lib/mail-delivery';
import { emailContent } from '@/lib/email-content';
beforeEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
describe('E-mailový adaptér', () => {
  it('v demu nikdy nevytváří SMTP transport', async () => {
    vi.stubEnv('EMAIL_MODE', 'demo');
    expect(await deliverMail({ recipient: 'a@example.test', subject: 'Test', body: 'Test' })).toBe(
      'DEMO',
    );
    expect(mocks.createTransport).not.toHaveBeenCalled();
  });
  it('v SMTP režimu používá nakonfigurovaný transport a uzavře jej', async () => {
    for (const [key, value] of Object.entries({
      EMAIL_MODE: 'smtp',
      SMTP_HOST: 'smtp.example.test',
      SMTP_PORT: '587',
      SMTP_SECURE: 'false',
      SMTP_USER: 'test',
      SMTP_PASSWORD: 'test-only',
      SMTP_FROM: 'sender@example.test',
    }))
      vi.stubEnv(key, value);
    mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail, close: mocks.close });
    expect(await deliverMail({ recipient: 'a@example.test', subject: 'Test', body: 'Tělo' })).toBe(
      'SENT',
    );
    expect(mocks.createTransport).toHaveBeenCalledWith(
      expect.objectContaining({
        requireTLS: true,
        disableFileAccess: true,
        disableUrlAccess: true,
      }),
    );
    expect(mocks.close).toHaveBeenCalled();
  });
  it('připravuje dvě rozdílné textové zprávy', () => {
    const inquiry = {
      id: 'id',
      name: '<script>test</script>',
      email: 'x@example.test',
      phone: null,
      jobType: 'Kuchyně',
      description: 'Dřevěná kuchyňská linka',
    };
    const customer = emailContent(inquiry, 'CUSTOMER');
    const owner = emailContent(inquiry, 'OWNER');
    expect(customer.body).toContain(inquiry.description);
    expect(owner.body).toContain('/admin/poptavky/id');
    expect(customer.subject).not.toBe(owner.subject);
  });
});
