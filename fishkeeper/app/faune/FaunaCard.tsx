'use client';

import React from 'react';
import { Box } from '@mui/material';
import FaunaDetails, { type FaunaItemProps } from './FaunaDetails';
import FaunaParameters from './FaunaParameters';
import FaunaStatus from './FaunaStatus';
import FaunaSummary from './FaunaSummary';

export default function FaunaCard(props: FaunaItemProps): React.JSX.Element {
    const { group, aquariumLabel } = props;

    return (
        <Box
            sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: 'card.background',
                border: '1px solid',
                borderColor: 'card.borderColor',
                borderRadius: 4,
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    p: 2,
                    flexGrow: 1,
                    backgroundColor: '#F8F9FF',
                    borderBottom: '1px solid #E5EAF5',
                }}
            >
                <FaunaSummary group={group} aquariumLabel={aquariumLabel} />
            </Box>
            <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                <FaunaParameters parameters={group.compatibility.parameters} />
                <FaunaStatus status={group.compatibility.status} />
                <FaunaDetails {...props} />
            </Box>
        </Box>
    );
}
