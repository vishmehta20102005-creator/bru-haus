"use client";

import { usePathname } from "next/navigation";
import React from "react";

interface LayoutShellProps {
  navbar: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}

export default function LayoutShell({ navbar, footer, children }: LayoutShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      {!isAdmin && navbar}
      <main className="flex-grow">{children}</main>
      {!isAdmin && footer}
    </>
  );
}
