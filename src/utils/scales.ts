/**
 * --------------------------------------------------------------------------- *
 *                     Copyright (c) by BookOfFretsX 2026                      *
 * --------------------------------------------------------------------------- *
 * @license https://github.com/TheAncientOwl/book-of-frets-x/blob/main/LICENSE
 * @file scales.ts
 * @author Alexandru Delegeanu
 * @version 1.2
 * @description Tonal scale metadata and instrument fretboard mapping.
 */
import { Interval, Note, Scale } from 'tonal';

/** Standard instrument tunings, ordered from the highest visual string to the lowest. */
export const TUNINGS = {
  guitar: ['E4', 'B3', 'G3', 'D3', 'A2', 'E2'],
  bass: ['G2', 'D2', 'A1', 'E1'],
  ukulele: ['A4', 'E4', 'C4', 'G4'],
} as const;

/** Scale details for a root and scale name. */
export interface ScaleInfo {
  name: string;
  root: string;
  notes: string[];
  intervals: string[];
  chromas: number[];
}

/** A matching note position on a fretted instrument. */
export interface FretboardPosition {
  stringIndex: number;
  fret: number;
  note: string;
  octave: number;
  interval: string;
  isRoot: boolean;
}

/** A five-fret window of scale notes on the fretboard. */
export interface FretboardPattern {
  startFret: number;
  endFret: number;
  positions: FretboardPosition[];
}

const PATTERN_FRET_SPAN = 5;

/** Return all scale names known to Tonal, sorted alphabetically. */
export function getAllScales(): string[] {
  return Scale.names()
    .slice()
    .sort((a, b) => a.localeCompare(b));
}

/** Return scale notes and pitch classes for the requested root and scale. */
export function getScaleInfo(root: string, scaleName: string): ScaleInfo {
  const scale = Scale.get(`${root} ${scaleName}`);
  if (scale.empty || !scale.tonic) {
    throw new RangeError(`Unknown scale: "${root} ${scaleName}".`);
  }

  const chromas = scale.notes.map(note => {
    const chroma = Note.chroma(note);
    if (chroma === null) throw new Error(`Tonal returned an invalid scale note: "${note}".`);
    return chroma;
  });

  return {
    name: scale.name,
    root: scale.tonic,
    notes: scale.notes.slice(),
    intervals: scale.intervals.slice(),
    chromas,
  };
}

/** Return every scale position on a fretboard, with strings ordered highest to lowest. */
export function getFretboardPositions(
  root: string,
  scaleName: string,
  tuning: readonly string[] = TUNINGS.guitar,
  maxFrets = 15,
): FretboardPosition[] {
  if (!Number.isInteger(maxFrets) || maxFrets < 0) {
    throw new RangeError('maxFrets must be a non-negative integer.');
  }
  if (tuning.length === 0) {
    throw new RangeError('Tuning must contain at least one string.');
  }

  const scaleInfo = getScaleInfo(root, scaleName);
  const rootChroma = Note.chroma(scaleInfo.root);
  if (rootChroma === null)
    throw new Error(`Tonal returned an invalid scale root: "${scaleInfo.root}".`);

  const notesByChroma = new Map<number, { note: string; interval: string }>();
  const intervalsByChroma = new Map<number, string>();
  scaleInfo.intervals.forEach(interval => {
    const semitones = Interval.semitones(interval);
    if (semitones !== null) intervalsByChroma.set((rootChroma + semitones) % 12, interval);
  });
  scaleInfo.notes.forEach((note, index) => {
    const chroma = scaleInfo.chromas[index];
    const interval = intervalsByChroma.get(chroma) ?? scaleInfo.intervals[index];
    if (!interval) throw new Error(`Tonal returned no interval for scale note "${note}".`);
    notesByChroma.set(chroma, { note, interval });
  });

  return tuning.flatMap((openString, stringIndex) => {
    const openMidi = Note.midi(openString);
    if (openMidi === null) {
      throw new RangeError(`Invalid tuning note "${openString}" at string index ${stringIndex}.`);
    }

    return Array.from({ length: maxFrets + 1 }, (_, fret) => {
      const midi = openMidi + fret;
      const scaleNote = notesByChroma.get(midi % 12);
      if (!scaleNote) return null;

      return {
        stringIndex,
        fret,
        note: scaleNote.note,
        octave: Math.floor(midi / 12) - 1,
        interval: scaleNote.interval,
        isRoot: midi % 12 === rootChroma,
      };
    }).filter((position): position is FretboardPosition => position !== null);
  });
}

/** Return overlapping five-fret scale positions, shifted one fret at a time. */
export function getFretboardPatterns(
  root: string,
  scaleName: string,
  tuning: readonly string[] = TUNINGS.guitar,
  maxFrets = 15,
): FretboardPattern[] {
  const positions = getFretboardPositions(root, scaleName, tuning, maxFrets);
  const lastStartFret = Math.max(0, maxFrets - PATTERN_FRET_SPAN + 1);

  return Array.from({ length: lastStartFret + 1 }, (_, index) => {
    const startFret = index;
    const endFret = Math.min(startFret + PATTERN_FRET_SPAN - 1, maxFrets);
    return {
      startFret,
      endFret,
      positions: positions.filter(
        position => position.fret >= startFret && position.fret <= endFret,
      ),
    };
  });
}
