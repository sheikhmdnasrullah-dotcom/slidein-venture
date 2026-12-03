'use client';

import { usePathname } from 'next/navigation';

/** The company footer shows on SlideIn Venture pages only. The HyperSo section has none for now. */
export default function FooterGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '/';
  return pathname === '/hyperso' || pathname.startsWith('/hyperso/') ? null : children;
}
