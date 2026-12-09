import type { Metadata } from 'next';
import { GeistSans } from 'geist/font/sans';
import { Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import '@/styles/globals.css';
import { AuthProvider } from '@/lib/auth/AuthContext';
import { ToastProvider } from '@/contexts/ToastContext';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'VeriVox | Open Voice Anti-Spoofing Research & Real-Time Forensics',
  description:
    'Verify every voice in real time. Switch between our trained 759K-parameter 0.497% EER AASIST-X research model and pretrained Wav2Vec2 + 16 kHz glottal DSP with 8-window LIME attribution.',
  keywords: [
    'deepfake audio detection',
    'AASIST-X',
    'voice anti-spoofing',
    'LIME audio forensics',
    'ASVspoof 2019 LA',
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
      className={`${GeistSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-[var(--vvx-bg)] text-[var(--vvx-text)] antialiased selection:bg-[var(--vvx-crimson)] selection:text-white">
        <AuthProvider>
          <ToastProvider>{children}</ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
