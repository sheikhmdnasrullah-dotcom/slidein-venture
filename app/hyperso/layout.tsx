import type { ReactNode } from 'react';
import Companion from '@/components/HyperSo/Companion';

/* One HyperSo for the whole product section: he stays as the visitor moves between its pages. */
export default function HyperSoLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Companion />
    </>
  );
}
