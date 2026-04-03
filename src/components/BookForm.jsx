import { useState, useEffect } from 'react';
import { StarRating } from './StarRating';

const emptyForm = { title: '', author: '', rating: 7, notes: '' };

export default function BookForm({ book, onSave, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const isEditing = !!book;

  useEffect(() => {
    if (book) {
      setForm({ title: book.title, author: book.author, rating: book.rating, notes: book.notes || '' });
    } else {
      setForm(emptyForm);
    }
  }, [book]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim()) return;
    onSave(form);
    setForm(emptyForm);
  };

  return (
    <div style={styles.wrap} className="fade-in">
      <h2 style={styles.title}>{isEditing ? 'Edit book' : 'Log a book'}</h2>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.field}>
          <label style={styles.label}>Title</label>
          <input
            style={styles.input}
            placeholder="e.g. The Left Hand of Darkness"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            autoFocus
          />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Author</label>
          <input
            style={styles.input}
            placeholder="e.g. Ursula K. Le Guin"
            value={form.author}
            onChange={(e) => setForm({ ...form, author: e.target.value })}
          />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Rating — {form.rating}/10</label>
          <StarRating value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} size={24} />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Notes / Review</label>
          <textarea
            style={styles.textarea}
            placeholder="What did you think? Themes, favourite moments, criticisms..."
            rows={5}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
        </div>
        <div style={styles.actions}>
          <button
            type="submit"
            style={{ ...styles.primaryBtn, opacity: !form.title.trim() || !form.author.trim() ? 0.5 : 1 }}
            disabled={!form.title.trim() || !form.author.trim()}
          >
            {isEditing ? 'Save changes' : 'Add to collection'}
          </button>
          {isEditing && (
            <button type="button" style={styles.secondaryBtn} onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 520, margin: '0 auto' },
  title: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 24 },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: {
    fontSize: 12, fontWeight: 600, color: 'var(--text-muted)',
    textTransform: 'uppercase', letterSpacing: '0.06em',
  },
  input: {
    width: '100%', fontSize: 15, padding: '12px 14px', borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)',
  },
  textarea: {
    width: '100%', fontSize: 15, padding: '12px 14px', borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)',
    resize: 'vertical', lineHeight: 1.55,
  },
  actions: { display: 'flex', gap: 12, marginTop: 8 },
  primaryBtn: {
    fontSize: 14, fontWeight: 600, padding: '13px 24px', borderRadius: 8,
    border: 'none', background: 'var(--accent)', color: 'var(--bg)', cursor: 'pointer',
  },
  secondaryBtn: {
    fontSize: 14, fontWeight: 500, padding: '13px 24px', borderRadius: 8,
    border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer',
  },
};
