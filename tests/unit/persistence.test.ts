import { beforeEach, describe, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  findUnique: vi.fn(),
  findUniqueOrThrow: vi.fn(),
  update: vi.fn(),
  deliver: vi.fn(),
}));
vi.mock('@/lib/db', () => ({
  db: {
    inquiry: {
      create: mocks.create,
      findUnique: mocks.findUnique,
      findUniqueOrThrow: mocks.findUniqueOrThrow,
    },
    emailMessage: { update: mocks.update },
  },
}));
vi.mock('@/lib/mail-delivery', () => ({ deliverMail: mocks.deliver }));
import { acceptInquiry, prepareAndDeliver } from '@/lib/inquiries';
const input = {
  name: 'Jan Novák',
  companyName: '',
  requestedDate: '',
  email: 'jan@example.test',
  phone: '',
  jobType: 'Kuchyně' as const,
  description: 'Kuchyňská linka na míru',
  privacy: true as const,
  website: '',
  submissionKey: '15e47f59-1088-4710-88ba-c1ae28a448c7',
};
beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
describe('Trvalé uložení a e-mailový outbox', () => {
  it('ukládá poptávku a oba outbox záznamy v atomické nested create operaci', async () => {
    mocks.create.mockResolvedValue({ id: 'saved-id' });
    expect(await acceptInquiry(input)).toBe('saved-id');
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          title: null,
          emails: {
            create: [
              expect.objectContaining({ kind: 'CUSTOMER' }),
              expect.objectContaining({ kind: 'OWNER' }),
            ],
          },
        }),
      }),
    );
    expect(mocks.deliver).not.toHaveBeenCalled();
  });
  it('duplicita nevyvolá nové odesílání', async () => {
    mocks.create.mockRejectedValue({ code: 'P2002' });
    mocks.findUnique.mockResolvedValue({ id: 'existing' });
    expect(await acceptInquiry(input)).toBeNull();
  });
  it('ukládá fotografie atomicky se zprávou a e-maily', async () => {
    mocks.create.mockResolvedValue({ id: 'saved-id' });
    const photos = [{ data: new Uint8Array([1, 2]), width: 10, height: 20, position: 0 }];
    await acceptInquiry(input, photos);
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ photos: { create: photos }, emails: expect.any(Object) }),
      }),
    );
  });
  it('ukládá firemní pole, PDF i první událost atomicky', async () => {
    mocks.create.mockResolvedValue({ id: 'saved-id' });
    const documents = [{ data: new Uint8Array([1, 2]), name: 'vykres.pdf', size: 2 }];
    await acceptInquiry(
      {
        ...input,
        companyName: 'Dílna Test',
        title: 'Kryt motoru',
        quantity: 20,
        requestedDate: '2027-01-12',
      },
      [],
      documents,
    );
    expect(mocks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          companyName: 'Dílna Test',
          title: 'Kryt motoru',
          quantity: 20,
          requestedDate: '2027-01-12',
          documents: { create: documents },
          events: { create: { message: 'Poptávka byla přijata.' } },
        }),
      }),
    );
  });
  it('SMTP chyba nemění uloženou poptávku a nezastaví přípravu druhého e-mailu', async () => {
    mocks.findUniqueOrThrow.mockResolvedValue({
      id: 'saved-id',
      ...input,
      emails: [
        { id: 'mail1', kind: 'CUSTOMER', recipient: input.email, status: 'PENDING' },
        { id: 'mail2', kind: 'OWNER', recipient: 'owner@example.test', status: 'PENDING' },
      ],
    });
    mocks.deliver
      .mockRejectedValueOnce(new Error('SMTP unavailable'))
      .mockResolvedValueOnce('DEMO');
    await expect(prepareAndDeliver('saved-id')).resolves.toBeUndefined();
    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: 'mail1' },
      data: { status: 'FAILED', errorCode: 'PREPARATION_OR_DELIVERY_FAILED' },
    });
    expect(mocks.update).toHaveBeenCalledWith({
      where: { id: 'mail2' },
      data: { status: 'DEMO', sentAt: null, errorCode: null },
    });
    expect(mocks.deliver).toHaveBeenCalledTimes(2);
    expect(mocks.create).not.toHaveBeenCalled();
  });
  it('pád fronty nepropaguje výjimku do již přijaté poptávky', async () => {
    mocks.findUniqueOrThrow.mockRejectedValue(new Error('DB temporarily unavailable'));
    await expect(prepareAndDeliver('saved-id')).resolves.toBeUndefined();
  });
});
