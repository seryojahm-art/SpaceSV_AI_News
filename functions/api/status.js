import { json } from './_auth.js';
export async function onRequestGet({ env }) {
  return json({
    textReady: Boolean(env.AI_API_BASE_URL && env.AI_API_KEY && env.AI_MODEL),
    imageReady: Boolean(env.IMAGE_API_BASE_URL && env.IMAGE_API_KEY && env.IMAGE_MODEL)
  });
}
