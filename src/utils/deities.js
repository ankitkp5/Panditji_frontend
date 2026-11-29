/**
 * Bhagwan ji ki images (public/images/gods) — Raja Ravi Varma ki paintings, public domain.
 * `keywords` se puja ka naam dekh kar sahi bhagwan ki tasveer chuni jati hai.
 */
export const DEITIES = [
  { key: 'ganesha', img: '/images/gods/ganesha.jpg', hi: 'गणेश जी', en: 'Ganesh ji',
    mantra: 'ॐ गं गणपतये नमः', keywords: ['ganesh', 'ganpati', 'gan', 'griha', 'vastu', 'bhoomi', 'गणेश', 'गृह'] },
  { key: 'lakshmi', img: '/images/gods/lakshmi.jpg', hi: 'लक्ष्मी माता', en: 'Lakshmi Mata',
    mantra: 'ॐ श्रीं महालक्ष्म्यै नमः', keywords: ['lakshmi', 'laxmi', 'diwali', 'dhan', 'लक्ष्मी', 'दिवाली'] },
  { key: 'saraswati', img: '/images/gods/saraswati.jpg', hi: 'सरस्वती माता', en: 'Saraswati Mata',
    mantra: 'ॐ ऐं सरस्वत्यै नमः', keywords: ['saraswati', 'vidya', 'basant', 'सरस्वती'] },
  { key: 'shiva', img: '/images/gods/shiva-parvati.jpg', hi: 'शिव-पार्वती', en: 'Shiv-Parvati',
    mantra: 'ॐ नमः शिवाय', keywords: ['shiv', 'rudra', 'mahamrityunjay', 'maha mrityunjay', 'sawan', 'शिव', 'रुद्र'] },
  { key: 'vishnu', img: '/images/gods/vishnu.jpg', hi: 'विष्णु भगवान', en: 'Vishnu Bhagwan',
    mantra: 'ॐ नमो भगवते वासुदेवाय', keywords: ['satyanarayan', 'narayan', 'vishnu', 'सत्यनारायण', 'विष्णु'] },
  { key: 'hanuman', img: '/images/gods/hanuman.jpg', hi: 'हनुमान जी', en: 'Hanuman ji',
    mantra: 'ॐ हं हनुमते नमः', keywords: ['hanuman', 'sundar', 'bajrang', 'हनुमान', 'सुंदर'] },
  { key: 'durga', img: '/images/gods/durga.jpg', hi: 'दुर्गा माता', en: 'Durga Mata',
    mantra: 'ॐ दुं दुर्गायै नमः', keywords: ['durga', 'navratri', 'devi', 'chandi', 'kali', 'दुर्गा', 'देवी'] },
  { key: 'ram', img: '/images/gods/ram-darbar.jpg', hi: 'राम दरबार', en: 'Ram Darbar',
    mantra: 'ॐ श्री रामाय नमः', keywords: ['ram', 'sita', 'ramayan', 'राम'] }
];

const byKey = Object.fromEntries(DEITIES.map((d) => [d.key, d]));
export const deityByKey = (k) => byKey[k];

/** Puja ke naam se bhagwan; na mile to id ke hisaab se ek achhi si tasveer */
export function deityForPuja(puja) {
  const name = `${puja.name ?? ''} ${puja.nameHindi ?? ''}`.toLowerCase();
  const hit = DEITIES.find((d) => d.keywords.some((k) => name.includes(k)));
  return hit ?? DEITIES[(puja.id ?? 0) % DEITIES.length];
}
