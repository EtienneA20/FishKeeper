'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { COMPATIBILITY_DISPLAY } from '@/constants/fauna.constant';
import type { ICompatibility } from '@/lib/compatibility';

interface FaunaCompatibilityProps {
    compatibility: ICompatibility;
}

export default function FaunaCompatibility({
    compatibility: { status, issues, missing },
}: FaunaCompatibilityProps): React.JSX.Element {
    const { label, dotColor, labelColor } = COMPATIBILITY_DISPLAY[status];

    return (
        <Box
            sx={{
                p: 1.5,
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                backgroundColor: '#EFF4FF',
                border: '1px solid',
                borderColor: '#E5EAF5',
                borderRadius: 2,
            }}
        >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box
                    sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        flexShrink: 0,
                        backgroundColor: dotColor,
                    }}
                />
                <Typography variant="body2" sx={{ color: labelColor, fontWeight: 500 }}>
                    {label}
                </Typography>
            </Box>
            {issues.length > 0 && (
                <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
                    {issues.map((issue) => (
                        <Typography
                            key={issue}
                            component="li"
                            variant="caption"
                            sx={{ display: 'list-item', color: 'card.colorTitle' }}
                        >
                            {issue}
                        </Typography>
                    ))}
                </Box>
            )}
            {missing.length > 0 && (
                <Typography variant="caption" sx={{ color: 'card.colorText', fontStyle: 'italic' }}>
                    {`Non renseigné : ${missing.join(', ')}`}
                </Typography>
            )}
        </Box>
    );
}
