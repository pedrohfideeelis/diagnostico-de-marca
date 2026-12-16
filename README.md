# Landing · Diagnóstico de marca (@ophfidelis)

Página única + uma função que salva cada pedido no Notion, no banco
**Leads · Diagnóstico de Marca** (dentro do PEDRO FIDELIS — HUB Central).

## Arquivos
- `index.html`: a página (copy, visual, formulário, botão de WhatsApp)
- `api/lead.js`: recebe o formulário e cria a linha no Notion
- `package.json`: só avisa a Vercel que é Node moderno

## 1. Criar a chave do Notion (uma vez, ~3 min)
1. Abra https://www.notion.so/profile/integrations → **Nova integração**
2. Nome: `Landing diagnóstico`, tipo **Interna**, workspace o seu → Salvar
3. Copie o **Token de integração interna** (começa com `ntn_` ou `secret_`)
4. No Notion, abra o banco **Leads · Diagnóstico de Marca** → menu `•••` → **Conexões** → adicione `Landing diagnóstico`

## 2. Subir na Vercel
Opção A, terminal (na pasta do projeto):
```
npx vercel
```
Responda as perguntas (pode aceitar o padrão). Depois:
```
npx vercel env add NOTION_TOKEN production
npx vercel --prod
```

Opção B, painel: suba a pasta pra um repositório no GitHub e importe em
vercel.com/new. Em **Settings → Environment Variables** crie `NOTION_TOKEN`
com o token do passo 1 e faça um **Redeploy**.

## 3. Testar
Preencha o formulário com seus dados. Deve aparecer a tela "Recebido" e uma
linha nova no banco do Notion com status **Novo**. Depois apague a linha de teste.

## Links
- Bio: `https://SEU-DOMINIO.vercel.app` (Origem = Bio)
- DM de prospecção: `https://SEU-DOMINIO.vercel.app/?origem=dm` (Origem = DM prospecção)

## Coisas pra saber
- **Prazo:** pedidos até 08/01 mostram entrega até 15/01 (fila das férias, 24/12 a 06/01);
  depois disso, 7 dias após o pedido. Pra mudar, edite `2027-01-15` em `api/lead.js` e
  em `obrigado.html`. O aviso de férias da página de obrigado some sozinho depois de 06/01.
- **Página de obrigado:** `obrigado.html`. Pra ver o design sem enviar o form, abra
  `obrigado.html?nome=Pedro`.
- **Behance:** troque o link `https://www.behance.net/` em `obrigado.html` pelo seu perfil.
- **Fontes:** Quinn e Widdershins já estão em `fonts/` (convertidas pra woff2). Confirme que a licença delas permite uso web.
- **WhatsApp do botão de dúvida:** (62) 99450-0960, em `index.html` (procure `wa.me`).
