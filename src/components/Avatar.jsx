import React, { useRef, useState } from 'react';
import { Camera, Upload, Trash2, Check } from 'lucide-react';
import { BottomSheet } from './UI.jsx';

export const AVATAR_PRESETS = [
  { id: 'forest', label: 'Espresso', bg: 'linear-gradient(135deg, #6E473B 0%, #291C0E 100%)', color: '#E1D4C2' },
  { id: 'teak', label: 'CP Teak', bg: 'linear-gradient(135deg, #c6863c 0%, #76400d 100%)', color: '#fff8ec' },
  { id: 'maroon', label: 'WoodMart Maroon', bg: 'linear-gradient(135deg, #9b162d 0%, #5e0817 100%)', color: '#f3e2be' },
  { id: 'endgrain', label: 'End-Grain Ring', bg: 'repeating-radial-gradient(circle at 50% 50%, #593312 0px, #593312 2px, #c99356 2px, #c99356 6px, #8b5623 6px, #8b5623 8px, #d8a76c 8px, #d8a76c 12px)', color: '#ffffff' },
  { id: 'amber', label: 'Amber Gold', bg: 'linear-gradient(135deg, #f0b45c 0%, #94540b 100%)', color: '#17231c' },
  { id: 'rosewood', label: 'Rosewood', bg: 'linear-gradient(135deg, #6b2a22 0%, #2a0d0d 100%)', color: '#f3e2be' },
];

export function getInitials(name = 'WM') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'WM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

// Resize uploaded images cleanly via canvas so they fit comfortably in localStorage
function compressImageToDataUrl(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(reader.result);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ratio = Math.min(maxSize / img.width, maxSize / img.height, 1);
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export function Avatar({
  src,
  name = 'User',
  preset = 'forest',
  size = 44,
  borderColor = 'rgba(243, 226, 190, 0.75)',
  showEdit = false,
  onEdit,
  ringWidth = 2.5,
}) {
  const p = AVATAR_PRESETS.find((x) => x.id === preset) || AVATAR_PRESETS[0];
  const initials = getInitials(name);

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <button
        type="button"
        onClick={onEdit}
        disabled={!onEdit}
        aria-label={onEdit ? `Change profile photo for ${name}` : name}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          border: `${ringWidth}px solid ${borderColor}`,
          padding: 0,
          overflow: 'hidden',
          background: src ? '#291C0E' : p.bg,
          color: p.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: onEdit ? 'pointer' : 'default',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.18)',
          fontFamily: 'var(--wm-font-head)',
          fontWeight: 800,
          fontSize: Math.round(size * 0.34),
          textShadow: src ? 'none' : '0 1px 3px rgba(0,0,0,0.3)',
        }}
      >
        {src ? (
          <img
            src={src}
            alt={name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <span>{initials}</span>
        )}
      </button>

      {showEdit && onEdit && (
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit profile picture"
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            width: Math.max(24, Math.round(size * 0.34)),
            height: Math.max(24, Math.round(size * 0.34)),
            borderRadius: '50%',
            border: '2px solid var(--wm-card)',
            background: 'var(--wm-amber)',
            color: '#17231c',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
            boxShadow: '0 2px 8px rgba(0,0,0,0.22)',
          }}
        >
          <Camera size={Math.max(12, Math.round(size * 0.17))} />
        </button>
      )}
    </div>
  );
}

export function ProfilePicSheet({
  open,
  onClose,
  title = 'Profile Photo',
  name,
  avatar,
  avatarPreset = 'forest',
  onSave,
}) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    setBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onSave({ avatar: dataUrl, avatarPreset });
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={title} subtitle="Upload from device or pick a WoodMart style" center>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 16 }}>
        <Avatar
          src={avatar}
          name={name}
          preset={avatarPreset}
          size={98}
          ringWidth={3}
          borderColor="var(--wm-amber)"
        />
        <div className="text-sm fw-700 mt-2">{name}</div>
        <div className="text-xs text-muted">Shown on profile, chats &amp; enquiries</div>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFile}
      />

      <div className="wm-grid-2 mb-3">
        <button
          type="button"
          className="wm-btn wm-btn-primary wm-btn-sm"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          <Upload size={14} /> {busy ? 'Processing...' : 'Upload Photo'}
        </button>
        <button
          type="button"
          className="wm-btn wm-btn-danger wm-btn-sm"
          disabled={!avatar}
          onClick={() => onSave({ avatar: null, avatarPreset })}
        >
          <Trash2 size={14} /> Remove Photo
        </button>
      </div>

      <div className="text-xs fw-700 text-muted mb-2">Or choose a wood-themed avatar badge</div>
      <div className="wm-grid-3">
        {AVATAR_PRESETS.map((p) => {
          const active = !avatar && avatarPreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSave({ avatar: null, avatarPreset: p.id })}
              className="wm-card-muted"
              style={{
                padding: '10px 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 6,
                borderColor: active ? 'var(--wm-primary)' : undefined,
                borderWidth: active ? 2 : 1,
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: p.bg,
                  color: p.color,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--wm-font-head)',
                  fontWeight: 800,
                  fontSize: 13,
                }}
              >
                {active ? <Check size={16} /> : getInitials(name)}
              </div>
              <span className="text-xs fw-600 truncate" style={{ maxWidth: '100%' }}>
                {p.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      <button type="button" className="wm-btn wm-btn-outline wm-btn-full mt-3" onClick={onClose}>
        Done
      </button>
    </BottomSheet>
  );
}
