// What animals stand on. On a cart the boards are their ground: while `deck.f` is set, x and z are places on it and nothing there is wet.
import { height as ground, offshore as sea, fresh as water } from './island.js';
export const deck = { f: null };
export const height = (x, z) => deck.f ? deck.f(x, z) : ground(x, z);
export const offshore = (x, z) => deck.f ? -99 : sea(x, z);
export const fresh = (x, z) => deck.f ? 99 : water(x, z);
