import { Client } from "@elastic/elasticsearch";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env ${name}`);
  return v;
}

const node = requireEnv("ES_NODE");
const index = requireEnv("ES_INDEX");
const apiKey = requireEnv("ES_API_KEY");

export const es = new Client({
  node,
  auth: { apiKey },
});

export const ES_INDEX = index;
