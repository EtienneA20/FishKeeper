'use client';

import React, { useEffect, useMemo } from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import ViewModeToggle from '@/components/ViewModeToggle';
import { useAquariumSelection } from '@/contexts/AquariumSelectionContext';
import type { IAquarium } from '@/interface/entity/aquarium.entity';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import { groupPopulations } from '@/lib/population-groups';
import FaunaCollection from './FaunaCollection';
import FaunaFilters from './FaunaFilters';
import FaunaHeaderCard from './FaunaHeaderCard';

interface FaunaContentProps {
    populations: IMyPopulation[];
    aquariums: Pick<IAquarium, 'id' | 'name'>[];
}

export default function FaunaContent({
    populations,
    aquariums,
}: FaunaContentProps): React.JSX.Element {
    const { selectedAquariumId, isLoading } = useAquariumSelection();
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const search = searchParams.toString();
    const selectedSpecies = searchParams.get('category');

    const selectedPopulations = useMemo(
        () =>
            populations.filter(
                (population) => population.aquariumId === selectedAquariumId
            ),
        [populations, selectedAquariumId]
    );
    const groups = useMemo(
        () => groupPopulations(selectedPopulations),
        [selectedPopulations]
    );

    useEffect(() => {
        if (
            isLoading ||
            !selectedSpecies ||
            groups.some((group) => group.species.name === selectedSpecies)
        ) {
            return;
        }

        const params = new URLSearchParams(search);
        params.delete('category');
        const query = params.toString();
        router.replace(query ? `${pathname}?${query}` : pathname);
    }, [groups, isLoading, pathname, router, search, selectedSpecies]);

    return (
        <>
            <FaunaHeaderCard
                populations={selectedPopulations}
                aquariums={aquariums}
                selectedAquariumId={selectedAquariumId}
            />
            <Typography
                variant="h6"
                component="h2"
                sx={{ mb: 2, color: 'card.colorTitle', fontWeight: 600 }}
            >
                Faune &amp; Flore
            </Typography>
            <Box
                sx={{
                    display: 'flex',
                    flexWrap: { xs: 'wrap', md: 'nowrap' },
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                }}
            >
                <Box
                    sx={{
                        minWidth: 0,
                        overflowX: 'auto',
                        '& button': { flexShrink: 0 },
                        '& p': { whiteSpace: 'nowrap' },
                        '& > div': { width: 'max-content' },
                    }}
                >
                    <FaunaFilters groups={groups} />
                </Box>
                <Box sx={{ flexShrink: 0 }}>
                    <ViewModeToggle />
                </Box>
            </Box>
            {isLoading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
                    <CircularProgress aria-label="Chargement de la faune" />
                </Box>
            ) : selectedPopulations.length === 0 ? (
                <Typography
                    variant="h4"
                    sx={{
                        textAlign: 'center',
                        color: 'card.colorTitle',
                        fontWeight: 700,
                        mt: 8,
                    }}
                >
                    {populations.length === 0
                        ? 'Vous ne possédez aucun individu'
                        : "Aucun individu dans l'aquarium sélectionné"}
                </Typography>
            ) : (
                <FaunaCollection groups={groups} aquariums={aquariums} />
            )}
        </>
    );
}
