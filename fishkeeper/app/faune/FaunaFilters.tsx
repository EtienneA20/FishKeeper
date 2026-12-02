'use client';

import React from 'react';
import CategoryFilterBar from '@/components/CategoryFilterBar';
import type { IPopulationGroup } from '@/lib/population-groups';

interface FaunaFiltersProps {
    groups: IPopulationGroup[];
}

/** Un onglet par espèce (nom unique en base), avec son nombre d'individus. */
export default function FaunaFilters({ groups }: FaunaFiltersProps): React.JSX.Element {
    const counts: Record<string, number> = {};

    for (const { species, individuals } of groups) {
        counts[species.name] = (counts[species.name] ?? 0) + individuals.length;
    }

    return <CategoryFilterBar categories={counts} />;
}
