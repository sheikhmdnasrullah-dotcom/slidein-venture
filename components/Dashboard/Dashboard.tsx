'use client';

/**
 * DASHBOARD: the planned screens, filled with example data.
 *   Today     what needs you, and the camera health
 *   Alerts    a list and the clip beside it, with the two buttons
 *   Reports   the week, event by event
 *   Privacy   where processing happens
 */

import '@/app/styles/dashboard.css';
import { Cctv, Check, X } from 'lucide-react';
import { useState } from 'react';
import CameraView from '@/components/Sections/CameraView';
import { EXAMPLE, alert, cameraHealth, escalation, report, rules, site } from '@/content/cameraRun';
import { PRIVACY_RULES } from '@/content/useCases';

type View = 'today' | 'alerts' | 'reports' | 'privacy';

const NAV: { id: View; label: string; count?: number }[] = [
  { id: 'today', label: 'Today' },
  { id: 'alerts', label: 'Alerts', count: rules.length },
  { id: 'reports', label: 'Reports' },
  { id: 'privacy', label: 'Privacy' },
];

function Today({ go }: { go: (v: View) => void }) {
  return (
    <div className="dbx-pane">
      <section>
        <h3 className="dbx-h">Needs you</h3>
        <div className="dbx-row" data-tone="now">
          <i className="dbx-dot" aria-hidden />
          <span className="dbx-grow">
            <b>{alert.title}</b>
            <em>{alert.detail}, sent to the {alert.to.toLowerCase()}</em>
          </span>
          <button type="button" className="dbx-link" onClick={() => go('alerts')}>Review</button>
        </div>
      </section>
      <section>
        <h3 className="dbx-h">Cameras</h3>
        <ul className="dbx-feed">
          {cameraHealth.map(([name, state]) => (
            <li key={name}>
              <Cctv size={20} strokeWidth={1.6} aria-hidden />
              <span>{name}</span>
              {state === 'Online' ? <Check aria-label={state} size={16} color="#13775d" /> : <em>{state}</em>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Alerts() {
  const [sel, setSel] = useState(0);
  const [done, setDone] = useState<Record<number, string>>({});
  const r = rules[sel];
  return (
    <div className="dbx-pane dbx-pane--split dbx-pane--replies">
      <ul className="dbx-inbox">
        {rules.map((x, i) => (
          <li key={x.zone}>
            <button type="button" className="dbx-msg" aria-pressed={sel === i} onClick={() => setSel(i)}>
              <span className="dbx-av">{i + 1}</span>
              <span className="dbx-grow">
                <b>{x.zone}</b>
                <em>{x.rule}</em>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <article className="dbx-thread" key={sel}>
        <header>
          <h3 className="dbx-subject">{r.rule}</h3>
          <span className="dbx-tag" data-tone={done[sel] ? 'done' : 'now'}>
            {done[sel] ?? 'Open'}
          </span>
        </header>

        <CameraView label={r.zone} />
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button type="button" className="dbx-btn" onClick={() => setDone({ ...done, [sel]: 'Fixed' })}>
            <Check size={14} strokeWidth={2.4} aria-hidden="true" /> Fixed
          </button>
          <button type="button" className="dbx-btn" onClick={() => setDone({ ...done, [sel]: 'Not an issue' })}>
            <X size={14} strokeWidth={2.4} aria-hidden="true" /> Not an issue
          </button>
        </div>
      </article>
    </div>
  );
}

function Reports() {
  return (
    <div className="dbx-pane dbx-pane--wide">
      <table className="dbx-table">
        <thead>
          <tr>
            <th>Zone</th>
            <th>Outcome</th>
          </tr>
        </thead>
        <tbody>
          {report.map((r) => (
            <tr key={r.zone}>
              <td>
                <span className="dbx-name">
                  <b>{r.zone}</b>
                </span>
              </td>
              <td>
                <span className="dbx-tag" data-tone={r.tag === 'Fixed' ? 'now' : 'done'}>
                  {r.tag}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ol className="dbx-timeline">
        {escalation.map(([t, what], i) => (
          <li key={t} data-last={i === escalation.length - 1}>
            <time>{t}</time>
            <i aria-hidden="true" />
            <span>{what}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Privacy() {
  return (
    <div className="dbx-pane dbx-pane--wide">
      <ul className="dbx-checks">
        {PRIVACY_RULES.slice(0, 4).map((c) => (
          <li key={c}>
            <Check size={13} strokeWidth={2.4} aria-hidden="true" />
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Dashboard() {
  const [view, setView] = useState<View>('today');
  return (
    <div className="dbx" data-testid="dashboard">
      <div className="dbx-bar">
        <span className="dbx-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <b>{site.name}</b>
        <span className="dbx-profile">{EXAMPLE}</span>
      </div>
      <div className="dbx-body">
        <nav className="dbx-nav" aria-label="Dashboard">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              className="dbx-item"
              aria-current={view === n.id ? 'page' : undefined}
              onClick={() => setView(n.id)}
            >
              <span>{n.label}</span>
              {n.count ? <em>{n.count}</em> : null}
            </button>
          ))}
        </nav>
        <div className="dbx-main" key={view}>
          {view === 'today' && <Today go={setView} />}
          {view === 'alerts' && <Alerts />}
          {view === 'reports' && <Reports />}
          {view === 'privacy' && <Privacy />}
        </div>
      </div>
    </div>
  );
}
