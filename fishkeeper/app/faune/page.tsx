import React from 'react';
import { Box } from '@mui/material';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { getMyAquariums } from '@/actions/aquarium.controller';
import { getMyPopulations } from '@/actions/population.controller';
import { authOptions } from '@/auth';
import { getAquariumLabels } from '@/lib/aquarium-labels';
import FaunaContent from './FaunaContent';

export default async function FaunaPage(): Promise<React.JSX.Element> {
    const session = await getServerSession(authOptions);
    if (!session) {
        redirect('/login');
    }

    const [populations, myAquariums] = await Promise.all([
        getMyPopulations(),
        getMyAquariums(),
    ]);
    const labels = getAquariumLabels(myAquariums);
    const aquariums = myAquariums.map(({ id, name }) => ({
        id,
        name: labels.get(id) ?? name,
    }));

    return (
        <Box sx={{ m: -3, p: { xs: 2, md: 6 }, boxSizing: 'border-box', height: 'calc(100% + 48px)', overflowY: 'auto', scrollbarGutter: 'stable', backgroundColor: 'page.background' }}>
            <FaunaContent populations={populations} aquariums={aquariums} />
        </Box>
    );
}
