import type { Metadata } from 'next';
import { Geist_Mono, Poppins } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

const _geistMono = Geist_Mono({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Let Me Go - Find & List Parking Spaces',
  description: 'Find nearby parking spots or list your own parking space and earn money',
  keywords: 'parking, find parking, list parking, earn money',
  robots: 'index, follow',
  openGraph: {
    title: 'Let Me Go - Find & List Parking Spaces',
    description: 'Find nearby parking spots or list your own parking space',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#31C5F4" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
      </head>
      <body className={`${poppins.variable} font-sans antialiased`}>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
