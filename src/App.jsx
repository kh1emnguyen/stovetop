import { useState, useEffect } from 'react'

/* ============================================================
   The Stovetop — burner-knob investment tracker
   Burners on a stove: finite heat. Turn one up and, sooner or
   later, another has to come down. "Dailyish, not daily" —
   ebbs and flows are the point, not a failure.

   Starting values below are INFERRED from your journals
   2026-05-13 through 2026-05-19 (Lenexa front-loading, BMSS
   step-down, bathroom-scream day, writing draft active, etc.)
   ============================================================ */

const INFERRED_AS_OF = '2026-05-19'

const PLANES = [
  {
    id: 'pursuits',
    name: 'Pursuits',
    blurb: 'The ventures and practices competing for your hours.',
    burners: [
      { id: 'lenexa',     label: 'Lenexa',      start: 9, polarity: 'watch', note: '"Front-loading Lenexa." ASH project demanding constant attention; pushing for full-time. Hottest burner.' },
      { id: 'mindmatter', label: 'Mind Matter', start: 7, polarity: 'more',  note: '"Running Away from Reality" draft active; second piece dread named. High but second to Lenexa.' },
      { id: 'reading',    label: 'Reading',     start: 4, polarity: 'more',  note: 'Background only — input that should feed the writing but hasn\'t been tended.' },
      { id: 'bmss',       label: 'BMSS',        start: 3, polarity: 'watch', note: 'Deliberately stepping down as manager, retaining ordering. "No longer such a domineering issue."' },
      { id: 'celiva',     label: 'Celiva',      start: 2, polarity: 'more',  note: 'Pilot study with MCRI in progress but receiving almost no surface area right now.' },
    ],
  },
  {
    id: 'inner',
    name: 'Inner markers',
    blurb: 'The abstract states — harder to see, easy to let drift.',
    burners: [
      { id: 'productivity', label: 'Productivity',          start: 9, polarity: 'watch', note: '"Pushing myself down another slippery slope of work and ambition." Pure-work mode.' },
      { id: 'worth',        label: 'Worth tied to output',  start: 8, polarity: 'watch', note: '"Stunting development." Discontent unless producing. Lower is healthier.' },
      { id: 'ego',          label: 'Ego detachment',        start: 3, polarity: 'more',  note: 'Flipped out at a customer 14 May, screamed in the bathroom. Not in observer mode.' },
      { id: 'somatic',      label: 'Somatic presence',      start: 2, polarity: 'more',  note: '"Half-arsing my presence. I don\'t feel present enough." Phase-1 mode, not phase-3.' },
    ],
  },
  {
    id: 'interests',
    name: 'Interests',
    blurb: 'Niche curiosities that go cold unless you tend them.',
    burners: [
      { id: 'agentic',   label: 'Agentic systems',   start: 8, polarity: 'more', note: 'The OS build itself — the fleet, Pulse, Health OS, this app. Currently hot.' },
      { id: 'longevity', label: 'Longevity science', start: 5, polarity: 'more', note: 'Health OS spec just written; growing curiosity.' },
      { id: 'sociology', label: 'Sociology',         start: 3, polarity: 'more', note: 'Named in the 13 May entry as a curiosity worth keeping warm. Cool right now.' },
      { id: 'traffic',   label: 'Traffic control',   start: 2, polarity: 'more', note: 'Obscure interest noted down on 13 May so it wouldn\'t vanish. Untended.' },
    ],
  },
]

const ALL_BURNERS = PLANES.flatMap(p => p.burners)
const STORAGE_KEY = 'stovetop-v1'

function loadValues() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (saved) return saved
  } catch { /* fall through to defaults */ }
  return Object.fromEntries(ALL_BURNERS.map(b => [b.id, b.start]))
}

/* ── flame ────────────────────────────────────────────────── */

function Flame({ value }) {
  const t = value / 10
  const hot = value >= 4
  const h = 26 + t * 64               // 26 → 90 px
  const color = hot ? 'var(--ember)' : 'var(--low)'
  const tip = hot ? 'var(--flame)' : '#8a9bb0'
  return (
    <div style={{ height: 96, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
      <div style={{
        width: 34, height: h,
        background: `linear-gradient(to top, ${color}, ${tip})`,
        borderRadius: '50% 50% 50% 50% / 70% 70% 30% 30%',
        boxShadow: hot ? `0 0 ${10 + t * 26}px ${color}` : 'none',
        filter: hot ? 'none' : 'saturate(0.5)',
        animation: hot ? `flicker ${1.6 - t * 0.7}s ease-in-out infinite` : 'none',
        transformOrigin: 'bottom center',
        transition: 'height 0.25s, box-shadow 0.25s',
      }} />
    </div>
  )
}

/* ── app ──────────────────────────────────────────────────── */

export default function App() {
  const [values, setValues] = useState(loadValues)
  const [planeId, setPlaneId] = useState('pursuits')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(values))
  }, [values])

  const plane = PLANES.find(p => p.id === planeId)
  const total = plane.burners.reduce((s, b) => s + values[b.id], 0)
  const budget = plane.burners.length * 5
  const ratio = total / budget
  const heat = ratio > 1.12 ? 'hot' : ratio < 0.78 ? 'cool' : 'balanced'

  const heatCopy = {
    hot:      { color: '#ff7a18', text: 'Running hot. Finite attention — for something to stay this high, something else has to come down.' },
    balanced: { color: '#ffb347', text: 'Balanced. The total heat is sustainable for this stretch.' },
    cool:     { color: '#5b6b7a', text: 'Plenty of unused heat. Room to turn a burner up without cost.' },
  }[heat]

  function setBurner(id, v) {
    setValues(prev => ({ ...prev, [id]: v }))
  }
  function reset() {
    setValues(Object.fromEntries(ALL_BURNERS.map(b => [b.id, b.start])))
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--char)' }}>

      {/* Header */}
      <header style={{
        background: 'linear-gradient(135deg, #14100e, #2a1a10)',
        borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '26px 24px',
      }}>
        <div style={{ maxWidth: 960, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, fontSize: 19,
            background: 'linear-gradient(135deg, #ff7a18, #14100e)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>🔥</div>
          <div>
            <h1 style={{ fontSize: 21, fontWeight: 700 }}>The Stovetop</h1>
            <p style={{ fontSize: 12.5, color: 'var(--muted)' }}>Finite heat across what you tend — burner values inferred from journals as of {INFERRED_AS_OF}</p>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 960, margin: '0 auto', padding: '24px 24px 70px' }}>

        {/* Intro */}
        <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.7, marginBottom: 20 }}>
          A stove has only so much gas. Turn one burner up and another, sooner or later, must
          come down. This is not daily scoring — it is <em>dailyish</em>. Ebbs and flows are
          expected; a low burner is not a failure, only a choice about where the heat is going.
        </p>

        {/* Plane tabs */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
          {PLANES.map(p => (
            <button
              key={p.id}
              onClick={() => setPlaneId(p.id)}
              style={{
                fontSize: 13, fontWeight: 600, padding: '8px 16px', borderRadius: 8,
                color: p.id === planeId ? '#14100e' : 'var(--muted)',
                background: p.id === planeId ? 'var(--flame)' : 'rgba(255,255,255,0.04)',
                border: '1px solid ' + (p.id === planeId ? 'var(--flame)' : 'var(--card-border)'),
              }}
            >{p.name}</button>
          ))}
        </div>

        <p style={{ fontSize: 12.5, color: 'rgba(243,236,228,0.4)', marginBottom: 18 }}>{plane.blurb}</p>

        {/* Total heat gauge */}
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: 12, padding: '14px 18px', marginBottom: 18,
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--muted)' }}>
              Total heat — {plane.name}
            </span>
            <span style={{ fontSize: 13, fontWeight: 700, color: heatCopy.color }}>
              {total} / {budget}
            </span>
          </div>
          <div style={{ height: 7, background: 'rgba(255,255,255,0.07)', borderRadius: 4, overflow: 'hidden', marginBottom: 8 }}>
            <div style={{
              width: `${Math.min(100, ratio * 100)}%`, height: '100%',
              background: heatCopy.color, transition: 'width 0.25s',
            }} />
          </div>
          <p style={{ fontSize: 12, color: heatCopy.color, lineHeight: 1.5 }}>{heatCopy.text}</p>
        </div>

        {/* Burners */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
          {plane.burners.map(b => {
            const v = values[b.id]
            return (
              <div key={b.id} style={{
                background: 'var(--card-bg)', border: '1px solid var(--card-border)',
                borderRadius: 14, padding: '16px 18px 18px',
              }}>
                <Flame value={v} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{b.label}</span>
                  <span style={{ fontSize: 18, fontWeight: 700, color: v >= 4 ? 'var(--flame)' : 'var(--low)' }}>{v}</span>
                </div>
                {b.polarity === 'watch' && (
                  <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', color: '#ff9d5c' }}>
                    WATCH WHEN HIGH
                  </span>
                )}
                <input
                  type="range" min={1} max={10} value={v}
                  onChange={e => setBurner(b.id, Number(e.target.value))}
                  style={{ margin: '12px 0 10px' }}
                />
                <p style={{ fontSize: 11.5, color: 'rgba(243,236,228,0.42)', lineHeight: 1.5 }}>{b.note}</p>
              </div>
            )
          })}
        </div>

        {/* Footer */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 24 }}>
          <p style={{ fontSize: 11.5, color: 'rgba(243,236,228,0.3)', lineHeight: 1.6, maxWidth: 540 }}>
            Starting positions are inferred from the journals around <strong style={{ color: 'rgba(243,236,228,0.5)' }}>{INFERRED_AS_OF}</strong> —
            the Lenexa front-loading, the BMSS step-down, the bathroom-scream day,
            the active writing draft. The slider lets you nudge any burner to feel the
            interaction; in the live build, the journal-scout sub-agent recomputes these
            from your latest entries + Pulse captures.
          </p>
          <button
            onClick={reset}
            style={{
              fontSize: 12, color: 'var(--muted)', flexShrink: 0,
              border: '1px solid var(--card-border)', borderRadius: 8, padding: '8px 14px',
            }}
          >Reset to journal-inferred</button>
        </div>
      </main>
    </div>
  )
}
