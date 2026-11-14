"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/store";
import {
  BookOpen,
  Search,
  Library,
  Bot,
  Users,
  LogOut,
  User,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  onAuthClick: () => void;
}

const NAV_ITEMS = [
  { href: "/", label: "Discover", icon: Search },
  { href: "/library", label: "My Library", icon: Library },
  { href: "/chat", label: "AI Assistant", icon: Bot },
  { href: "/community", label: "Community", icon: Users },
];

export default function Sidebar({ onAuthClick }: SidebarProps) {
  const pathname = usePathname();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    document.cookie = "drp_token=; path=/; max-age=0";
  };

  return (
    <aside
      style={{
        width: 240,
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-surface)",
        borderRight: "1px solid var(--border)",
        padding: "20px 12px",
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <Link
        href="/"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "10px 10px 20px",
          textDecoration: "none",
          borderBottom: "1px solid var(--border)",
          marginBottom: 12,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            background: "var(--accent-walnut)",
            borderRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <BookOpen size={20} color="var(--bg-ivory)" />
        </div>
        <div>
          <p style={{ fontWeight: 800, fontSize: 14, color: "var(--text-primary)", lineHeight: 1.2 }}>
            Liberium
          </p>
          <p style={{ fontSize: 10, color: "var(--text-muted)", letterSpacing: "0.5px", textTransform: "uppercase" }}>
            Reading Sanctuary
          </p>
        </div>
      </Link>

      {/* Nav */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}>
        <p
          style={{
            fontSize: 10,
            fontWeight: 700,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "1px",
            padding: "8px 14px 4px",
          }}
        >
          Navigation
        </p>
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`nav-link${active ? " active" : ""}`}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* AI Badge */}
      <div
        style={{
          background: "linear-gradient(135deg, rgba(124,58,237,0.15) 0%, rgba(37,99,235,0.15) 100%)",
          border: "1px solid rgba(124,58,237,0.2)",
          borderRadius: 12,
          padding: "12px 14px",
          marginBottom: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <Sparkles size={14} color="var(--brand-purple-light)" />
          <span style={{ fontSize: 12, fontWeight: 700, color: "var(--brand-purple-light)" }}>
            AI Powered
          </span>
        </div>
        <p style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.5 }}>
          Ask anything about books — summaries, recommendations, analysis.
        </p>
      </div>

      {/* User section */}
      <div style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
        {isAuthenticated && user ? (
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px 12px" }}>
              <div
                style={{
                  width: 34,
                  height: 34,
                  background: "var(--gradient-purple)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  fontSize: 14,
                  fontWeight: 700,
                  color: "white",
                }}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div style={{ overflow: "hidden" }}>
                <p style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user.name}
                </p>
                <p style={{ fontSize: 11, color: "var(--text-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {user.email}
                </p>
              </div>
            </div>
            <button className="nav-link" onClick={handleLogout} style={{ color: "#f87171" }}>
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        ) : (
          <button className="nav-link" onClick={onAuthClick}>
            <User size={16} />
            Sign In / Register
          </button>
        )}
      </div>
    </aside>
  );
}
