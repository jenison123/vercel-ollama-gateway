import { getAllowedModels } from "./config.js";
import { jsonResponse } from "./cors.js";

export function getModels(): Response {
  return jsonResponse({ models: getAllowedModels() });
}
