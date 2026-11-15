import { getConfig } from './config';
export function emailContent(
  inquiry: {
    id: string;
    companyName?: string;
    quantity?: number | null;
    requestedDate?: string | null;
    name: string;
    jobType: string;
    title?: string | null;
    description: string;
    email: string;
    phone: string | null;
  },
  kind: 'CUSTOMER' | 'OWNER',
) {
  const config = getConfig();
  const business = [
    inquiry.title ? `Název zakázky: ${inquiry.title}` : '',
    inquiry.companyName ? `Firma: ${inquiry.companyName}` : '',
    inquiry.quantity ? `Počet kusů: ${inquiry.quantity}` : '',
    inquiry.requestedDate ? `Požadovaný termín: ${inquiry.requestedDate}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  if (kind === 'CUSTOMER')
    return {
      subject: `${config.COMPANY_NAME}: vaši poptávku jsme přijali`,
      body: `Dobrý den, ${inquiry.name},\n\nděkujeme za vaši poptávku na téma „${inquiry.jobType}“. V pořádku jsme ji přijali.\n\n${config.RESPONSE_TEXT}\n\nVaše zpráva:\n${inquiry.description}${business ? `\n\n${business}` : ''}\n\nČíslo poptávky: ${inquiry.id}\n\nS pozdravem\n${config.COMPANY_NAME}\n${config.COMPANY_EMAIL}`,
    };
  return {
    subject: `Nová poptávka: ${inquiry.jobType}`,
    body: `Přišla nová poptávka.\n\nJméno: ${inquiry.name}\nE-mail: ${inquiry.email}\nTelefon: ${inquiry.phone || 'Neuveden'}\nTyp zakázky: ${inquiry.jobType}${business ? `\n${business}` : ''}\n\n${inquiry.description}\n\nDetail: ${config.APP_URL}/admin/poptavky/${inquiry.id}`,
  };
}
