import React from 'react';
import { Box, Typography } from '@mui/material';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { getMyAquariums } from '@/actions/aquarium.controller';
import { getMyPopulations } from '@/actions/population.controller';
import { authOptions } from '@/auth';
import ViewModeToggle from '@/components/ViewModeToggle';
import { getAquariumLabels } from '@/lib/aquarium-labels';
import FaunaCollection from './FaunaCollection';
import FaunaFilters from './FaunaFilters';
import FaunaHeaderCard from './FaunaHeaderCard';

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
            <FaunaHeaderCard populations={populations} aquariums={aquariums} />
            <Box sx={{ display: 'flex', flexWrap: { xs: 'wrap', md: 'nowrap' }, alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                {/* Avec beaucoup d'aquariums, les onglets défilent au lieu de déborder. */}
                <Box sx={{ minWidth: 0, overflowX: 'auto', '& button': { flexShrink: 0 }, '& p': { whiteSpace: 'nowrap' }, '& > div': { width: 'max-content' } }}>
                    <FaunaFilters populations={populations} aquariums={aquariums} />
                </Box>
                <Box sx={{ flexShrink: 0 }}>
                    <ViewModeToggle />
                </Box>
            </Box>
            {populations.length === 0 ? (
                <Typography
                    variant="h4"
                    sx={{
                        textAlign: 'center',
                        color: 'card.colorTitle',
                        fontWeight: 700,
                        mt: 8,
                    }}
                >
                    {"Vous ne possédez aucun individu"}
                </Typography>
            ) : (
                <FaunaCollection populations={populations} aquariums={aquariums} />
            )}
        </Box>
    );
}
