"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import AuthModal from "@/components/AuthModal";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [authOpen, setAuthOpen] = useState(false);

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar onAuthClick={() => setAuthOpen(true)} />
      <main style={{ flex: 1, overflow: "hidden auto", minHeight: "100vh" }}>
        {children}
      </main>
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
