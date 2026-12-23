import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '@/app/globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { LanguageProvider } from '@/lib/language-context';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileNav } from '@/components/layout/MobileNav';
import { APP_CONFIG } from '@/lib/constants';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#dc2626',
};

export const metadata: Metadata = {
  title: {
    default: APP_CONFIG.fullTitle,
    template: `%s | ${APP_CONFIG.name}`
  },
  description: APP_CONFIG.description,
  keywords: ['blood donor', 'blood request', 'blood donation', 'voluntary blood donor', 'rakhtdaan', 'blood connect', 'emergency blood'],
  authors: [{ name: 'RakhtDaan Community' }],
  creator: 'RakhtDaan Community',
  metadataBase: new URL('https://rakhtdaan.org'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://rakhtdaan.org',
    title: APP_CONFIG.fullTitle,
    description: APP_CONFIG.description,
    siteName: APP_CONFIG.name,
  },
  twitter: {
    card: 'summary_large_image',
    title: APP_CONFIG.fullTitle,
    description: APP_CONFIG.description,
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head />
      <body className="min-h-screen overflow-x-clip bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col font-sans antialiased selection:bg-red-500 selection:text-white transition-colors duration-200">
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('raktdaan_theme');
                  var theme = saved ? JSON.parse(saved) : 'light';
                  var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                  if (isDark) {
                    document.documentElement.classList.add('dark');
                    document.documentElement.setAttribute('data-theme', 'dark');
                  } else {
                    document.documentElement.classList.remove('dark');
                    document.documentElement.setAttribute('data-theme', 'light');
                  }
                } catch (e) {}
              })();
            `
          }}
        />
        <LanguageProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1 pb-24 md:pb-0 w-full overflow-x-hidden">
              {children}
            </main>
            <Footer />
            <MobileNav />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
