import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {
  title: { default: 'Poptávkový asistent', template: '%s · Poptávkový asistent' },
  description:
    'Od prvního nápadu k hotové zakázce. Jednoduchý příjem a správa poptávek pro řemeslné firmy.',
  robots: { index: false, follow: false },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="cs">
      <body>
        <a className="skip-link" href="#main">
          Přeskočit na obsah
        </a>
        {children}
      </body>
    </html>
  );
}
