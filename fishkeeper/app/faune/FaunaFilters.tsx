'use client';

import React from 'react';
import CategoryFilterBar from '@/components/CategoryFilterBar';
import type { IAquarium } from '@/interface/entity/aquarium.entity';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';

interface FaunaFiltersProps {
    populations: IMyPopulation[];
    /** Aquariums dont le nom a été rendu unique (cf. getAquariumLabels). */
    aquariums: Pick<IAquarium, 'id' | 'name'>[];
}

export default function FaunaFilters({
    populations,
    aquariums,
}: FaunaFiltersProps): React.JSX.Element {
    const counts: Record<string, number> = {};

    for (const { id, name } of aquariums) {
        const count = populations.filter((population) => population.aquariumId === id).length;
        // Comme pour Matériel, un onglet sans élément n'est pas affiché.
        if (count > 0) counts[name] = count;
    }

    return <CategoryFilterBar categories={counts} />;
}
