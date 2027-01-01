/**
 * --------------------------------------------------------------------------- *
 *                     Copyright (c) by BookOfFretsX 2026                      *
 * --------------------------------------------------------------------------- *
 * @license https://github.com/TheAncientOwl/book-of-frets-x/blob/main/LICENSE
 * @file note-feedback.ts
 * @author Alexandru Delegeanu
 * @version 1.0
 * @description Shared visual feedback for played fretboard notes.
 */
const FEEDBACK_CLASSES = [
  'scale-125',
  'ring-4',
  'ring-(--theme-success)',
  '!bg-(--theme-success)',
  '!text-(--theme-page)',
  'z-30',
];

/** Briefly highlight a played fretboard note. */
export function triggerNoteFeedback(element: HTMLElement): void {
  element.classList.add(...FEEDBACK_CLASSES);
  window.setTimeout(() => element.classList.remove(...FEEDBACK_CLASSES), 300);
}
