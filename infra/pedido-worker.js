// Marulho: recebe o pedido da loja e entrega no WhatsApp da Laura.
// O número da Laura NUNCA fica no site: vive aqui, como segredo do Worker.
//
// Cloudflare Worker (gratuito). Segredos (wrangler secret put):
//   LAURA_FONE    número com DDI, só dígitos (ex.: 55859XXXXXXXX)
//   CALLMEBOT_KEY chave que o CallMeBot entrega à Laura ao ativar o número dela
// Variável comum: ORIGEM_PERMITIDA = https://rafasdiass.github.io
//
// Ativação do CallMeBot (uma vez, pela Laura): salvar o contato do CallMeBot e
// mandar "I allow callmebot to send me messages" pelo WhatsApp; ele responde com a chave.
export default {
  async fetch(req, env) {
    const origem = env.ORIGEM_PERMITIDA || "";
    const cors = { "Access-Control-Allow-Origin": origem, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Vary": "Origin" };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (req.method !== "POST" || req.headers.get("Origin") !== origem) return new Response("negado", { status: 403, headers: cors });
    let d; try { d = await req.json(); } catch { return new Response("json invalido", { status: 400, headers: cors }); }
    const msg = String(d.mensagem || "").slice(0, 1500);
    if (msg.length < 20 || !d.nome || !d.telefone) return new Response("incompleto", { status: 422, headers: cors });
    const url = "https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(env.LAURA_FONE) + "&apikey=" + encodeURIComponent(env.CALLMEBOT_KEY) + "&text=" + encodeURIComponent(msg);
    const r = await fetch(url);
    return new Response(r.ok ? "ok" : "falha", { status: r.ok ? 200 : 502, headers: cors });
  },
};
