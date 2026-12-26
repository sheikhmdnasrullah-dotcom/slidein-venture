'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { HOME } from '@/content/home';
import { Band } from './primitives';
import './workflow.css';

const steps = [
  ['connect', 'Connect', 'Your cameras stay. Nothing is replaced.'],
  ['understand', 'Understand', 'It finds people, forklifts and doors.'],
  ['rules', 'Set rules', HOME.playbookCaptions.scene3],
  ['calibrate', 'Calibrate', 'A quiet week first, to tune out false alarms.'],
  ['alert', 'Alert', 'One short blurred clip for one person.'],
  ['escalate', 'Escalate', 'No tap in five minutes? The manager hears.'],
  ['report', 'Report', 'Every week, what happened and what was fixed.'],
] as const;

export default function WorkflowStages() {
  const [active, setActive] = useState(0);
  return (
    <Band id="workflow">
      <div className="hs-process">
        <h2>{HOME.icpTagline}.</h2>
        <div className="hs-steps">
          {steps.map(([id, name, line], i) => (
            <div key={id}>
              <h3>
                <button type="button" aria-expanded={active === i} aria-controls={`detail-${id}`}
                  onClick={() => setActive(i)}>
                  <small aria-hidden>0{i + 1}</small>{name}
                  <ArrowUpRight size={19} aria-hidden />
                </button>
              </h3>
              <p hidden={active !== i} id={`detail-${id}`}>{line}</p>
            </div>
          ))}
        </div>
        <div className="hs-object" aria-hidden>
          <Image key={active} src={`/hyperso/objects/${steps[active][0]}.webp`}
            width={840} height={760} unoptimized alt="" />
        </div>
      </div>
    </Band>
  );
}
