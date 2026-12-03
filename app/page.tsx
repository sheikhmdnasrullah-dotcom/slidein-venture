import type { Metadata } from 'next';
import ParentHero from '@/components/Parent/ParentHero';
import { COMPANY_BIO } from '@/lib/site';

export const metadata: Metadata = {
  title: 'SlideIn Venture',
  description: COMPANY_BIO,
  alternates: { canonical: '/' },
};

/* SlideIn Venture is the parent company. Its page holds only the title, the subtitle,
   GitHub and Connect. The product lives under /hyperso. */
export default function Home() {
  return <ParentHero />;
}
