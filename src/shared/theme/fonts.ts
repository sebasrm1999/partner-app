import { Figtree_400Regular } from '@expo-google-fonts/figtree/400Regular';
import { Figtree_500Medium } from '@expo-google-fonts/figtree/500Medium';
import { Figtree_600SemiBold } from '@expo-google-fonts/figtree/600SemiBold';
import { Figtree_700Bold } from '@expo-google-fonts/figtree/700Bold';
import type { FontFamilyDefinition } from 'expo-font';

/** One family with its weights, so `font-sans font-bold` picks the right file. */
export const appFonts: FontFamilyDefinition[] = [
  {
    fontFamily: 'Figtree',
    fontDefinitions: [
      { path: Figtree_400Regular, weight: 400 },
      { path: Figtree_500Medium, weight: 500 },
      { path: Figtree_600SemiBold, weight: 600 },
      { path: Figtree_700Bold, weight: 700 },
    ],
  },
];
