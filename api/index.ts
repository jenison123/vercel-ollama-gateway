import { handleOptions, jsonResponse } from "../lib/cors.js";
import { getApiDocs } from "../lib/docs.js";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  return jsonResponse(getApiDocs(url.origin));
}

export async function OPTIONS(): Promise<Response> {
  return handleOptions();
}
