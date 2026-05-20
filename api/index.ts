import { handleOptions, htmlResponse } from "../lib/cors.js";
import { renderApiDocsHtml } from "../lib/docs-html.js";
import { getApiDocs } from "../lib/docs.js";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  return htmlResponse(renderApiDocsHtml(getApiDocs(url.origin)));
}

export async function OPTIONS(request: Request): Promise<Response> {
  return handleOptions(request);
}
