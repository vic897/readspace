"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import Button from './Button';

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
];

export default function Navbar({
  logo,
  links = DEFAULT_LINKS,
  ctaButtons,
  variant = 'landing',
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const defaultLogo = (
    <Link href="/" style={{ textDecoration: 'none', display: 'flex', 
 alignItems: 'center', gap: '12px' }}>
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
        }}>Libarium</p>
      </div>
    </Link>
  );

  const defaultCTA = (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
      <Button variant="ghost" size="sm">Sign In</Button>
      <Button variant="primary" size="sm">Get Started</Button>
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
          display: 'none',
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
        <div className="desktop-cta" style={{
          display: 'none',
        }}>
          {ctaButtons || defaultCTA}
        </div>

        {/* Mobile Menu Button */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'block',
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
      <style>{`
        @media (min-width: 768px) {
          .desktop-nav {
            display: flex !important;
          }
          .desktop-cta {
            display: block !important;
          }
          .mobile-menu-btn {
            display: none !important;
          }
        }
        @media (max-width: 767px) {
          .mobile-menu {
            display: block !important;
          }
        }
        @media (min-width: 768px) {
          .mobile-menu {
            display: none !important;
          }
        }
      `}</style>
    </nav>
  );
}
