/**
 * Every image's credit, in its own chunk: `loadImageCredits()` imports this module, so credits
 * don't count towards the entry. The emitted pages that show images preload the chunk
 * (scripts/emit-route-html.ts), and the service worker precaches it (ADR-0003).
 */
export { imageCredits } from 'virtual:image-credits';
