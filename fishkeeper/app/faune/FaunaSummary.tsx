'use client';

import React from 'react';
import { Box, Chip, Typography } from '@mui/material';
import { AGGRESSIVENESS_LABEL } from '@/constants/enum/aggressiveness.enum';
import { AGGRESSIVENESS_COLORS } from '@/constants/fauna.constant';
import type { IPopulationGroup } from '@/lib/population-groups';
import FaunaAvatar from './FaunaAvatar';

export interface FaunaGroupProps {
    group: IPopulationGroup;
    aquariumLabel: string;
}

/** Image, noms et badges d'une espèce, partagés par la carte et la ligne de liste. */
export default function FaunaSummary({ group, aquariumLabel }: FaunaGroupProps): React.JSX.Element {
    const { species, individuals } = group;
    const imageURL =
        species.imageURL ?? individuals.find((individual) => individual.imageURL)?.imageURL;

    return (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, minWidth: 0 }}>
            <FaunaAvatar src={imageURL} alt={species.name} size={72} />
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Typography
                    variant="h6"
                    component="h3"
                    sx={{
                        color: 'card.colorTitle',
                        fontWeight: 600,
                        lineHeight: 1.3,
                        overflowWrap: 'anywhere',
                    }}
                >
                    {species.scientificName ?? species.name}
                </Typography>
                {species.scientificName && (
                    <Typography
                        variant="body2"
                        sx={{ color: 'card.colorText', overflowWrap: 'anywhere' }}
                    >
                        {species.name}
                    </Typography>
                )}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1 }}>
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
                    <Chip
                        size="small"
                        label={aquariumLabel}
                        title={aquariumLabel}
                        sx={{
                            backgroundColor: 'card.backgroundInput',
                            color: 'card.colorText',
                            fontWeight: 500,
                            borderRadius: 1,
                        }}
                    />
                </Box>
            </Box>
        </Box>
    );
}
