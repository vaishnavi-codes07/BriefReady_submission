import { getStore } from "@netlify/blobs";
export const config = { path: "/api/link" };
const TTL = 7 * 24 * 60 * 60 * 1000;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
const rid = () => crypto.randomUUID().replace(/-/g, "");

export default async (req) => {
  const store = getStore("client-links");
  const url = new URL(req.url);
  if (req.method === "POST") {
    const b = await req.json().catch(() => ({}));
    if (!b.id) { // create a link (freelancer)
      const questions = (b.questions || []).slice(0, 15).map((q) => String(q).slice(0, 300));
      if (!questions.length) return json({ error: "No questions" }, 400);
      const id = rid().slice(0, 16), token = rid();
      await store.setJSON(id, { title: String(b.title || "Project").slice(0, 120), questions, answers: questions.map(() => ""), token, expires: Date.now() + TTL, submitted: false });
      return json({ id, token });
    }
    const d = await store.get(String(b.id), { type: "json" }); // submit answers (client)
    if (!d || d.expires < Date.now()) return json({ error: "Link expired" }, 410);
    d.answers = d.questions.map((_, i) => String((b.answers || [])[i] || "").slice(0, 1500));
    d.submitted = true;
    await store.setJSON(String(b.id), d);
    return json({ ok: true });
  }
  if (req.method === "GET") {
    const id = url.searchParams.get("id"), token = url.searchParams.get("token");
    const d = id ? await store.get(id, { type: "json" }) : null;
    if (!d) return json({ error: "Link not found" }, 404);
    if (d.expires < Date.now()) { await store.delete(id); return json({ error: "Link expired" }, 410); }
    if (token) return token === d.token ? json({ answers: d.answers, submitted: d.submitted }) : json({ error: "Forbidden" }, 403);
    return json({ title: d.title, questions: d.questions, answers: d.answers });
  }
  return json({ error: "Method not allowed" }, 405);
};
