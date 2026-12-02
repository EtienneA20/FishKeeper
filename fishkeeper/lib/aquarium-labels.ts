import type { IAquarium } from '@/interface/entity/aquarium.entity';

/**
 * Libellé unique de chaque aquarium (id → libellé).
 * Deux aquariums peuvent porter le même nom : les suivants sont numérotés.
 */
export function getAquariumLabels(
    aquariums: Pick<IAquarium, 'id' | 'name'>[]
): Map<string, string> {
    const used = new Set<string>();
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
