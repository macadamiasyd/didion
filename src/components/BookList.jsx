import { useState } from 'react';
import { ReadOnlyStars } from './StarRating';

export default function BookList({ books, onEdit, onDelete }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date');

  const filtered = books
    .filter(
      (b) =>
        b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.author.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'author') return a.author.localeCompare(b.author);
      return new Date(b.created_at) - new Date(a.created_at);
    });

  if (books.length === 0) {
    return (
      <div style={styles.empty} className="fade-in">
        <div style={{ fontSize: 56, marginBottom: 16 }}>📚</div>
        <h2 style={styles.emptyTitle}>Your library awaits</h2>
        <p style={styles.emptyDesc}>
          Start logging the books you've read. Track your ratings, write reviews, and let AI explore your reading taste.
        </p>
      </div>
    );
  }

  return (
    <div className="fade-in">
      <div style={styles.toolbar}>
        <input
          style={styles.searchInput}
          placeholder="Search title or author..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <select style={styles.sortSelect} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="date">Recent</option>
          <option value="rating">Rating</option>
          <option value="title">Title</option>
          <option value="author">Author</option>
        </select>
      </div>

      <div style={styles.list}>
        {filtered.map((book, idx) => (
          <div key={book.id} style={{ ...styles.card, animationDelay: `${idx * 0.04}s` }} className="fade-in">
            <div style={styles.cardInner}>
              <div style={styles.spine}>
                <span style={styles.spineRating}>{book.rating}</span>
              </div>
              <div style={styles.content}>
                <div style={styles.header}>
                  <div style={{ flex: 1 }}>
                    <h3 style={styles.bookTitle}>{book.title}</h3>
                    <p style={styles.bookAuthor}>{book.author}</p>
                  </div>
                  <div style={styles.actions}>
                    <button style={styles.iconBtn} onClick={() => onEdit(book)} title="Edit">✎</button>
                    <button style={{ ...styles.iconBtn, color: 'var(--danger)' }} onClick={() => onDelete(book.id)} title="Delete">✕</button>
                  </div>
                </div>
                <ReadOnlyStars value={book.rating} />
                {book.notes && <p style={styles.notes}>{book.notes}</p>}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && searchTerm && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40, fontSize: 14 }}>
          No books match "{searchTerm}"
        </p>
      )}
    </div>
  );
}

const styles = {
  empty: { textAlign: 'center', padding: '80px 20px' },
  emptyTitle: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 8 },
  emptyDesc: { color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, maxWidth: 380, margin: '0 auto' },
  toolbar: { display: 'flex', gap: 8, marginBottom: 20 },
  searchInput: {
    flex: 1, fontSize: 14, padding: '10px 14px', borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)',
  },
  sortSelect: {
    fontSize: 13, padding: '10px 14px', borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', cursor: 'pointer',
  },
  list: { display: 'flex', flexDirection: 'column', gap: 10 },
  card: {
    borderRadius: 10, overflow: 'hidden',
    border: '1px solid var(--border)', background: 'var(--surface)',
    transition: 'border-color 0.2s',
  },
  cardInner: { display: 'flex' },
  spine: {
    width: 42, minHeight: '100%',
    background: 'linear-gradient(180deg, var(--accent) 0%, var(--accent-dim) 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  spineRating: {
    fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16,
    color: 'var(--bg)', writingMode: 'vertical-lr', transform: 'rotate(180deg)',
  },
  content: { flex: 1, padding: '14px 16px' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  bookTitle: { fontFamily: 'var(--font-display)', fontSize: 17, fontWeight: 600, margin: 0, lineHeight: 1.3 },
  bookAuthor: { fontSize: 13, color: 'var(--text-muted)', margin: '2px 0 8px' },
  notes: {
    fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.55,
    marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)',
  },
  actions: { display: 'flex', gap: 4, flexShrink: 0 },
  iconBtn: {
    width: 28, height: 28, borderRadius: 6, border: 'none',
    background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer',
    fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
};
