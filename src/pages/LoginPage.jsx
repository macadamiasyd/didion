import { useState } from 'react';
import { useAuth } from '../lib/auth';

export default function LoginPage() {
  const { signInWithMagicLink } = useAuth();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError('');

    const { error: authError } = await signInWithMagicLink(email.trim());

    if (authError) {
      setError(authError.message);
    } else {
      setSent(true);
    }
    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.card} className="fade-in">
        <div style={styles.logoWrap}>
          <h1 style={styles.logo}><span style={styles.logoIcon}>◈</span> Didion</h1>
          <p style={styles.tagline}>Your personal reading journal</p>
        </div>

        {sent ? (
          <div style={styles.sentWrap}>
            <div style={styles.sentIcon}>✉️</div>
            <h2 style={styles.sentTitle}>Check your email</h2>
            <p style={styles.sentDesc}>
              We sent a magic link to <strong>{email}</strong>. Click the link to sign in — no password needed.
            </p>
            <button style={styles.linkBtn} onClick={() => { setSent(false); setEmail(''); }}>
              Use a different email
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <p style={styles.formDesc}>
              Sign in with your email — we'll send you a magic link. No password required.
            </p>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Email address</label>
              <input
                type="email"
                style={styles.input}
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoFocus
              />
            </div>
            {error && <p style={styles.error}>{error}</p>}
            <button
              type="submit"
              style={{ ...styles.primaryBtn, opacity: loading ? 0.6 : 1 }}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send magic link'}
            </button>
          </form>
        )}
      </div>

      <p style={styles.footer}>Track your reading. Get AI-powered insights. Built for bibliophiles.</p>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 14,
    padding: '40px 32px',
  },
  logoWrap: {
    textAlign: 'center',
    marginBottom: 32,
  },
  logo: {
    fontFamily: 'var(--font-display)',
    fontSize: 36,
    fontWeight: 300,
    letterSpacing: '-0.02em',
  },
  logoIcon: { color: 'var(--accent)', marginRight: 6 },
  tagline: {
    fontSize: 13,
    color: 'var(--text-muted)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
    marginTop: 4,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  formDesc: {
    fontSize: 14,
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    textAlign: 'center',
  },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  input: {
    width: '100%',
    fontSize: 15,
    padding: '12px 14px',
    borderRadius: 8,
    border: '1px solid var(--border)',
    background: 'var(--bg)',
    color: 'var(--text)',
  },
  primaryBtn: {
    fontSize: 14,
    fontWeight: 600,
    padding: '13px 24px',
    borderRadius: 8,
    border: 'none',
    background: 'var(--accent)',
    color: 'var(--bg)',
    cursor: 'pointer',
    transition: 'opacity 0.2s',
  },
  error: { fontSize: 13, color: 'var(--danger)', textAlign: 'center' },
  sentWrap: { textAlign: 'center' },
  sentIcon: { fontSize: 48, marginBottom: 16 },
  sentTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 22,
    fontWeight: 400,
    marginBottom: 8,
  },
  sentDesc: { fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 },
  linkBtn: {
    marginTop: 16,
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontSize: 13,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  footer: {
    marginTop: 24,
    fontSize: 12,
    color: 'var(--text-muted)',
    textAlign: 'center',
    opacity: 0.6,
  },
};
