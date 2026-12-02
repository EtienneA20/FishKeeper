import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';

export interface IPopulationGroup {
    id: string;
    aquariumId: string;
    species: IMyPopulation['species'];
    compatibility: IMyPopulation['compatibility'];
    individuals: IMyPopulation[];
}

/**
 * Regroupe les individus par espèce au sein de chaque aquarium : la
 * compatibilité dépend du bac, deux bacs ne peuvent pas partager un groupe.
 */
export function groupPopulations(
    populations: IMyPopulation[]
): IPopulationGroup[] {
    const groups = new Map<string, IPopulationGroup>();

    for (const population of populations) {
        const { aquariumId, species, compatibility } = population;
        const id = `${aquariumId}:${species.id}`;
        const group = groups.get(id);
        if (group) {
            group.individuals.push(population);
        } else {
            groups.set(id, {
                id,
                aquariumId,
                species,
                compatibility,
                individuals: [population],
            });
        }
    }

    return [...groups.values()];
}
