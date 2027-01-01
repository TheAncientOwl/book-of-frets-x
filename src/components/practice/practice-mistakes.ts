/**
 * --------------------------------------------------------------------------- *
 *                     Copyright (c) by BookOfFretsX 2026                      *
 * --------------------------------------------------------------------------- *
 * @license https://github.com/TheAncientOwl/book-of-frets-x/blob/main/LICENSE
 * @file practice-mistakes.ts
 * @author Alexandru Delegeanu
 * @version 1.1
 * @description Practice mistake history types and storage helpers.
 */
export type PracticeInstrument = 'guitar' | 'ukulele' | 'bass';

type SpotMiss = {
  note: string;
  stringIndex: number;
  fret: number;
  misses: number;
};

type ChordMiss = {
  misses: number;
};

type PracticeMistakes = {
  spots: Record<string, SpotMiss>;
  chords: Record<string, ChordMiss>;
};

const STORAGE_KEY = 'v1-bfx-practice-mistakes';
const EMPTY_MISTAKES: PracticeMistakes = { spots: {}, chords: {} };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object';
}

function isPracticeMistakes(value: unknown): value is PracticeMistakes {
  if (!isRecord(value) || !isRecord(value.spots) || !isRecord(value.chords)) return false;

  const validSpots = Object.values(value.spots).every(
    spot =>
      isRecord(spot) &&
      typeof spot.note === 'string' &&
      Number.isInteger(spot.stringIndex) &&
      Number.isInteger(spot.fret) &&
      Number.isInteger(spot.misses) &&
      Number(spot.misses) > 0,
  );
  const validChords = Object.values(value.chords).every(
    chord => isRecord(chord) && Number.isInteger(chord.misses) && Number(chord.misses) > 0,
  );

  return validSpots && validChords;
}

function getStorageKey(instrument: PracticeInstrument): string {
  return instrument === 'guitar' ? STORAGE_KEY : `${instrument}-${STORAGE_KEY}`;
}

function loadMistakes(instrument: PracticeInstrument): PracticeMistakes {
  const saved = localStorage.getItem(getStorageKey(instrument));
  if (!saved) return { spots: {}, chords: {} };

  try {
    const parsed: unknown = JSON.parse(saved);
    if (isPracticeMistakes(parsed)) return parsed;
    console.error('Practice mistake history has an invalid format.');
  } catch (error) {
    console.error('Unable to read practice mistake history.', error);
  }

  return { spots: {}, chords: {} };
}

function saveMistakes(instrument: PracticeInstrument, mistakes: PracticeMistakes): void {
  try {
    localStorage.setItem(getStorageKey(instrument), JSON.stringify(mistakes));
  } catch (error) {
    console.error('Unable to save practice mistake history.', error);
  }

  window.dispatchEvent(
    new CustomEvent('practice:mistakes-updated', {
      detail: { instrument },
    }),
  );
}

export function getPracticeMistakes(instrument: PracticeInstrument): PracticeMistakes {
  return loadMistakes(instrument);
}

export function recordSpotMiss(
  instrument: PracticeInstrument,
  note: string,
  stringIndex: number,
  fret: number,
): void {
  if (
    !note ||
    !Number.isInteger(stringIndex) ||
    stringIndex < 0 ||
    !Number.isInteger(fret) ||
    fret < 0
  )
    return;

  const mistakes = loadMistakes(instrument);
  const key = `${stringIndex}:${fret}`;
  const previous = mistakes.spots[key];
  mistakes.spots[key] = {
    note,
    stringIndex,
    fret,
    misses: (previous?.misses ?? 0) + 1,
  };
  saveMistakes(instrument, mistakes);
}

export function recordChordMiss(instrument: PracticeInstrument, chord: string): void {
  if (!chord) return;

  const mistakes = loadMistakes(instrument);
  mistakes.chords[chord] = {
    misses: (mistakes.chords[chord]?.misses ?? 0) + 1,
  };
  saveMistakes(instrument, mistakes);
}

export function clearPracticeMistakes(instrument: PracticeInstrument): void {
  localStorage.removeItem(getStorageKey(instrument));
  saveMistakes(instrument, EMPTY_MISTAKES);
}
