import { useState, useEffect } from 'react';
import { useAuth } from '../lib/auth';
import { supabase } from '../lib/supabase';
import BookList from '../components/BookList';
import BookForm from '../components/BookForm';
import AskPanel from '../components/AskPanel';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('collection');
  const [editingBook, setEditingBook] = useState(null);

  // Fetch books
  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    const { data, error } = await supabase
      .from('books')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) setBooks(data);
    setLoading(false);
  };

  const handleSave = async (form) => {
    if (editingBook) {
      const { error } = await supabase
        .from('books')
        .update({ title: form.title, author: form.author, rating: form.rating, notes: form.notes })
        .eq('id', editingBook.id);
      if (!error) {
        setBooks(books.map((b) => (b.id === editingBook.id ? { ...b, ...form } : b)));
      }
      setEditingBook(null);
    } else {
      const { data, error } = await supabase
        .from('books')
        .insert({ title: form.title, author: form.author, rating: form.rating, notes: form.notes, user_id: user.id })
        .select()
        .single();
      if (!error && data) {
        setBooks([data, ...books]);
      }
    }
    setView('collection');
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setView('add');
  };

  const handleDelete = async (id) => {
    const { error } = await supabase.from('books').delete().eq('id', id);
    if (!error) {
      setBooks(books.filter((b) => b.id !== id));
    }
  };

  const avgRating = books.length > 0
    ? (books.reduce((s, b) => s + b.rating, 0) / books.length).toFixed(1)
    : '—';

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
        <span style={{ fontSize: 48, animation: 'pulse 1.5s infinite' }}>📚</span>
        <p style={{ marginTop: 16, color: 'var(--text-muted)', fontSize: 14 }}>Loading your library...</p>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerInner}>
          <div>
            <h1 style={styles.logo}><span style={styles.logoIcon}>◈</span> Didion</h1>
            <p style={styles.tagline}>Your personal reading journal</p>
          </div>
          <div style={styles.headerRight}>
            <div style={styles.stats}>
              <div style={styles.statBlock}>
                <span style={styles.statNum}>{books.length}</span>
                <span style={styles.statLabel}>{books.length === 1 ? 'Book' : 'Books'}</span>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.statBlock}>
                <span style={styles.statNum}>{avgRating}</span>
                <span style={styles.statLabel}>Avg Rating</span>
              </div>
            </div>
            <button style={styles.signOutBtn} onClick={signOut} title="Sign out">
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Nav */}
      <nav style={styles.nav}>
        {['collection', 'add', 'ask'].map((v) => (
          <button
            key={v}
            onClick={() => {
              setView(v);
              if (v === 'add') setEditingBook(null);
            }}
            style={{ ...styles.navBtn, ...(view === v ? styles.navBtnActive : {}) }}
          >
            {v === 'collection' ? '📖 Collection' : v === 'add' ? (editingBook ? '✏️ Edit' : '＋ Log Book') : '✦ Ask AI'}
          </button>
        ))}
      </nav>

      <main style={styles.main}>
        {view === 'collection' && (
          <BookList books={books} onEdit={handleEdit} onDelete={handleDelete} />
        )}
        {view === 'add' && (
          <BookForm
            book={editingBook}
            onSave={handleSave}
            onCancel={() => { setEditingBook(null); setView('collection'); }}
          />
        )}
        {view === 'ask' && <AskPanel books={books} />}
      </main>
    </div>
  );
}

const styles = {
  root: { maxWidth: 720, margin: '0 auto', paddingBottom: 60 },
  header: { padding: '40px 24px 24px', borderBottom: '1px solid var(--border)' },
  headerInner: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 },
  logo: { fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 300, letterSpacing: '-0.02em' },
  logoIcon: { color: 'var(--accent)', marginRight: 6 },
  tagline: { margin: '4px 0 0', fontSize: 13, color: 'var(--text-muted)', letterSpacing: '0.04em', textTransform: 'uppercase' },
  headerRight: { display: 'flex', alignItems: 'center', gap: 20 },
  stats: { display: 'flex', alignItems: 'center', gap: 16 },
  statBlock: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  statNum: { fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 600, color: 'var(--accent)' },
  statLabel: { fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  statDivider: { width: 1, height: 32, background: 'var(--border)' },
  signOutBtn: {
    fontSize: 12, padding: '6px 14px', borderRadius: 6,
    border: '1px solid var(--border)', background: 'transparent',
    color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'inherit',
  },
  nav: { display: 'flex', gap: 4, padding: '12px 24px', borderBottom: '1px solid var(--border)' },
  navBtn: {
    fontSize: 13, fontWeight: 500, padding: '8px 16px', borderRadius: 6,
    border: 'none', background: 'transparent', color: 'var(--text-muted)',
    cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit',
  },
  navBtnActive: { background: 'var(--surface)', color: 'var(--accent)', boxShadow: 'inset 0 0 0 1px var(--border)' },
  main: { padding: 24 },
};
