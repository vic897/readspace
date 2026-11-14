"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X, User } from 'lucide-react';
import Button from './Button';
import { useAuthStore } from '@/store';
import AuthModal from '@/components/AuthModal';

interface NavLink {
  label: string;
  href: string;
}

interface NavbarProps {
  logo?: React.ReactNode;
  links?: NavLink[];
  ctaButtons?: React.ReactNode;
  variant?: 'landing' | 'app';
}

const DEFAULT_LINKS: NavLink[] = [
  { label: 'Discover', href: '/discover' },
  { label: 'Community', href: '/community' },
  { label: 'Library', href: '/library' },
  { label: 'AI Assistant', href: '/chat' },
];

export default function Navbar({
  logo,
  links = DEFAULT_LINKS,
  ctaButtons,
  variant = 'landing',
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    document.cookie = "drp_token=; path=/; max-age=0";
  };

  const defaultLogo = (
    <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
      <div style={{
        width: '40px',
        height: '40px',
        background: 'var(--accent-walnut)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <span style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '20px',
          fontWeight: 700,
          color: 'var(--bg-ivory)',
        }}>L</span>
      </div>
      <div>
        <p style={{
          fontFamily: "'Playfair Display', Georgia, serif",
          fontSize: '18px',
          fontWeight: 700,
          color: 'var(--text-primary)',
          lineHeight: 1.2,
          margin: 0,
        }}>Liberium</p>
      </div>
    </Link>
  );

  const defaultCTA = isAuthenticated ? (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <span style={{ fontSize: '13px', color: 'var(--text-secondary)', fontWeight: 500 }}>
        {user?.name ? `Hello, ${user.name.split(' ')[0]}` : 'Reader'}
      </span>
      <Button variant="outline" size="sm" onClick={handleLogout}>
        Sign Out
      </Button>
    </div>
  ) : (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setAuthMode('login');
          setAuthModalOpen(true);
        }}
      >
        Sign In
      </Button>
      <Button
        variant="primary"
        size="sm"
        onClick={() => {
          setAuthMode('register');
          setAuthModalOpen(true);
        }}
      >
        Get Started
      </Button>
    </div>
  );

  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      background: 'var(--bg-ivory)',
      borderBottom: '1px solid var(--border)',
      padding: '16px 24px',
    }}>
      <div style={{
        maxWidth: 'var(--container-xl)',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        {/* Logo */}
        <div style={{ flexShrink: 0 }}>
          {logo || defaultLogo}
        </div>

        {/* Desktop Navigation */}
        <div className="desktop-nav" style={{
          alignItems: 'center',
          gap: '32px',
        }}>
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              style={{
                textDecoration: 'none',
                color: 'var(--text-secondary)',
                fontSize: 'var(--font-sm)',
                fontWeight: 'var(--font-medium)',
                transition: 'color var(--transition-fast)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--text-primary)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop CTA */}
        <div className="desktop-cta">
          {ctaButtons || defaultCTA}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '8px',
          }}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} color="var(--text-primary)" /> : <Menu size={24} color="var(--text-primary)" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu" style={{
          display: 'block',
          background: 'var(--bg-ivory)',
          borderBottom: '1px solid var(--border)',
          padding: '16px 24px',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                style={{
                  textDecoration: 'none',
                  color: 'var(--text-secondary)',
                  fontSize: 'var(--font-base)',
                  fontWeight: 'var(--font-medium)',
                  padding: '8px 0',
                }}
              >
                {link.label}
              </Link>
            ))}
            <div style={{ paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
              {ctaButtons || defaultCTA}
            </div>
          </div>
        </div>
      )}

      {/* Embedded Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />
    </nav>
  );
}
