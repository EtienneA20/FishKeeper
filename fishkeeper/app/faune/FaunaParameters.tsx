'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import type { IParameterCheck } from '@/lib/compatibility';
import { formatRange } from '@/lib/format';

const DISPLAYED_LABELS = ['Température', 'pH', 'GH'];

function getReading({ value, unit, isOk }: IParameterCheck): { text: string; color: string } {
    if (value === null) return { text: 'Non mesuré', color: 'card.colorText' };

    const text = `Actuel: ${value}${unit ?? ''}`;
    if (isOk === null) return { text, color: 'card.colorText' };
    return isOk
        ? { text: `${text} ✓`, color: '#047857' }
        : { text: `${text} ✗`, color: '#BA1A1A' };
}

interface FaunaParametersProps {
    parameters: IParameterCheck[];
}

/** Besoins principaux de l'espèce comparés au dernier relevé du bac. */
export default function FaunaParameters({ parameters }: FaunaParametersProps): React.JSX.Element {
    return (
        <Box
            sx={{
                p: 1.5,
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: 1,
                backgroundColor: '#EFF4FF',
                border: '1px solid',
                borderColor: '#E5EAF5',
                borderRadius: 2,
                '& p': { fontFamily: 'monospace', fontSize: '0.75rem', overflowWrap: 'anywhere' },
            }}
        >
            {parameters
                .filter(({ label }) => DISPLAYED_LABELS.includes(label))
                .map((parameter) => {
                    const { label, min, max, unit } = parameter;
                    const reading = getReading(parameter);

                    return (
                        <Box key={label}>
                            <Typography sx={{ color: 'card.colorText' }}>
                                {label === 'Température' ? 'T°' : label}
                            </Typography>
                            <Typography sx={{ color: 'card.colorTitle', fontWeight: 700 }}>
                                {formatRange(min, max, unit)}
                            </Typography>
                            <Typography sx={{ '&&': { fontSize: '0.6875rem' }, color: reading.color }}>
                                {reading.text}
                            </Typography>
                        </Box>
                    );
                })}
        </Box>
    );
}
