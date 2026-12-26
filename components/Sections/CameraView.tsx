import Image from 'next/image';
import './camera-view.css';

const scenes: Record<string, string> = {
  'East fire exit': 'exit',
  'Dock door 2': 'dock',
  'Freezer door 1': 'cold',
  'Machine area': 'machine',
  'Stock room': 'stock',
  'Stair exit': 'stairs',
};

// The monitored area is projected separately for each camera angle.
const outlines: Record<string, string> = {
  exit: 'M161 86 L151 121 L225 133 L233 93 L220 91',
  dock: 'M155 141 L162 155 L234 126 L193 99',
  cold: 'M169 98 L126 134 L235 166 L263 122',
  machine: 'M156 106 L112 111 L161 155 L179 150 M212 140 L239 131',
  stock: 'M155 109 L116 141 L217 154 L228 116',
  stairs: 'M170 107 L135 141 L224 169 L249 113',
};

export default function CameraView({ label = 'East fire exit', eager = false }: { label?: string; eager?: boolean }) {
  const scene = scenes[label];
  return (
    <div className="camera-scene" role="img" aria-label={`Simulated camera view of ${label}`}>
      <Image src={`/hyperso/${scene}.webp`} width={960} height={540} unoptimized
        loading={eager ? 'eager' : 'lazy'} alt="" />
      <svg viewBox="0 0 320 180" aria-hidden="true">
        <path d={outlines[scene]}
          stroke="#ff6000" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
        <path d="M9 138v12h12M311 138v12h-12M9 42V30h12M311 42V30h-12"
          stroke="white" fill="none" opacity=".8" />
      </svg>
      <span>Simulation</span>
    </div>
  );
}
