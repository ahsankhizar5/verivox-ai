import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { AuthProvider } from '@/lib/auth/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VeriVox | Real-Time Voice Security & Deepfake Audio Detection',
  description:
    'Detect AI voice clones, neural TTS fraud, and speaker replays across live calls, KYC onboarding, and mobile apps with Wav2Vec2-XLSR and LIME attribution.',
  keywords: [
    'deepfake audio detection',
    'AI voice clone detector',
    'real-time voice security',
    'LIME audio forensics',
    'VeriVox',
  ],
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-[var(--vvx-bg)] text-[var(--vvx-text)] antialiased selection:bg-[var(--vvx-crimson)] selection:text-white">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
