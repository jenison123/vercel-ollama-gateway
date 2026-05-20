import { getAllowedModels } from "./config.js";
import type { ApiDocs } from "./types.js";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function methodClass(method: string): string {
  return method.toLowerCase();
}

export function renderApiDocsHtml(docs: ApiDocs): string {
  const models = getAllowedModels();
  const baseUrl = escapeHtml(docs.baseUrl);

  const endpointCards = docs.endpoints
    .map((endpoint) => {
      const example = endpoint.example
        ? `<pre><code>${escapeHtml(JSON.stringify(endpoint.example, null, 2))}</code></pre>`
        : "";

      const errors = endpoint.errors?.length
        ? `<ul class="errors">${endpoint.errors
            .map(
              (error) =>
                `<li><span class="status status--${error.status}">${error.status}</span> ${escapeHtml(error.description)}</li>`,
            )
            .join("")}</ul>`
        : "";

      return `
        <article class="endpoint">
          <div class="endpoint__head">
            <span class="method method--${methodClass(endpoint.method)}">${escapeHtml(endpoint.method)}</span>
            <code class="path">${escapeHtml(endpoint.path)}</code>
          </div>
          <p>${escapeHtml(endpoint.description)}</p>
          ${example}
          ${errors}
        </article>
      `;
    })
    .join("");

  const modelTags = models
    .map(
      (model) =>
        `<span class="model-tag" title="${escapeHtml(model.id)}">${escapeHtml(model.label)}</span>`,
    )
    .join("");

  const curlExample = escapeHtml(`curl -X POST ${docs.baseUrl}/api/chat \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gemma3:12b",
    "messages": [{ "role": "user", "content": "Привет!" }],
    "stream": false
  }'`);

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(docs.name)}</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #0b0f14;
      --panel: #121821;
      --panel-2: #171f2b;
      --border: #243041;
      --text: #e7edf5;
      --muted: #93a4b8;
      --accent: #6ee7b7;
      --accent-2: #38bdf8;
      --get: #34d399;
      --post: #60a5fa;
      --options: #a78bfa;
      --shadow: 0 24px 80px rgba(0, 0, 0, 0.35);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      font: 16px/1.6 Inter, system-ui, -apple-system, sans-serif;
      background:
        radial-gradient(circle at top left, rgba(56, 189, 248, 0.12), transparent 30%),
        radial-gradient(circle at top right, rgba(110, 231, 183, 0.1), transparent 28%),
        var(--bg);
      color: var(--text);
    }

    .wrap {
      max-width: 980px;
      margin: 0 auto;
      padding: 48px 20px 72px;
    }

    .hero {
      padding: 32px;
      border: 1px solid var(--border);
      border-radius: 24px;
      background: linear-gradient(180deg, rgba(255,255,255,0.03), transparent), var(--panel);
      box-shadow: var(--shadow);
    }

    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 12px;
      border-radius: 999px;
      background: rgba(110, 231, 183, 0.12);
      color: var(--accent);
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.02em;
    }

    h1 {
      margin: 18px 0 10px;
      font-size: clamp(2rem, 4vw, 3rem);
      line-height: 1.1;
      letter-spacing: -0.03em;
    }

    .lead {
      margin: 0;
      max-width: 62ch;
      color: var(--muted);
      font-size: 1.05rem;
    }

    .meta {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 24px;
    }

    .meta-card {
      flex: 1 1 220px;
      padding: 16px 18px;
      border: 1px solid var(--border);
      border-radius: 16px;
      background: var(--panel-2);
    }

    .meta-card__label {
      display: block;
      margin-bottom: 6px;
      color: var(--muted);
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }

    .meta-card__value {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-all;
    }

    section {
      margin-top: 28px;
      padding: 28px;
      border: 1px solid var(--border);
      border-radius: 24px;
      background: var(--panel);
    }

    h2 {
      margin: 0 0 18px;
      font-size: 1.25rem;
    }

    .endpoint + .endpoint {
      margin-top: 18px;
      padding-top: 18px;
      border-top: 1px solid var(--border);
    }

    .endpoint__head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }

    .method {
      display: inline-flex;
      min-width: 72px;
      justify-content: center;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
    }

    .method--get { background: rgba(52, 211, 153, 0.15); color: var(--get); }
    .method--post { background: rgba(96, 165, 250, 0.15); color: var(--post); }
    .method--options { background: rgba(167, 139, 250, 0.15); color: var(--options); }

    .path {
      padding: 6px 10px;
      border-radius: 10px;
      background: rgba(255,255,255,0.04);
      font-size: 14px;
    }

    p { margin: 0 0 12px; color: var(--muted); }

    pre {
      margin: 0;
      padding: 16px;
      overflow: auto;
      border-radius: 16px;
      background: #0a1018;
      border: 1px solid var(--border);
    }

    code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 13px;
      color: #dbeafe;
    }

    .errors {
      margin: 12px 0 0;
      padding-left: 18px;
      color: var(--muted);
    }

    .status {
      display: inline-flex;
      min-width: 42px;
      justify-content: center;
      margin-right: 8px;
      padding: 2px 8px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
    }

    .status--400 { background: rgba(251, 191, 36, 0.15); color: #fbbf24; }
    .status--500 { background: rgba(248, 113, 113, 0.15); color: #f87171; }

    .models {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .model-tag {
      padding: 6px 10px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: rgba(255,255,255,0.03);
      color: var(--text);
      font-size: 13px;
    }

    .footer {
      margin-top: 18px;
      color: var(--muted);
      font-size: 14px;
    }

    a { color: var(--accent-2); text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main class="wrap">
    <header class="hero">
      <div class="badge">Ollama Gateway · v${escapeHtml(docs.version)}</div>
      <h1>${escapeHtml(docs.name)}</h1>
      <p class="lead">${escapeHtml(docs.description)} CORS открыт для всех источников.</p>

      <div class="meta">
        <div class="meta-card">
          <span class="meta-card__label">Base URL</span>
          <span class="meta-card__value">${baseUrl}</span>
        </div>
        <div class="meta-card">
          <span class="meta-card__label">Моделей доступно</span>
          <span class="meta-card__value">${models.length}</span>
        </div>
        <div class="meta-card">
          <span class="meta-card__label">CORS</span>
          <span class="meta-card__value">Access-Control-Allow-Origin: *</span>
        </div>
      </div>
    </header>

    <section>
      <h2>Эндпоинты</h2>
      ${endpointCards}
    </section>

    <section>
      <h2>Пример запроса</h2>
      <pre><code>${curlExample}</code></pre>
    </section>

    <section>
      <h2>Разрешённые модели</h2>
      <div class="models">${modelTags}</div>
      <p class="footer">Полный JSON-список: <a href="${baseUrl}/api/models">${baseUrl}/api/models</a></p>
    </section>
  </main>
</body>
</html>`;
}
