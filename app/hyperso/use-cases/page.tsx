import type { Metadata } from 'next';
import UseCasesSection from '@/components/Sections/UseCasesSection';
import Buddy from '@/components/HyperSo/Buddy';

export const metadata: Metadata = {
  title: 'Use cases · HyperSo',
  alternates: { canonical: '/hyperso/use-cases' },
  description: 'How HyperSo fits each industry.',
};

/** USE CASES: its own page in the nav. One tile per industry; each opens a five-slide article. */
export default function UseCasesPage() {
  return (
    <>
      <div className="h-16" aria-hidden="true" />
      <div className="hs-peek pt-8">
        <Buddy pose="search" />
      </div>
      <UseCasesSection />
    </>
  );
}
