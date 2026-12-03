import type { Metadata } from 'next';
import { META } from '@/content/pricing';
import VolumePrice from '@/components/Pricing/VolumePrice';
import LiveRobot from '@/components/HyperSo/LiveRobot';

export const metadata: Metadata = {
  title: META.title,
  description: META.description,
  alternates: { canonical: '/hyperso/pricing' },
};

export default function PricingPage() {
  return (
    <main className="min-h-svh">
      <section className="mx-auto flex min-h-svh w-full max-w-[900px] flex-col items-center justify-center px-6 text-center md:px-10">
        <VolumePrice />
        <LiveRobot className="hs-live--price" />
      </section>
    </main>
  );
}
