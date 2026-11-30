'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { formatCalendarDate } from '@/lib/format';
import FaunaActions from './FaunaActions';
import type { FaunaItemProps } from './FaunaCard';
import FaunaCompatibility from './FaunaCompatibility';
import FaunaSummary, { getPopulationTitle } from './FaunaSummary';

/** Version compacte de FaunaCard : une ligne par individu. */
export default function FaunaListItem({
    population,
    aquariumLabel,
    onEdit,
    onDelete,
}: FaunaItemProps): React.JSX.Element {
    return (
        <Box
            sx={{
                p: 2,
                display: 'grid',
                gridTemplateColumns: {
                    xs: 'minmax(0, 1fr) auto',
                    lg: 'minmax(0, 2fr) minmax(0, 1fr) minmax(0, 1.5fr) auto',
                },
                alignItems: 'center',
                gap: 2,
                backgroundColor: 'card.background',
                border: '1px solid',
                borderColor: 'card.borderColor',
                borderRadius: 4,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                <FaunaSummary population={population} />
            </Box>

            <Box sx={{ order: { xs: 1, lg: 0 }, gridColumn: { xs: '1 / -1', lg: 'auto' } }}>
                <Typography
                    variant="body2"
                    sx={{ color: 'card.colorTitle', fontWeight: 500, overflowWrap: 'anywhere' }}
                >
                    {aquariumLabel}
                </Typography>
                <Typography variant="caption" sx={{ color: 'card.colorText' }}>
                    {`Introduit le ${formatCalendarDate(population.introducedAt)}`}
                </Typography>
            </Box>

            <Box sx={{ order: { xs: 1, lg: 0 }, gridColumn: { xs: '1 / -1', lg: 'auto' } }}>
                <FaunaCompatibility compatibility={population.compatibility} />
            </Box>

            <FaunaActions
                title={getPopulationTitle(population)}
                onEdit={onEdit}
                onDelete={onDelete}
            />
        </Box>
    );
}
