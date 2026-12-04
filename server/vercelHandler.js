export function withJsonPost(label, handler) {
  return async function POST(request) {
    let body = {};
    try {
      body = await request.json();
    } catch {
      return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    try {
      const result = await handler(body);
      return Response.json(result);
    } catch (err) {
      console.error(`[${label}] error:`, err?.message || err);
      const status = err?.statusCode || 500;
      return Response.json(
        { error: err?.message || 'AI service request failed.' },
        { status }
      );
    }
  };
}
