import { postChat } from "../lib/chat.js";
import { handleOptions } from "../lib/cors.js";

export async function POST(request: Request): Promise<Response> {
  return postChat(request);
}

export async function OPTIONS(request: Request): Promise<Response> {
  return handleOptions(request);
}
