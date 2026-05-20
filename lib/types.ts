export interface ModelConfig {
  id: string;
  label: string;
}

export interface AppConfig {
  models: ModelConfig[];
}

export interface ChatRequestBody {
  model: string;
  messages: Array<{ role: string; content: string }>;
  stream?: boolean;
}

export interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  headers?: Record<string, string>;
  body?: Record<string, string>;
  example?: ChatRequestBody;
  response?: { status: number; body: unknown };
  errors?: Array<{ status: number; description: string }>;
}

export interface ApiDocs {
  name: string;
  version: string;
  description: string;
  baseUrl: string;
  cors: Record<string, string>;
  endpoints: ApiEndpoint[];
  static: Record<string, string>;
  environment: Record<string, string>;
}
