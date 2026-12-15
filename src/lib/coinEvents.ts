import type { TxType } from '../types';

/**
 * A tiny event channel between the UI and the 3D scene: adding a transaction
 * makes a coin pop off the stack. Using EventTarget keeps three.js out of the
 * main bundle and avoids re-rendering React for an animation cue.
 */
const channel = new EventTarget();

export const emitCoinPop = (kind: TxType) => channel.dispatchEvent(new CustomEvent<TxType>('pop', { detail: kind }));

export const onCoinPop = (listener: (kind: TxType) => void) => {
  const handler = (e: Event) => listener((e as CustomEvent<TxType>).detail);
  channel.addEventListener('pop', handler);
  return () => channel.removeEventListener('pop', handler);
};
