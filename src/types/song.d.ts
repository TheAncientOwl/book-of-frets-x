/**
 * --------------------------------------------------------------------------- *
 *                     Copyright (c) by BookOfFretsX 2026                      *
 * --------------------------------------------------------------------------- *
 * @license https://github.com/TheAncientOwl/book-of-frets-x/blob/main/LICENSE
 *
 * @file song.d.ts
 * @author Alexandru Delegeanu
 * @version 1.1
 * @description Song types for json mapping.
 */

export type TStrummingMove = '-' | 'D' | 'U' | 'Dx' | 'Ux' | 'X' | 'De' | 'Ue' | 'Dc' | 'Uc' | '|';

export type TStrummingPattern = TStrummingMove[];

export type TAlignType = 'center' | 'flex-start' | 'flex-end';
export type TSongInstrument = 'guitar' | 'ukulele' | 'bass';

export type TStrummingChordsItem = string[][];

export type TChordsV1SectionEntry = {
  times: number;
  items: TStrummingChordsItem[];
};
export type TChordsV1SectionData = TChordsV1SectionEntry[];

export type TGTabV1SectionData = string;
export type TUkuleleTabsV1SectionData = string;

export type TChordsV2SectionEntry = string[];
export type TChordsV2SectionData = TChordsV2SectionEntry;

export type TChordsV3SectionEntry = {
  times: number;
  items: TChordsV2SectionData[];
};
export type TChordsV3SectionData = TChordsV3SectionEntry;

export type TChordsV4SectionData = {
  repeat?: string[];
  pattern: number;
  lines: string[];
  align?: 'center' | 'left';
};

export type TSongSectionEntryRendererType =
  | 'chords-v1'
  | 'chords-v2'
  | 'chords-v3'
  | 'chords-v4'
  | 'gtab-v1'
  | 'ukulele-tabs-v1';
export type TSongSectionEntryData =
  | TChordsV1SectionData
  | TGTabV1SectionData
  | TUkuleleTabsV1SectionData
  | TChordsV2SectionData
  | TChordsV3SectionData
  | TChordsV4SectionData;

export type TSongSectionEntry = {
  renderer: TSongSectionEntryRendererType;
  data: TSongSectionEntryData;
};

export type TSongSection = {
  name: string;
  times: number;
  entries: TSongSectionEntry[];
};

export type TResource = {
  alias: string;
  author: string;
  link: string;
};

export type TSong = {
  title: string;
  artists: string[];
  instrument?: TSongInstrument;
  capo: number;
  chordIDs: string[];
  strumms: string[];
  sections: Record<string, TSongSection>;
  order: string[];
  lyrics: boolean;
  pdf: boolean;
  res: TResource[];
  type: string[];
  contributors: string[];
  notes: string[];
};

export type TSongSectionLyrics = string[];

export type TSongsIndexEntry = {
  title: string;
  artists: string[];
  directory: string;
  chordIDs: string[];
  type: string[];
  index?: number;
  instrument?: TSongInstrument;
};
