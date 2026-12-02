'use client';

import React, { useId, useState } from 'react';
import {
    Box,
    Button,
    Chip,
    Dialog,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import { formatCalendarDate, formatWithUnit } from '@/lib/format';
import FaunaActions from './FaunaActions';
import FaunaAvatar from './FaunaAvatar';
import FaunaCompatibility from './FaunaCompatibility';
import type { FaunaGroupProps } from './FaunaSummary';

export interface FaunaItemProps extends FaunaGroupProps {
    onEdit: (population: IMyPopulation) => void;
    onDelete: (population: IMyPopulation) => Promise<void>;
}

/** Lien « Voir tous les détails » et sa fenêtre : espèce, compatibilité et individus. */
export default function FaunaDetails({
    group,
    aquariumLabel,
    onEdit,
    onDelete,
}: FaunaItemProps): React.JSX.Element {
    const titleId = useId();
    const [isOpen, setIsOpen] = useState(false);
    const { species, compatibility, individuals } = group;

    return (
        <>
            <Button
                onClick={() => setIsOpen(true)}
                aria-label={`Voir tous les détails de ${species.name} (${aquariumLabel})`}
                aria-haspopup="dialog"
                sx={{
                    alignSelf: 'flex-start',
                    px: 0.5,
                    color: 'card.colorTitle',
                    fontWeight: 600,
                    textTransform: 'none',
                }}
            >
                {'Voir tous les détails >'}
            </Button>

            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                aria-labelledby={titleId}
                fullWidth
                maxWidth="sm"
                slotProps={{
                    paper: {
                        sx: {
                            backgroundColor: 'card.background',
                            border: '1px solid',
                            borderColor: 'card.borderColor',
                            borderRadius: 4,
                        },
                    },
                }}
            >
                <Box sx={{ display: 'flex', alignItems: 'flex-start', pr: 2, pt: 1 }}>
                    <DialogTitle
                        id={titleId}
                        sx={{ flexGrow: 1, pb: 1, fontWeight: 700, overflowWrap: 'anywhere' }}
                    >
                        {species.name}
                    </DialogTitle>
                    <IconButton aria-label="Fermer" onClick={() => setIsOpen(false)} sx={{ mt: 1 }}>
                        <CloseIcon />
                    </IconButton>
                </Box>
                <DialogContent>
                    <Stack spacing={2}>
                        <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                            {[species.scientificName, aquariumLabel].filter(Boolean).join(' • ')}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {species.categories.map((category) => (
                                <Chip
                                    key={category.id}
                                    size="small"
                                    label={category.name}
                                    title={category.name}
                                    sx={{
                                        backgroundColor: 'card.backgroundInput',
                                        color: 'card.colorText',
                                        fontWeight: 500,
                                        borderRadius: 1,
                                    }}
                                />
                            ))}
                        </Box>

                        <FaunaCompatibility compatibility={compatibility} />

                        <Typography component="h3" sx={{ color: 'card.colorTitle', fontWeight: 700 }}>
                            Individus
                        </Typography>
                        {individuals.map((individual) => {
                            const name = individual.name || 'Individu sans nom';

                            return (
                                <Box
                                    key={individual.id}
                                    sx={{
                                        p: 1.5,
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 1.5,
                                        border: '1px solid',
                                        borderColor: 'card.borderColor',
                                        borderRadius: 2,
                                    }}
                                >
                                    <FaunaAvatar
                                        src={individual.imageURL ?? species.imageURL}
                                        alt={name}
                                        size={48}
                                    />
                                    <Box sx={{ flexGrow: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                                        <Typography
                                            component="h4"
                                            sx={{ color: 'card.colorTitle', fontWeight: 600 }}
                                        >
                                            {name}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                                            {`Introduit le ${formatCalendarDate(individual.introducedAt)}`}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                                            {`Taille : ${formatWithUnit(individual.size, 'cm')} • Poids : ${formatWithUnit(individual.weight, 'g')}`}
                                        </Typography>
                                        <Typography variant="body2" sx={{ color: 'card.colorText' }}>
                                            {individual.notes || 'Aucune note enregistrée'}
                                        </Typography>
                                    </Box>
                                    <FaunaActions
                                        title={name}
                                        onEdit={() => onEdit(individual)}
                                        onDelete={() => onDelete(individual)}
                                    />
                                </Box>
                            );
                        })}
                    </Stack>
                </DialogContent>
            </Dialog>
        </>
    );
}
