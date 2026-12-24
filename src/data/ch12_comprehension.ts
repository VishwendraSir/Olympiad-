import type { Question } from '../types';

const S_POEM = { en: 'Poem: My Phone', hi: 'कविता: मेरा फ़ोन' };

export const CH12_QUESTIONS: Question[] = [
  {
    id: 'ch12-q1',
    chapterId: 12,
    number: 1,
    section: S_POEM,
    passageId: 'ch12-poem-phone',
    promptEn: 'How many rings do I have in my phone?',
    promptHi: 'मेरे फ़ोन में कितनी रिंग (घंटियाँ) हैं?',
    options: [
      { key: 'A', text: 'Gadgets', hiMeaning: 'उपकरण' },
      { key: 'B', text: 'Tons of gadgets', hiMeaning: 'ढेर सारे उपकरण' },
      { key: 'C', text: 'Fifty rings', hiMeaning: 'पचास रिंग' },
      { key: 'D', text: 'A hundred-fifty rings', hiMeaning: 'एक सौ पचास रिंग' },
      { key: 'E', text: 'None of these', hiMeaning: 'इनमें से कोई नहीं' },
    ],
    correctKey: 'D',
    explanationEn: 'Line 2 of the poem clearly says: "A hundred-fifty rings".',
    explanationHi: 'कविता की दूसरी पंक्ति में साफ़ लिखा है: "A hundred-fifty rings" (एक सौ पचास रिंग)।',
  },
  {
    id: 'ch12-q2',
    chapterId: 12,
    number: 2,
    section: S_POEM,
    passageId: 'ch12-poem-phone',
    promptEn: 'How many numbers can it store?',
    promptHi: 'यह कितने नंबर सहेज (स्टोर) सकता है?',
    options: [
      { key: 'A', text: 'A thousand numbers', hiMeaning: 'एक हज़ार नंबर' },
      { key: 'B', text: 'A hundred-fifty numbers', hiMeaning: 'एक सौ पचास नंबर' },
      { key: 'C', text: 'Fifty numbers', hiMeaning: 'पचास नंबर' },
      { key: 'D', text: 'All of these', hiMeaning: 'ये सभी' },
      { key: 'E', text: 'None of these', hiMeaning: 'इनमें से कोई नहीं' },
    ],
    correctKey: 'A',
    explanationEn: 'Line 3 of the poem says: "Can store a thousand numbers".',
    explanationHi: 'कविता की तीसरी पंक्ति में लिखा है: "Can store a thousand numbers" (एक हज़ार नंबर)।',
  },
];
