import {
  Caveat,
  Cormorant_Garamond,
  Fredoka,
  Nunito,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from 'next/font/google';
import { MotionProvider } from '@/components/providers/MotionProvider';
import '@/app/globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-cormorant',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-playfair',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-caveat',
  display: 'swap',
});

const fredoka = Fredoka({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-fredoka',
  display: 'swap',
});

const nunito = Nunito({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-nunito',
  display: 'swap',
});

function getMetadataBase() {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL || '').trim();
  if (configured) {
    return new URL(configured);
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return new URL(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  if (process.env.VERCEL_URL) {
    return new URL(`https://${process.env.VERCEL_URL}`);
  }
  return new URL('http://localhost:3000');
}

export const metadata = {
  metadataBase: getMetadataBase(),
  title: 'Momently — Private surprise memory pages',
  description:
    'Create intimate, passcode-protected memory pages for birthdays, anniversaries, weddings, proposals, and celebrations. Share with one private link.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f9f5ef',
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${playfair.variable} ${jakarta.variable} ${caveat.variable} ${fredoka.variable} ${nunito.variable}`}
    >
      <body className="min-h-dvh antialiased">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
