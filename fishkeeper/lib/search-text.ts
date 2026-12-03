/** Texte comparable sans tenir compte des accents ni des majuscules (« Néon » → « neon »). */
export function normalizeSearchText(text: string): string {
    return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}
