import { json } from './_auth.js';
export async function onRequestGet({ env }) {
  return json({
    imageReady: Boolean(env.IMAGE_API_BASE_URL && env.IMAGE_API_KEY && env.IMAGE_MODEL)
  });
}
