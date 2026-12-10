// TEMPORARY: delete this file once the books are published in the catalog.
import coverBeNotConformed from '../assets/covers/cover-be-not-conformed.webp';
import coverLeadershipWithPurpose from '../assets/covers/cover-leadership-with-purpose.webp';
import coverWordOfFaith from '../assets/covers/cover-word-of-faith.webp';

export interface FallbackBookTitle {
  id: string;
  title: string;
  coverSrc: string;
  width: number;
  height: number;
}

export const FALLBACK_TITLES: FallbackBookTitle[] = [
  {
    id: 'fallback-be-not-conformed',
    title: 'Be Not Conformed',
    coverSrc: coverBeNotConformed,
    width: 496,
    height: 800,
  },
  {
    id: 'fallback-leadership-with-purpose',
    title: 'Leadership with Purpose',
    coverSrc: coverLeadershipWithPurpose,
    width: 530,
    height: 800,
  },
  {
    id: 'fallback-word-of-faith',
    title: 'Word of Faith',
    coverSrc: coverWordOfFaith,
    width: 478,
    height: 800,
  },
];
