import React from 'react';

// Exact geometric emblem matching the uploaded WOOD MART logo:
// Deep maroon double-ring circle (#7B0D20 + cream #F3E2BE inner ring)
// containing a 1-2-3 pyramid stack of timber logs with concentric end-grain rings.
export function BrandEmblem({ size = 148, className = '', idPrefix = 'wm' }) {
  const logs = [
    // Top row (1)
    { cx: 100, cy: 66 },
    // Middle row (2)
    { cx: 81, cy: 96 },
    { cx: 119, cy: 96 },
    // Bottom row (3)
    { cx: 62, cy: 126 },
    { cx: 100, cy: 126 },
    { cx: 138, cy: 126 },
  ];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label="WoodMart timber logs emblem"
      style={{ display: 'block' }}
    >
      <defs>
        <radialGradient id={`${idPrefix}-maroon`} cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#921228" />
          <stop offset="70%" stopColor="#7B0D20" />
          <stop offset="100%" stopColor="#5E0817" />
        </radialGradient>
        <radialGradient id={`${idPrefix}-wood`} cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#E4BA82" />
          <stop offset="68%" stopColor="#C99659" />
          <stop offset="100%" stopColor="#9E6A33" />
        </radialGradient>
      </defs>

      {/* Outer maroon circle */}
      <circle className="wm-logo-outer" cx="100" cy="100" r="95" fill={`url(#${idPrefix}-maroon)`} />

      {/* Cream inner double-border ring */}
      <circle
        className="wm-logo-ring"
        cx="100"
        cy="100"
        r="83"
        fill="none"
        stroke="#F3E2BE"
        strokeWidth="4.5"
      />

      {/* Pyramid stack of 6 timber log end-grains (3-2-1 matching reference) */}
      {/* Outer <g> holds exact translate position; inner <g className="wm-logo-log"> animates scale around (0,0) safely */}
      <g className="wm-logo-logs">
        {logs.map((log, idx) => (
          <g key={idx} transform={`translate(${log.cx} ${log.cy})`}>
            <g className="wm-logo-log">
              <circle r="19" fill={`url(#${idPrefix}-wood)`} stroke="#4B2811" strokeWidth="3.2" />
              <circle r="12.5" fill="none" stroke="#6B3C1A" strokeWidth="2.4" />
              <circle r="7.2" fill="none" stroke="#4B2811" strokeWidth="2" />
              <circle r="3.2" fill="#4B2811" />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}

export function BrandWordmark({ size = 'md' }) {
  const fontSize = size === 'lg' ? 38 : size === 'sm' ? 16 : 22;
  const tagSize = size === 'lg' ? 10.5 : size === 'sm' ? 7 : 8.5;
  return (
    <div style={{ textAlign: 'center', lineHeight: 1 }}>
      <div
        className="font-head"
        style={{
          fontSize,
          fontWeight: 800,
          letterSpacing: '0.07em',
          display: 'inline-flex',
          gap: size === 'lg' ? 10 : 5,
          alignItems: 'center',
        }}
      >
        <span style={{ color: 'var(--wm-brand-green)' }}>WOOD</span>
        <span style={{ color: 'var(--wm-maroon)' }}>MART</span>
      </div>
      {size !== 'sm' && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            marginTop: size === 'lg' ? 8 : 3,
            fontSize: tagSize,
            letterSpacing: '0.22em',
            fontWeight: 700,
            color: 'var(--wm-text-muted)',
          }}
        >
          <span style={{ height: 2, width: size === 'lg' ? 36 : 18, background: 'var(--wm-maroon)', borderRadius: 2 }} />
          <span>TIMBER MARKETPLACE</span>
          <span style={{ height: 2, width: size === 'lg' ? 36 : 18, background: 'var(--wm-maroon)', borderRadius: 2 }} />
        </div>
      )}
    </div>
  );
}
