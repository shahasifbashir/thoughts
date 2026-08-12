// Cloudflare Pages Function backing /api/thoughts with a KV namespace.
// The whole list is stored as one JSON blob under the "thoughts" key.
const KEY = "thoughts";

export async function onRequestGet({ env }) {
  const data = (await env.THOUGHTS.get(KEY)) || "[]";
  return new Response(data, {
    headers: { "Content-Type": "application/json" },
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }
  const { title, description } = body;
  if (!title || !description) {
    return new Response(
      JSON.stringify({ error: "title and description required" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const thoughts = JSON.parse((await env.THOUGHTS.get(KEY)) || "[]");
  thoughts.push({ title, description, createdAt: Date.now() });
  await env.THOUGHTS.put(KEY, JSON.stringify(thoughts));

  return new Response(JSON.stringify({ ok: true }), {
    status: 201,
    headers: { "Content-Type": "application/json" },
  });
}
