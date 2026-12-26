import type { Metadata } from 'next';
import '@/app/styles/hyper-read.css';
import Hero from '@/components/Hero/Hero';
import WorkflowStages from '@/components/Sections/WorkflowStages';
import DashboardShowcase from '@/components/Sections/DashboardShowcase';
import ServerBoundarySection from '@/components/Sections/ServerBoundarySection';
import ClosingLoop from '@/components/Sections/ClosingLoop';

export const metadata: Metadata = {
  title: 'HyperSo',
  description:
    'Businesses already have eyes. HyperSo gives their existing CCTV cameras operational intelligence. In development.',
  alternates: { canonical: '/hyperso' },
};

export default function HyperSoPage() {
  return (
    <>
      <Hero />
      <WorkflowStages />
      <DashboardShowcase />
      <ServerBoundarySection />
      <ClosingLoop />
    </>
  );
}
