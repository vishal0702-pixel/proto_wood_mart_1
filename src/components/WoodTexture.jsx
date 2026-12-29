import React from 'react';

export function WoodTexture({
  tex = 'wood-teak',
  img = null,
  height = 110,
  radius = 14,
  label,
  sublabel,
  badge,
  children,
  style = {},
}) {
  return (
    <div
      className={`wood-tex ${tex}`}
      style={{
        height,
        borderRadius: radius,
        width: '100%',
        ...style,
      }}
    >
      {img && (
        <img
          src={img}
          alt={label || ''}
          loading="lazy"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            zIndex: 0,
          }}
        />
      )}
      {img && (
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(41,28,14,0.16) 0%, rgba(41,28,14,0.22) 48%, rgba(41,28,14,0.78) 100%)',
            zIndex: 1,
            pointerEvents: 'none',
          }}
        />
      )}
      {badge && (
        <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 2 }}>
          {badge}
        </div>
      )}
      {children}
      {(label || sublabel) && (
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: '8px 10px',
            color: '#fff',
            width: '100%',
            textShadow: '0 1px 6px rgba(0,0,0,0.6)',
          }}
        >
          {label && (
            <div className="font-head fw-700 truncate" style={{ fontSize: 12.5, lineHeight: 1.2 }}>
              {label}
            </div>
          )}
          {sublabel && (
            <div className="truncate" style={{ fontSize: 10.5, opacity: 0.92 }}>
              {sublabel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
