import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';

interface FooterLink {
  label: string;
  href: string;
}

interface FooterSection {
  title: string;
  links: FooterLink[];
}

interface FooterProps {
  sections?: FooterSection[];
  socialLinks?: React.ReactNode;
  copyright?: string;
}

const DEFAULT_SECTIONS: FooterSection[] = [
  {
    title: 'Discover',
    links: [
      { label: 'Browse Books', href: '/discover' },
      { label: 'Communities', href: '/community' },
      { label: 'Featured', href: '/featured' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'About Us', href: '/about' },
      { label: 'Help Center', href: '/help' },
      { label: 'Privacy Policy', href: '/privacy' },
    ],
  },
  {
    title: 'Connect',
    links: [
      { label: 'Twitter', href: 'https://twitter.com' },
      { label: 'GitHub', href: 'https://github.com' },
      { label: 'Contact', href: '/contact' },
    ],
  },
];

export default function Footer({
  sections = DEFAULT_SECTIONS,
  socialLinks,
  copyright = '© 2024 Libarium. All rights reserved.',
}: FooterProps) {
  const defaultSocialLinks = (
    <div style={{ display: 'flex', gap: '16px' }}>
      <a
        href="https://twitter.com"
        style={{
          color: 'var(--text-muted)',
          fontSize: '14px',
          textDecoration: 'none',
          transition: 'color var(--transition-fast)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--text-primary)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-muted)';
        }}
      >
        Twitter
      </a>
      <a
        href="https://github.com"
        style={{
          color: 'var(--text-muted)',
          fontSize: '14px',
          textDecoration: 'none',
          transition: 'color var(--transition-fast)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = 'var(--text-primary)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = 'var(--text-muted)';
        }}
      >
        GitHub
      </a>
    </div>
  );

  return (
    <footer
      style={{
        background: 'var(--bg-ivory)',
        borderTop: '1px solid var(--border)',
        padding: '64px 24px 32px',
      }}
    >
      <div
        style={{
          maxWidth: 'var(--container-xl)',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '48px',
            marginBottom: '48px',
          }}
        >
          {/* Logo Section */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  background: 'var(--accent-walnut)',
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <BookOpen size={20} color="var(--bg-ivory)" />
              </div>
              <span
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '18px',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                }}
              >
                Libarium
              </span>
            </div>
            <p
              style={{
                fontSize: '14px',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                marginBottom: '24px',
              }}
            >
              A premium digital reading platform for thoughtful readers.
            </p>
            {socialLinks || defaultSocialLinks}
          </div>

          {/* Link Sections */}
          {sections.map((section, index) => (
            <div key={index}>
              <h4
                style={{
                  fontFamily: "'Playfair Display', Georgia, serif",
                  fontSize: '16px',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginBottom: '16px',
                }}
              >
                {section.title}
              </h4>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                }}
              >
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link
                      href={link.href}
                      style={{
                        textDecoration: 'none',
                        color: 'var(--text-secondary)',
                        fontSize: '14px',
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
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Copyright */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: '32px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontSize: '14px',
              color: 'var(--text-muted)',
              margin: 0,
            }}
          >
            {copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}
