'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/AuthContext';
import {
  Menu,
  X,
  User,
  LogOut,
  ShieldCheck,
  Smartphone,
  Puzzle,
} from 'lucide-react';

export const BrandLogo: React.FC<{ darkText?: boolean }> = () => (
  <span className="inline-flex items-center gap-2.5">
    <span className="w-8 h-8 rounded-lg bg-[var(--vvx-crimson)] flex items-center justify-center shadow-sm">
      <ShieldCheck className="w-4 h-4 text-white stroke-[2.4]" />
    </span>
    <span className="text-lg font-bold tracking-tight text-[var(--vvx-text)]">
      VeriVox
    </span>
  </span>
);

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { href: '/#live-scanner', label: 'Scanner' },
    { href: '/#channels', label: 'Architecture' },
    { href: '/enterprise', label: 'REST API' },
    { href: '/#deployments', label: 'Deployments' },
    { href: '/research', label: 'Research' },
    { href: '/extension', label: 'Extension' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-[var(--vvx-bg)]/90 backdrop-blur-md border-b border-[var(--vvx-border)]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center">
            <BrandLogo />
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-[var(--vvx-muted)] hover:text-[var(--vvx-text)] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="/VeriVox-Native-v2.2.apk"
              download="VeriVox-Native-v2.2.apk"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[var(--vvx-raised)] hover:bg-[#191a22] border border-[var(--vvx-border-strong)] text-xs font-medium text-[var(--vvx-muted)] hover:text-[var(--vvx-text)] transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
              <span>Android v2.2</span>
            </a>

            {isAuthenticated ? (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-[var(--vvx-text)] hover:bg-[var(--vvx-raised)] transition-colors"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>{user?.firstName || 'Console'}</span>
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--vvx-border-strong)] bg-[var(--vvx-surface)] hover:bg-[var(--vvx-raised)] text-xs font-semibold text-[var(--vvx-text)] transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3 py-2 text-sm font-medium text-[var(--vvx-muted)] hover:text-[var(--vvx-text)] transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/#live-scanner"
                  className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-[var(--vvx-crimson)] hover:bg-[var(--vvx-crimson-hover)] text-white text-xs sm:text-sm font-semibold transition-colors"
                >
                  Launch Scanner
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-[var(--vvx-muted)] hover:text-[var(--vvx-text)] hover:bg-[var(--vvx-raised)] transition-colors"
              aria-label="Toggle navigation"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-[var(--vvx-border)] space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[var(--vvx-muted)] hover:text-[var(--vvx-text)] hover:bg-[var(--vvx-raised)] transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex flex-wrap gap-2 px-3">
              <a
                href="/VeriVox-Native-v2.2.apk"
                download="VeriVox-Native-v2.2.apk"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs font-medium text-[var(--vvx-text)]"
              >
                <Smartphone className="w-3.5 h-3.5 text-[var(--vvx-coral)]" />
                <span>Android APK (2.4 MB)</span>
              </a>
              <Link
                href="/extension"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--vvx-raised)] border border-[var(--vvx-border-strong)] text-xs font-medium text-[var(--vvx-text)]"
              >
                <Puzzle className="w-3.5 h-3.5 text-[var(--vvx-green)]" />
                <span>Chrome Shield</span>
              </Link>
            </div>
            <div className="pt-3 border-t border-[var(--vvx-border)] flex gap-2 px-3">
              {isAuthenticated ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-full bg-[var(--vvx-crimson)] text-white text-xs font-semibold"
                  >
                    Open Console
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex-1 py-2.5 rounded-full border border-[var(--vvx-border-strong)] text-xs font-semibold text-[var(--vvx-text)]"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-full border border-[var(--vvx-border-strong)] text-xs font-semibold text-[var(--vvx-text)]"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/#live-scanner"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-full bg-[var(--vvx-crimson)] text-white text-xs font-semibold"
                  >
                    Launch Scanner
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
