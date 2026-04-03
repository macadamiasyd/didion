import { useState, useRef } from 'react';

export default function AskPanel({ books }) {
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);

  const handleAsk = async () => {
    if (!query.trim() || books.length === 0) return;
    setLoading(true);
    setResponse('');

    const bookSummary = books
      .map((b, i) => `${i + 1}. "${b.title}" by ${b.author} — Rating: ${b.rating}/10${b.notes ? ` — Notes: ${b.notes}` : ''}`)
      .join('\n');

    try {
      const res = await fetch('/.netlify/functions/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query, bookSummary }),
      });
      const data = await res.json();
      setResponse(data.response || 'Sorry, I couldn\'t generate a response.');
    } catch (err) {
      setResponse('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  const suggestions = [
    'What patterns do you see in my reading?',
    'Recommend something based on my top-rated books',
    'Which of my books would pair well together?',
    'What genre am I drawn to most?',
  ];

  if (books.length === 0) {
    return (
      <div style={styles.wrap} className="fade-in">
        <h2 style={styles.title}>Ask about your books</h2>
        <div style={styles.emptyWrap}>
          <p>Log some books first so the AI has something to work with.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.wrap} className="fade-in">
      <h2 style={styles.title}>Ask about your books</h2>
      <p style={styles.desc}>
        Query your collection with natural language. Get recommendations, spot patterns, or explore your reading history.
      </p>

      <div style={styles.suggestions}>
        {suggestions.map((s) => (
          <button
            key={s}
            style={styles.chip}
            onClick={() => { setQuery(s); inputRef.current?.focus(); }}
          >
            {s}
          </button>
        ))}
      </div>

      <div style={styles.inputWrap}>
        <textarea
          ref={inputRef}
          style={styles.input}
          placeholder="e.g. What should I read next?"
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAsk(); }
          }}
        />
        <button
          style={{ ...styles.askBtn, opacity: loading || !query.trim() ? 0.5 : 1 }}
          onClick={handleAsk}
          disabled={loading || !query.trim()}
        >
          {loading ? 'Thinking...' : 'Ask ✦'}
        </button>
      </div>

      {response && (
        <div style={styles.response} className="fade-in">
          <div style={styles.responseLabel}>✦ AI Response</div>
          <div style={styles.responseText}>{response}</div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrap: { maxWidth: 560, margin: '0 auto' },
  title: { fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 400, marginBottom: 8 },
  desc: { color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6, marginBottom: 20 },
  emptyWrap: { textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)', fontSize: 14 },
  suggestions: { display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  chip: {
    fontSize: 12, padding: '7px 14px', borderRadius: 20,
    border: '1px solid var(--border)', background: 'transparent',
    color: 'var(--text-muted)', cursor: 'pointer', transition: 'all 0.2s',
    fontFamily: 'inherit',
  },
  inputWrap: { display: 'flex', flexDirection: 'column', gap: 10 },
  input: {
    width: '100%', fontSize: 15, padding: '12px 14px', borderRadius: 8,
    border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)',
    resize: 'vertical', lineHeight: 1.55, fontFamily: 'inherit',
  },
  askBtn: {
    fontSize: 14, fontWeight: 600, padding: '12px 20px', borderRadius: 8,
    border: 'none', background: 'var(--accent)', color: 'var(--bg)',
    cursor: 'pointer', alignSelf: 'flex-end',
  },
  response: {
    marginTop: 20, padding: 20, borderRadius: 10,
    border: '1px solid var(--border)', background: 'var(--surface)',
  },
  responseLabel: {
    fontSize: 11, fontWeight: 600, color: 'var(--accent)',
    textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10,
  },
  responseText: { fontSize: 14, lineHeight: 1.7, whiteSpace: 'pre-wrap' },
};
