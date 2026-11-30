import type { IAquarium } from '@/interface/entity/aquarium.entity';

/** Onglet de CategoryFilterBar qui désactive le filtre : aucun bac ne peut le remplacer. */
const ALL_TAB = 'Tous';

/**
 * Libellé unique de chaque aquarium (id → libellé) pour les onglets de filtre.
 * Deux aquariums peuvent porter le même nom : les suivants sont numérotés.
 */
export function getAquariumLabels(
    aquariums: Pick<IAquarium, 'id' | 'name'>[]
): Map<string, string> {
    const used = new Set([ALL_TAB]);
    const labels = new Map<string, string>();

    for (const { id, name } of aquariums) {
        let label = name;
        for (let index = 2; used.has(label); index += 1) {
            label = `${name} (${index})`;
        }
        used.add(label);
        labels.set(id, label);
    }

    return labels;
}
