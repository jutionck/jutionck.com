import { Caveat, DM_Sans, Lora } from 'next/font/google';

const body = DM_Sans({ subsets: ['latin'], variable: '--recovery-body' });
const serif = Lora({ subsets: ['latin'], variable: '--editorial-serif' });
const hand = Caveat({ subsets: ['latin'], weight: '700', variable: '--recovery-hand' });

export const recoveryFonts = `${body.variable} ${serif.variable} ${hand.variable}`;
