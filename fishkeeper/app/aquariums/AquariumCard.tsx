'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Avatar, Box, Chip, Stack, Typography } from '@mui/material';
import SetMealTwoToneIcon from '@mui/icons-material/SetMealTwoTone';
import DashboardTwoToneIcon from '@mui/icons-material/DashboardTwoTone';

import DialogButton from '@/components/DialogButton';
import StatusChip from '@/components/StatusChip';
import { WATER_TYPE_LABEL } from '@/constants/enum/water-type.enum';
import { useAquariumSelection } from '@/contexts/AquariumSelectionContext';
import type { IAquariumSummary } from '@/interface/entity/aquarium.entity';

interface AquariumCardProps {
    aquarium: IAquariumSummary;
}

function formatDate(date: Date | null): string {
    return date
        ? new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC' }).format(date)
        : 'Non renseignée';
}

export default function AquariumCard({
    aquarium,
}: AquariumCardProps): React.JSX.Element {
    const router = useRouter();
    const { selectedAquariumId, selectAquarium } = useAquariumSelection();
    const [error, setError] = useState<string | null>(null);
    const isSelected = selectedAquariumId === aquarium.id;

    const openDashboard = (): void => {
        setError(null);
        try {
            selectAquarium(aquarium.id);
            router.push('/');
        } catch (cause) {
            setError(
                cause instanceof Error
                    ? cause.message
                    : 'Impossible de sélectionner cet aquarium.'
            );
        }
    };

    return (
        <Box
            component="article"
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
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                }}
            >
                {aquarium.imageURL ? (
                    <Box
                        component="img"
                        src={aquarium.imageURL}
                        alt={aquarium.name}
                        sx={{
                            width: 56,
                            height: 56,
                            flexShrink: 0,
                            objectFit: 'cover',
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            borderRadius: 3,
                        }}
                    />
                ) : (
                    <Avatar
                        sx={{
                            width: 56,
                            height: 56,
                            flexShrink: 0,
                            color: '#126E82',
                            bgcolor: 'card.backgroundInput',
                            border: '1px solid rgba(0, 0, 0, 0.1)',
                            borderRadius: 3,
                        }}
                    >
                        <SetMealTwoToneIcon />
                    </Avatar>
                )}
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-start',
                        gap: 1,
                        flexGrow: 1,
                        minWidth: 0,
                    }}
                >
                    <Stack
                        direction="row"
                        spacing={1}
                        useFlexGap
                        sx={{ flexWrap: 'wrap' }}
                    >
                        <Chip
                            size="small"
                            label={WATER_TYPE_LABEL[aquarium.waterType]}
                            sx={{
                                backgroundColor: 'card.backgroundInput',
                                color: 'card.colorText',
                                fontWeight: 500,
                                borderRadius: 1,
                            }}
                        />
                        {isSelected && (
                            <StatusChip
                                label="Sélectionné"
                                color="#009d8d"
                                backgroundColor="#e5f5f4"
                            />
                        )}
                    </Stack>
                    <Typography
                        variant="h6"
                        component="h2"
                        sx={{
                            color: 'card.colorTitle',
                            fontWeight: 700,
                            lineHeight: 1.3,
                            overflowWrap: 'anywhere',
                        }}
                    >
                        {aquarium.name}
                    </Typography>
                </Box>
            </Box>

            <Box
                sx={{
                    p: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    backgroundColor: '#EFF4FF',
                    border: '1px solid',
                    borderColor: '#E5EAF5',
                    borderRadius: 2,
                }}
            >
                <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                    Volume net
                </Typography>
                <Typography
                    variant="body2"
                    sx={{ color: 'card.colorTitle', fontWeight: 700 }}
                >
                    {aquarium.netVolume} L / {aquarium.grossVolume} L brut
                </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', px: 1 }}>
                {[
                    {
                        label: 'Biotope',
                        value: aquarium.biotope || 'Non renseigné',
                    },
                    {
                        label: 'Mise en eau',
                        value: formatDate(aquarium.startedAt),
                    },
                    ...(aquarium.dimension
                        ? [{ label: 'Dimensions', value: aquarium.dimension }]
                        : []),
                ].map((detail, index) => (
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
                        <Typography
                            variant="body2"
                            sx={{ color: 'card.colorText' }}
                        >
                            {detail.label}
                        </Typography>
                        <Typography
                            variant="caption"
                            sx={{
                                color: 'card.colorTitle',
                                fontWeight: 500,
                                textAlign: 'right',
                            }}
                        >
                            {detail.value}
                        </Typography>
                    </Box>
                ))}
            </Box>

            <Box sx={{ mt: 'auto' }}>
                {error && <Alert severity="error">{error}</Alert>}
                <DialogButton
                    fullWidth
                    startIcon={<DashboardTwoToneIcon />}
                    label="Ouvrir le tableau de bord"
                    backgroundColor="darkBlueButton.background"
                    textColor="darkBlueButton.colorText"
                    onClick={openDashboard}
                    sx={{ fontWeight: 600 }}
                />
            </Box>
        </Box>
    );
}
