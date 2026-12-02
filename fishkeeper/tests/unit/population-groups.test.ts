import { expect, it } from 'vitest';

import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import { groupPopulations } from '@/lib/population-groups';

function individual(
    id: string,
    speciesId: string,
    aquariumId: string
): IMyPopulation {
    return { id, aquariumId, species: { id: speciesId } } as IMyPopulation;
}

it('groups the individuals of a species, but never across two aquariums', () => {
    const groups = groupPopulations([
        individual('nemo', 'neon', 'salon'),
        individual('bubulle', 'guppy', 'salon'),
        individual('dory', 'neon', 'salon'),
        individual('splash', 'neon', 'bureau'),
    ]);

    expect(
        groups.map(({ id, individuals }) => [id, individuals.map((i) => i.id)])
    ).toEqual([
        ['salon:neon', ['nemo', 'dory']],
        ['salon:guppy', ['bubulle']],
        ['bureau:neon', ['splash']],
    ]);
});
