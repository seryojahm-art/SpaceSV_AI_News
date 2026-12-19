import { json } from './_auth.js';
export async function onRequestGet() {
  return json({ imageSearchReady: true, imageProvider: 'Wikimedia Commons' });
}
