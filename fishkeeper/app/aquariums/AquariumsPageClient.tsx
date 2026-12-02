'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import AddIcon from '@mui/icons-material/Add';
import SetMealTwoToneIcon from '@mui/icons-material/SetMealTwoTone';
import { Box, Grid, Stack, Typography } from '@mui/material';

import { createAquarium } from '@/actions/aquarium.controller';
import AquariumCard from '@/app/aquariums/AquariumCard';
import DialogButton from '@/components/DialogButton';
import PageHeaderCard from '@/components/PageHeaderCard';
import StatusChip from '@/components/StatusChip';
import { useAquariumSelection } from '@/contexts/AquariumSelectionContext';
import AquariumFormDialog from '@/form/dialog/AquariumFormDialog';
import type { AquariumFormValues } from '@/form/schema/aquarium.schema';
import type { IAquariumSummary } from '@/interface/entity/aquarium.entity';
import { unwrapActionResult } from '@/lib/action-result';

interface AquariumsPageClientProps {
    aquariums: IAquariumSummary[];
}

export default function AquariumsPageClient({
    aquariums,
}: AquariumsPageClientProps): React.JSX.Element {
    const router = useRouter();
    const { refreshAquariums } = useAquariumSelection();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleCreate = async (values: AquariumFormValues): Promise<void> => {
        setIsSaving(true);
        try {
            unwrapActionResult(await createAquarium(values));
            await refreshAquariums();
            router.refresh();
        } finally {
            setIsSaving(false);
        }
    };

    const formDialog = (
        <AquariumFormDialog
            open={isCreateOpen}
            isLoading={isSaving}
            onClose={() => setIsCreateOpen(false)}
            onSave={handleCreate}
        />
    );

    if (aquariums.length === 0) {
        return (
            <>
                <Box
                    sx={{
                        m: -3,
                        p: { xs: 3, sm: 6 },
                        minHeight: 'calc(100vh - 6rem)',
                        boxSizing: 'border-box',
                        display: 'grid',
                        placeItems: 'center',
                        backgroundColor: 'page.background',
                    }}
                >
                    <Stack
                        spacing={2.5}
                        sx={{
                            maxWidth: 560,
                            alignItems: 'center',
                            textAlign: 'center',
                        }}
                    >
                        <SetMealTwoToneIcon
                            aria-hidden="true"
                            sx={{
                                fontSize: { xs: 64, sm: 84 },
                                color: '#126E82',
                            }}
                        />
                        <Typography
                            variant="h3"
                            component="h1"
                            sx={{
                                color: 'card.colorTitle',
                                fontWeight: 700,
                                fontSize: { xs: '2rem', sm: '3rem' },
                            }}
                        >
                            Votre premier aquarium commence ici
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Vous n&apos;avez pas encore d&apos;aquarium.
                            Créez-en un pour commencer à suivre votre
                            installation.
                        </Typography>
                        <DialogButton
                            size="large"
                            startIcon={<AddIcon />}
                            label="Créer mon aquarium"
                            onClick={() => setIsCreateOpen(true)}
                            backgroundColor="darkBlueButton.background"
                            textColor="darkBlueButton.colorText"
                            sx={{
                                px: 4,
                                py: 1.5,
                                fontSize: '1.1rem',
                                fontWeight: 700,
                            }}
                        />
                    </Stack>
                </Box>
                {formDialog}
            </>
        );
    }

    return (
        <>
            <Box
                sx={{
                    m: -3,
                    p: { xs: 2, sm: 4, lg: 6 },
                    minHeight: 'calc(100vh - 6rem)',
                    boxSizing: 'border-box',
                    backgroundColor: 'page.background',
                }}
            >
                <PageHeaderCard
                    title="Mes aquariums"
                    description="Retrouvez ici tous les aquariums de votre compte."
                    statusSlot={
                        <StatusChip
                            label={`${aquariums.length} aquarium${aquariums.length === 1 ? '' : 's'}`}
                            color="#126E82"
                            backgroundColor="#E4F4F4"
                        />
                    }
                    actionsSlot={
                        <DialogButton
                            startIcon={<AddIcon />}
                            label="Ajouter un aquarium"
                            backgroundColor="darkBlueButton.background"
                            textColor="darkBlueButton.colorText"
                            onClick={() => setIsCreateOpen(true)}
                        />
                    }
                />
                <Grid container spacing={3}>
                    {aquariums.map((aquarium) => (
                        <Grid key={aquarium.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                            <AquariumCard aquarium={aquarium} />
                        </Grid>
                    ))}
                </Grid>
            </Box>
            {formDialog}
        </>
    );
}
