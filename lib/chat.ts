import { isModelAllowed } from "./config.js";
import { corsHeaders, jsonResponse } from "./cors.js";
import type { ChatRequestBody } from "./types.js";

const OLLAMA_API_URL = "https://ollama.com/api/chat";

export async function postChat(request: Request): Promise<Response> {
  const apiKey = process.env.OLLAMA_API_KEY;

  if (!apiKey) {
    return jsonResponse({ error: "OLLAMA_API_KEY is not configured" }, 500);
  }

  let body: ChatRequestBody;

  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const { model, messages } = body;

  if (!model || !Array.isArray(messages)) {
    return jsonResponse(
      { error: "Fields 'model' and 'messages' are required" },
      400,
    );
  }

  if (!isModelAllowed(model)) {
    return jsonResponse(
      { error: `Model '${model}' is not allowed. Use GET /api/models.` },
      400,
    );
  }

  try {
    const response = await fetch(OLLAMA_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });

    const text = await response.text();

    return new Response(text, {
      status: response.status,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return jsonResponse({ error: message }, 500);
  }
}
