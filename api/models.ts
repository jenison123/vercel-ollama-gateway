import { handleOptions } from "../lib/cors.js";
import { getModels } from "../lib/models.js";

export async function GET(): Promise<Response> {
  return getModels();
}

export async function OPTIONS(): Promise<Response> {
  return handleOptions();
}
