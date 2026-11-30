'use client';

import React from 'react';
import { Box } from '@mui/material';
import FaunaDetails, { type FaunaItemProps } from './FaunaDetails';
import FaunaParameters from './FaunaParameters';
import FaunaStatus from './FaunaStatus';
import FaunaSummary from './FaunaSummary';

/** Version compacte de FaunaCard : une ligne par espèce. */
export default function FaunaListItem(props: FaunaItemProps): React.JSX.Element {
    const { group, aquariumLabel } = props;

    return (
        <Box
            sx={{
                p: 2,
                display: 'grid',
                gridTemplateColumns: {
                    xs: 'minmax(0, 1fr)',
                    lg: 'minmax(0, 1.2fr) minmax(0, 1.2fr) auto',
                },
                alignItems: 'center',
                gap: 2,
                backgroundColor: 'card.background',
                border: '1px solid',
                borderColor: 'card.borderColor',
                borderRadius: 4,
            }}
        >
            <FaunaSummary group={group} aquariumLabel={aquariumLabel} />
            <FaunaParameters parameters={group.compatibility.parameters} />
            <Box sx={{ width: { lg: 200 }, display: 'flex', flexDirection: 'column', gap: 1 }}>
                <FaunaStatus status={group.compatibility.status} />
                <FaunaDetails {...props} />
            </Box>
        </Box>
    );
}
