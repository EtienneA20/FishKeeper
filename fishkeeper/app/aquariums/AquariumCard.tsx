'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Alert,
    Avatar,
    Box,
    Chip,
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
    Stack,
    Typography,
} from '@mui/material';
import SetMealTwoToneIcon from '@mui/icons-material/SetMealTwoTone';
import DashboardTwoToneIcon from '@mui/icons-material/DashboardTwoTone';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Pencil, Trash2 } from 'lucide-react';

import DialogButton from '@/components/DialogButton';
import StatusChip from '@/components/StatusChip';
import ConfirmDialog from '@/components/utils/ConfirmDialog';
import { deleteAquarium, updateAquarium } from '@/actions/aquarium.controller';
import { WATER_TYPE_LABEL } from '@/constants/enum/water-type.enum';
import { useAquariumSelection } from '@/contexts/AquariumSelectionContext';
import type { AquariumFormValues } from '@/form/schema/aquarium.schema';
import type { IAquariumSummary } from '@/interface/entity/aquarium.entity';
import { formatAquariumDimensions } from '@/lib/aquarium-dimensions';
import { unwrapActionResult } from '@/lib/action-result';

import AquariumFormDialog from '@/form/dialog/AquariumFormDialog';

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
    const { selectedAquariumId, selectAquarium, refreshAquariums } =
        useAquariumSelection();
    const [error, setError] = useState<string | null>(null);
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const isSelected = selectedAquariumId === aquarium.id;
    const isMenuOpen = Boolean(menuAnchor);

    const closeMenu = (): void => setMenuAnchor(null);

    const handleEdit = (): void => {
        closeMenu();
        setIsEditOpen(true);
    };

    const handleAskDelete = (): void => {
        closeMenu();
        setDeleteError(null);
        setIsConfirmOpen(true);
    };

    const handleSave = async (values: AquariumFormValues): Promise<void> => {
        setIsSaving(true);
        try {
            unwrapActionResult(await updateAquarium(aquarium.id, values));
            setIsEditOpen(false);
            await refreshAquariums();
            router.refresh();
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (): Promise<void> => {
        setIsDeleting(true);
        setDeleteError(null);
        try {
            unwrapActionResult(await deleteAquarium(aquarium.id));
            setIsConfirmOpen(false);
            await refreshAquariums();
            router.refresh();
        } catch (cause) {
            setDeleteError(
                cause instanceof Error
                    ? cause.message
                    : 'Une erreur est survenue pendant la suppression.'
            );
        } finally {
            setIsDeleting(false);
        }
    };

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
                transition:
                    'transform 180ms ease, box-shadow 180ms ease, border-color 180ms ease',
                backgroundColor: 'card.background',
                border: '1px solid',
                borderColor: 'card.borderColor',
                borderRadius: 4,
                '&:hover': {
                    transform: 'translateY(-3px)',
                    borderColor: 'rgba(18, 110, 130, 0.55)',
                    boxShadow:
                        '0 0 0 1px rgba(18, 110, 130, 0.12), 0 0 22px 4px rgba(18, 110, 130, 0.2), 0 12px 28px rgba(3, 28, 56, 0.12)',
                },
                '@media (prefers-reduced-motion: reduce)': {
                    transition: 'none',
                    '&:hover': { transform: 'none' },
                },
            }}
        >
            {aquarium.imageURL && (
                <Box
                    sx={{
                        position: 'relative',
                        width: '100%',
                        height: { xs: 150, sm: 180 },
                        overflow: 'hidden',
                        border: '1px solid rgba(0, 0, 0, 0.1)',
                        borderRadius: 3,
                    }}
                >
                    <Box
                        component="img"
                        src={aquarium.imageURL}
                        alt={aquarium.name}
                        loading="lazy"
                        sx={{
                            display: 'block',
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                        }}
                    />
                </Box>
            )}
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                }}
            >
                {!aquarium.imageURL && (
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
                <IconButton
                    size="small"
                    aria-label={`Plus d'actions pour ${aquarium.name}`}
                    aria-controls={
                        isMenuOpen
                            ? `aquarium-actions-menu-${aquarium.id}`
                            : undefined
                    }
                    aria-haspopup="true"
                    aria-expanded={isMenuOpen ? 'true' : undefined}
                    onClick={(event) => setMenuAnchor(event.currentTarget)}
                    sx={{ color: 'card.colorText', mt: -0.5, mr: -0.5 }}
                >
                    <MoreVertIcon fontSize="small" />
                </IconButton>
                <Menu
                    id={`aquarium-actions-menu-${aquarium.id}`}
                    anchorEl={menuAnchor}
                    open={isMenuOpen}
                    onClose={closeMenu}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                    transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                    slotProps={{
                        paper: {
                            sx: {
                                minWidth: 160,
                                borderRadius: 3,
                                border: '1px solid',
                                borderColor: 'divider',
                                boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.08)',
                            },
                        },
                    }}
                >
                    <MenuItem onClick={handleEdit}>
                        <ListItemIcon>
                            <Pencil size={16} />
                        </ListItemIcon>
                        <ListItemText>Modifier</ListItemText>
                    </MenuItem>
                    <MenuItem
                        onClick={handleAskDelete}
                        sx={{ color: '#DC2626' }}
                    >
                        <ListItemIcon sx={{ color: 'inherit' }}>
                            <Trash2 size={16} />
                        </ListItemIcon>
                        <ListItemText>Supprimer</ListItemText>
                    </MenuItem>
                </Menu>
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
                    {
                        label: 'Dimensions (L × l × H)',
                        value: formatAquariumDimensions(aquarium.dimension),
                    },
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
            <AquariumFormDialog
                open={isEditOpen}
                data={aquarium}
                isLoading={isSaving}
                onClose={() => setIsEditOpen(false)}
                onSave={handleSave}
            />
            <ConfirmDialog
                open={isConfirmOpen}
                title="Supprimer l'aquarium ?"
                isLoading={isDeleting}
                error={deleteError}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleDelete}
                message={
                    <Alert severity="warning">
                        La suppression de <strong>{aquarium.name}</strong> sera
                        définitive. Toutes les données et tout l&apos;historique
                        associés à cet aquarium seront perdus, notamment les
                        individus, les mesures d&apos;eau et les données
                        d&apos;entretien. Choisissez « Annuler » pour revenir en
                        arrière sans supprimer l&apos;aquarium.
                    </Alert>
                }
            />
        </Box>
    );
}
