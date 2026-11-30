'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import { formatCalendarDate, formatWithUnit } from '@/lib/format';
import FaunaActions from './FaunaActions';
import FaunaCompatibility from './FaunaCompatibility';
import FaunaSummary, { getPopulationTitle } from './FaunaSummary';

export interface FaunaItemProps {
    population: IMyPopulation;
    aquariumLabel: string;
    onEdit: () => void;
    onDelete: () => Promise<void>;
}

export default function FaunaCard({
    population,
    aquariumLabel,
    onEdit,
    onDelete,
}: FaunaItemProps): React.JSX.Element {
    const { species } = population;
    const details = [
        { label: 'Espèce', value: species.name },
        { label: 'Nom scientifique', value: species.scientificName ?? '—' },
        { label: 'Aquarium', value: aquariumLabel },
        { label: "Date d'introduction", value: formatCalendarDate(population.introducedAt) },
        { label: 'Taille', value: formatWithUnit(population.size, 'cm') },
        { label: 'Poids', value: formatWithUnit(population.weight, 'g') },
    ];

    return (
        <Box
            sx={{
                height: '100%',
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                backgroundColor: 'card.background',
                border: '1px solid',
                borderColor: 'card.borderColor',
                borderRadius: 4,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                <FaunaSummary population={population} />
                <Box sx={{ mt: -0.5, mr: -0.5 }}>
                    <FaunaActions
                        title={getPopulationTitle(population)}
                        onEdit={onEdit}
                        onDelete={onDelete}
                    />
                </Box>
            </Box>

            <FaunaCompatibility compatibility={population.compatibility} />

            <Box sx={{ display: 'flex', flexDirection: 'column', px: 1 }}>
                {details.map((detail, index) => (
                    <Box
                        key={detail.label}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 2,
                            py: 1,
                            borderTop: index === 0 ? 'none' : '1px solid',
                            borderColor: 'card.borderColor',
                        }}
                    >
                        <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                            {detail.label}
                        </Typography>
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'card.colorTitle',
                                fontWeight: 500,
                                textAlign: 'right',
                                overflowWrap: 'anywhere',
                            }}
                        >
                            {detail.value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            <Box sx={{ p: 1.5, display: 'flex', gap: 1.5, alignItems: 'center' }}>
                <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                    Notes
                </Typography>
                <Box
                    sx={{
                        p: 1.5,
                        flexGrow: 1,
                        minWidth: 0,
                        textAlign: 'center',
                        backgroundColor: '#EFF4FF',
                        border: '1px solid',
                        borderColor: '#E5EAF5',
                        borderRadius: 2,
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{ color: 'card.colorText', overflowWrap: 'anywhere' }}
                    >
                        {population.notes || 'Aucune note enregistrée'}
                    </Typography>
                </Box>
            </Box>
        </Box>
    );
}
