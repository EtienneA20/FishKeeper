'use client';

import React from 'react';
import { Box, Typography } from '@mui/material';
import { COMPATIBILITY_DISPLAY } from '@/constants/fauna.constant';
import type { CompatibilityStatus } from '@/lib/compatibility';

interface FaunaStatusProps {
    status: CompatibilityStatus;
}

export default function FaunaStatus({ status }: FaunaStatusProps): React.JSX.Element {
    const { label, dotColor, labelColor } = COMPATIBILITY_DISPLAY[status];

    return (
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
    );
}
