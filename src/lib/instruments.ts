import type { ImageMetadata } from 'astro';
import piano from '../assets/photos/piano.jpg';
import guitar from '../assets/photos/electric-guitar.jpg';
import ukulele from '../assets/photos/ukulele.jpg';
import kalimba from '../assets/photos/kalimba.jpg';
import mandolin from '../assets/photos/mandolin.jpg';
import cumbus from '../assets/photos/cumbus.jpg';
import percussion from '../assets/photos/percussion.jpg';
import electronics from '../assets/photos/electronics.jpg';

interface Instrument { en: string; tr: string; photo?: ImageMetadata; at?: string; heardOn: string; hidden?: boolean;
  /** A short phrase on this instrument, in public/sounds. Example: sound: 'piano.m4a' */
  sound?: string }

const songs = '[SONG TITLES]';
const all: Instrument[] = [
  { en: 'Piano', tr: 'Piyano', photo: piano, heardOn: 'U said we’d have breakfast tomorrow, Bent Times, Elsewhen' },
  { en: 'Electric guitar', tr: 'Elektro gitar', photo: guitar, at: '50% 45%', heardOn: songs },
  // Hidden until there is a photo: import it, add photo: bass, and remove hidden: true
  { en: 'Bass guitar', tr: 'Bas gitar', heardOn: 'Mirror of Color', hidden: true },
  { en: 'Ukulele', tr: 'Ukulele', photo: ukulele, heardOn: 'Remembering to Remember' },
  { en: 'Kalimba', tr: 'Kalimba', photo: kalimba, heardOn: songs },
  { en: 'Mandolin', tr: 'Mandolin', photo: mandolin, heardOn: 'Mirror of Color, Remembering to Remember, Don’t Look Back' },
  { en: 'Cümbüş', tr: 'Cümbüş', photo: cumbus, at: '50% 45%', heardOn: songs },
  { en: 'Percussion', tr: 'Vurmalı çalgılar', photo: percussion, heardOn: songs },
  { en: 'Synthesiser, sampler and pedals', tr: 'Synthesizer, sampler ve pedallar', photo: electronics, heardOn: songs },
];

export const instruments = all.filter((x) => !x.hidden);
