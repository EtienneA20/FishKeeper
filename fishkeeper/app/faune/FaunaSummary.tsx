'use client';

import React from 'react';
import { Avatar, Box, Chip, Typography } from '@mui/material';
import PetsTwoToneIcon from '@mui/icons-material/PetsTwoTone';
import { AGGRESSIVENESS_LABEL } from '@/constants/enum/aggressiveness.enum';
import { AGGRESSIVENESS_COLORS } from '@/constants/fauna.constant';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';

/** Le nom d'un individu est facultatif : à défaut, celui de son espèce. */
export function getPopulationTitle(population: IMyPopulation): string {
    return population.name || population.species.name;
}

interface FaunaSummaryProps {
    population: IMyPopulation;
}

/** Image, badges et nom d'un individu, partagés par la carte et la ligne de liste. */
export default function FaunaSummary({ population }: FaunaSummaryProps): React.JSX.Element {
    const { species } = population;
    const title = getPopulationTitle(population);

    return (
        <>
            <Avatar
                src={population.imageURL ?? species.imageURL ?? undefined}
                alt={title}
                variant="rounded"
                sx={{
                    width: 56,
                    height: 56,
                    flexShrink: 0,
                    borderRadius: 3,
                    border: '1px solid rgba(0, 0, 0, 0.1)',
                    backgroundColor: 'card.backgroundInput',
                    color: 'card.colorText',
                }}
            >
                <PetsTwoToneIcon />
            </Avatar>

            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    gap: 1,
                    flexGrow: 1,
                    minWidth: 0,
                }}
            >
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, maxWidth: '100%' }}>
                    {species.aggressiveness && (
                        <Chip
                            size="small"
                            label={AGGRESSIVENESS_LABEL[species.aggressiveness]}
                            sx={{
                                ...AGGRESSIVENESS_COLORS[species.aggressiveness],
                                fontWeight: 600,
                                borderRadius: 1,
                            }}
                        />
                    )}
                    {species.categories.map((category) => (
                        <Chip
                            key={category.id}
                            size="small"
                            label={category.name}
                            title={category.name}
                            sx={{
                                backgroundColor: 'card.backgroundInput',
                                color: 'card.colorText',
                                fontWeight: 500,
                                borderRadius: 1,
                            }}
                        />
                    ))}
                </Box>
                <Typography
                    variant="h6"
                    component="h2"
                    sx={{
                        color: 'card.colorTitle',
                        fontWeight: 700,
                        lineHeight: 1.3,
                        maxWidth: '100%',
                        overflowWrap: 'anywhere',
                    }}
                >
                    {title}
                </Typography>
            </Box>
        </>
    );
}
