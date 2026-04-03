// netlify/functions/ask.js
// Serverless function to proxy AI requests — keeps ANTHROPIC_API_KEY secret

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  try {
    const { query, bookSummary } = await req.json();

    if (!query || !bookSummary) {
      return new Response(JSON.stringify({ error: 'Missing query or bookSummary' }), { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'API key not configured' }), { status: 500 });
    }

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: `You are a helpful literary assistant. The user has a personal book collection log. Here it is:\n\n${bookSummary}\n\nAnswer questions about their reading habits, give recommendations based on their tastes, find patterns, or discuss any book in their collection. Be warm, concise, and insightful.`,
        messages: [{ role: 'user', content: query }],
      }),
    });

    const data = await res.json();
    const text = data.content
      ?.map((item) => (item.type === 'text' ? item.text : ''))
      .filter(Boolean)
      .join('\n');

    return new Response(JSON.stringify({ response: text || 'No response generated.' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: 'Internal server error' }), { status: 500 });
  }
};

export const config = {
  path: '/.netlify/functions/ask',
};
