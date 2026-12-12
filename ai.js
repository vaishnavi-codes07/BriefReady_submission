export const config = { path: "/api/ai" };
const MODEL = Netlify.env.get("ANTHROPIC_MODEL") || "claude-sonnet-4-6";
const mask = (s) => String(s).replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]").replace(/\+?\d[\d\s().-]{7,}\d/g, "[phone]");
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

const SYS = (lang) => `You help freelancers. Write in ${lang === "hi" ? "Hindi (Devanagari)" : "English"}, but keep any "quote" fields verbatim from the source text. Text may mix English and Hindi/Hinglish. Reply with ONLY valid JSON, no markdown.`;
const PROMPTS = {
  analyze: (b) => `Client message:\n"""${mask(b.text).slice(0, 6000)}"""\nReturn JSON: {"title":"short project name","confirmed":[{"text":"what client clearly said","quote":"exact words"}],"unclear":[{"text":"vague detail and why","quote":"exact vague words"}],"missing":[{"item":"what was not mentioned (budget, deadline, pages, content, etc.)"}],"questions":["up to 8 follow-up questions, most important first"]}`,
  plan: (b) => `Confirmed brief:\n${mask(b.brief).slice(0, 4000)}\nReturn JSON: {"milestones":[{"phase":"name","duration":"e.g. 3 days","tasks":["..."]}],"notIncluded":["explicit out-of-scope items typical for this project type, 6-10"]}. Use 3-6 milestones. Do not invent facts about the client.`,
  scope: (b) => `Baseline brief:\n${mask(b.brief).slice(0, 4000)}\nNot included list: ${JSON.stringify((b.notIncluded || []).slice(0, 20))}\nNew client message:\n"""${mask(b.message).slice(0, 3000)}"""\nFind requests in the new message that go beyond the baseline (extra work, features, revisions, faster deadline). Return JSON: {"verdict":"one short sentence","flags":[{"quote":"exact words from new message","reason":"why it is extra","briefRef":"related brief line or Not included item, or empty","severity":"low|medium|high"}]}. If nothing is extra, flags is [].`,
};

export default async (req) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  const key = Netlify.env.get("ANTHROPIC_API_KEY");
  if (!key) return json({ error: "Server is missing ANTHROPIC_API_KEY." }, 500);
  const b = await req.json().catch(() => null);
  if (!b || !PROMPTS[b.action]) return json({ error: "Bad request" }, 400);
  if (b.action === "analyze" && !String(b.text || "").trim()) return json({ error: "Empty message" }, 400);
  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({ model: MODEL, max_tokens: 2000, system: SYS(b.lang), messages: [{ role: "user", content: PROMPTS[b.action](b) }] }),
    });
    if (!r.ok) return json({ error: "AI service error. Try again shortly." }, 502);
    const d = await r.json();
    const txt = (d.content || []).map((c) => c.text || "").join("").replace(/```json|```/g, "").trim();
    const out = JSON.parse(txt);
    if (b.action === "plan") { out.milestones ||= []; out.notIncluded ||= []; }
    return json(out);
  } catch {
    return json({ error: "Could not read the AI response. Try again." }, 502);
  }
};
