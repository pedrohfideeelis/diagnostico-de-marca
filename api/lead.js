// Recebe o formulário da landing e cria uma linha no banco
// "Leads · Diagnóstico de Marca" do Notion.
// Variáveis de ambiente na Vercel:
//   NOTION_TOKEN  -> chave da integração interna do Notion (secret_... ou ntn_...)
//   NOTION_DB_ID  -> id do banco (já vem preenchido abaixo como padrão)

const DB_ID = process.env.NOTION_DB_ID || "43854dd2e3128196b899c83a21e739e8";

// Prazo: até 15/01/2027 (fila das férias) ou 7 dias depois do pedido, o que vier depois.
export function prazoDeEntrega(hoje = new Date()) {
  const piso = new Date("2027-01-15T12:00:00-03:00");
  const maisSete = new Date(hoje.getTime() + 7 * 24 * 60 * 60 * 1000);
  const prazo = maisSete > piso ? maisSete : piso;
  return prazo.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }); // AAAA-MM-DD
}

const limpa = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, erro: "método não permitido" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  body = body || {};

  // Honeypot: campo invisível que só robô preenche.
  if (body.site) return res.status(200).json({ ok: true, prazo: prazoDeEntrega() });

  const nome = limpa(body.nome, 120);
  let instagram = limpa(body.instagram, 60).replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/\/.*$/, "");
  if (instagram && !instagram.startsWith("@")) instagram = "@" + instagram;
  const whatsapp = limpa(body.whatsapp, 30);
  const incomodo = limpa(body.incomodo, 1800);
  const origem = { dm: "DM prospecção", bio: "Bio" }[limpa(body.origem, 10).toLowerCase()] || "Outro";

  const digitos = whatsapp.replace(/\D/g, "");
  if (!nome || instagram.length < 2 || digitos.length < 10 || !incomodo) {
    return res.status(400).json({ ok: false, erro: "Preenche todos os campos aí, por favor." });
  }

  if (!process.env.NOTION_TOKEN) {
    return res.status(500).json({ ok: false, erro: "Configuração pendente (NOTION_TOKEN)." });
  }

  const prazo = prazoDeEntrega();
  const texto = (content) => [{ type: "text", text: { content } }];

  const r = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      parent: { database_id: DB_ID },
      properties: {
        "Nome": { title: texto(nome) },
        "Instagram": { rich_text: texto(instagram) },
        "WhatsApp": { phone_number: whatsapp },
        "Maior incômodo": { rich_text: texto(incomodo) },
        "Status": { status: { name: "Novo" } },
        "Origem": { select: { name: origem } },
        "Prazo de entrega": { date: { start: prazo } },
      },
    }),
  });

  if (!r.ok) {
    console.error("Notion respondeu", r.status, await r.text());
    return res.status(502).json({ ok: false, erro: "Deu ruim aqui do meu lado. Tenta de novo ou me chama no zap." });
  }

  return res.status(200).json({ ok: true, prazo });
}
