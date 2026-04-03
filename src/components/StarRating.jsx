export function StarRating({ value, onChange, size = 18 }) {
  const stars = [];
  for (let i = 1; i <= 10; i++) {
    stars.push(
      <button
        key={i}
        type="button"
        onClick={() => onChange?.(i)}
        style={{
          background: 'none',
          border: 'none',
          cursor: onChange ? 'pointer' : 'default',
          padding: '1px',
          fontSize: size,
          color: i <= value ? 'var(--accent)' : '#3a3a3a',
          transition: 'color 0.15s, transform 0.15s',
          transform: i <= value ? 'scale(1.1)' : 'scale(1)',
          lineHeight: 1,
        }}
        aria-label={`${i} out of 10`}
      >
        ★
      </button>
    );
  }
  return <span style={{ display: 'inline-flex', gap: 0, flexWrap: 'wrap' }}>{stars}</span>;
}

export function ReadOnlyStars({ value, size = 14 }) {
  const stars = [];
  for (let i = 1; i <= 10; i++) {
    stars.push(
      <span
        key={i}
        style={{
          fontSize: size,
          color: i <= value ? 'var(--accent)' : '#3a3a3a',
          lineHeight: 1,
        }}
      >
        ★
      </span>
    );
  }
  return <span style={{ display: 'inline-flex', gap: 0 }}>{stars}</span>;
}
