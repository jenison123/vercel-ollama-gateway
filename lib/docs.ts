import type { ApiDocs } from "./types.js";

export function getApiDocs(baseUrl: string): ApiDocs {
  const origin = baseUrl.replace(/\/$/, "");

  return {
    name: "Vanilla AI Chat API",
    version: "1.0.0",
    description:
      "Прокси к Ollama Cloud с whitelist моделей из config.json.",
    baseUrl: origin,
    cors: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
    endpoints: [
      {
        method: "GET",
        path: "/",
        description: "Документация API (этот объект).",
      },
      {
        method: "GET",
        path: "/api/models",
        description: "Список разрешённых моделей из config.json.",
        response: {
          status: 200,
          body: {
            models: [{ id: "gemma3:12b-cloud", label: "Gemma 3 12B Cloud" }],
          },
        },
      },
      {
        method: "POST",
        path: "/api/chat",
        description: "Отправка сообщений в Ollama Cloud.",
        headers: {
          "Content-Type": "application/json",
        },
        body: {
          model: "string (обязательно, должна быть в config.json)",
          messages: "array (обязательно) — { role, content }",
          stream: "boolean (необязательно, по умолчанию false)",
        },
        example: {
          model: "gemma3:12b-cloud",
          messages: [{ role: "user", content: "Привет!" }],
          stream: false,
        },
        errors: [
          {
            status: 400,
            description: "Неверное тело запроса или модель не разрешена",
          },
          {
            status: 500,
            description: "OLLAMA_API_KEY не задан или ошибка Ollama",
          },
        ],
      },
      {
        method: "OPTIONS",
        path: "/*",
        description: "Preflight для CORS. Ответ 204.",
      },
    ],
    static: {},
    environment: {
      OLLAMA_API_KEY: "Bearer-токен для https://ollama.com/api/chat",
    },
  };
}
