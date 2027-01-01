/**
 * --------------------------------------------------------------------------- *
 *                     Copyright (c) by BookOfFretsX 2026                      *
 * --------------------------------------------------------------------------- *
 * @license https://github.com/TheAncientOwl/book-of-frets-x/blob/main/LICENSE
 * @file instrument-audio.ts
 * @author Alexandru Delegeanu
 * @version 1.0
 * @description Shared sampled instrument playback helpers.
 */
type ToneModule = typeof import('tone');

function createSampler(tone: ToneModule) {
  return new tone.Sampler({
    urls: {
      E2: 'E2.mp3',
      A2: 'A2.mp3',
      D3: 'D3.mp3',
      G3: 'G3.mp3',
      B3: 'B3.mp3',
      E4: 'E4.mp3',
    },
    baseUrl:
      'https://cdn.jsdelivr.net/gh/gleitz/midi-js-soundfonts@gh-pages/MusyngKite/acoustic_guitar_steel-mp3/',
  }).toDestination();
}

let toneModule: ToneModule | undefined;
let toneModulePromise: Promise<ToneModule> | undefined;
let sampler: ReturnType<typeof createSampler> | undefined;

async function getAudio() {
  const tone = toneModule ?? (toneModule = await (toneModulePromise ??= import('tone')));
  sampler ??= createSampler(tone);
  return { tone, sampler };
}

/** Prepare the shared sampler without starting audio outside a user gesture. */
export async function initializeInstrumentAudio(): Promise<void> {
  await getAudio();
}

/** Play a named note after resuming the audio context from a user gesture. */
export async function playInstrumentNote(note: string): Promise<void> {
  const { tone, sampler } = await getAudio();
  await tone.start();
  sampler.triggerAttackRelease(note, '2n');
}
