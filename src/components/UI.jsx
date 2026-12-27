import React from 'react';
import { Check, X } from 'lucide-react';

export function ProgressBar({ value = 0, color = 'var(--pink)', height = 10 }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="progress-track" style={{ height }}>
      <div
        className="progress-fill"
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function CheckBox({ checked, onClick, label, color }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label || 'Toggle completion'}
      className={`check-btn ${checked ? 'checked' : ''}`}
      style={
        checked && color
          ? { backgroundColor: color, borderColor: color }
          : undefined
      }
    >
      {checked && <Check size={14} strokeWidth={3} />}
    </button>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      style={{
        textAlign: 'center',
        padding: '38px 20px',
        background: 'var(--bg-subtle)',
        borderRadius: 'var(--radius-md)',
        border: '1px dashed var(--border-color)',
      }}
    >
      {Icon && (
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 14,
            background: 'var(--bg-card)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12,
            color: 'var(--text-secondary)',
          }}
        >
          <Icon size={22} />
        </div>
      )}
      <h4 style={{ fontSize: '1.05rem', marginBottom: 4 }}>{title}</h4>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 380, margin: '0 auto' }}>
        {description}
      </p>
      {action && <div style={{ marginTop: 16 }}>{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 18,
          }}
        >
          <h3 style={{ fontSize: '1.25rem' }}>{title}</h3>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function MiniBarChart({ data, height = 160, barColor = 'var(--lavender)' }) {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(100, ...data.map((d) => d.value));

  return (
    <div style={{ width: '100%' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: data.length > 15 ? 4 : 10,
          height,
          paddingTop: 14,
          borderBottom: '1px solid var(--border-color)',
        }}
      >
        {data.map((item, idx) => {
          const pct = Math.round((item.value / maxVal) * 100);
          return (
            <div
              key={idx}
              title={`${item.label}: ${item.displayValue ?? item.value}`}
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
              }}
            >
              <div
                style={{
                  width: '100%',
                  maxWidth: 32,
                  height: `${Math.max(4, pct)}%`,
                  background: item.color || barColor,
                  borderRadius: '8px 8px 3px 3px',
                  transition: 'height 0.35s ease',
                  opacity: item.value === 0 ? 0.25 : 0.92,
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          display: 'flex',
          gap: data.length > 15 ? 4 : 10,
          marginTop: 6,
        }}
      >
        {data.map((item, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              textAlign: 'center',
              fontSize: data.length > 15 ? '0.68rem' : '0.76rem',
              color: 'var(--text-muted)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.shortLabel ?? item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
