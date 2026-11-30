'use client';

import React, { useMemo, useState } from 'react';
import { Grid, Stack, Typography } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import { deleteMyPopulation, updateMyPopulation } from '@/actions/population.controller';
import MyPopulationFormDialog from '@/form/dialog/MyPopulationFormDialog';
import type { PopulationFormValues } from '@/form/schema/population.schema';
import type { IAquarium } from '@/interface/entity/aquarium.entity';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import { unwrapActionResult } from '@/lib/action-result';
import type { IPopulationGroup } from '@/lib/population-groups';
import FaunaCard from './FaunaCard';
import type { FaunaItemProps } from './FaunaDetails';
import FaunaListItem from './FaunaListItem';

interface FaunaCollectionProps {
    groups: IPopulationGroup[];
    /** Aquariums dont le nom a été rendu unique (cf. getAquariumLabels). */
    aquariums: Pick<IAquarium, 'id' | 'name'>[];
}

export default function FaunaCollection({
    groups,
    aquariums,
}: FaunaCollectionProps): React.JSX.Element {
    const searchParams = useSearchParams();
    // CategoryFilterBar enregistre l'onglet choisi (ici une espèce) dans « category ».
    const selectedSpecies = searchParams.get('category');
    const isListView = searchParams.get('viewmode') === 'list';

    const aquariumNames = useMemo(
        () => new Map(aquariums.map((aquarium) => [aquarium.id, aquarium.name])),
        [aquariums],
    );

    const [editingPopulation, setEditingPopulation] = useState<IMyPopulation | null>(null);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const handleOpenEdit = (population: IMyPopulation): void => {
        setEditingPopulation(population);
        setIsEditOpen(true);
    };

    const handleSaveEdit = async (
        values: PopulationFormValues,
        population: IMyPopulation | null,
    ): Promise<void> => {
        if (!population) return;
        setIsSaving(true);
        try {
            unwrapActionResult(await updateMyPopulation(population.id, values));
        } finally {
            setIsSaving(false);
        }
    };

    const filteredGroups = selectedSpecies
        ? groups.filter((group) => group.species.name === selectedSpecies)
        : groups;

    const getItemProps = (group: IPopulationGroup): FaunaItemProps => ({
        group,
        aquariumLabel: aquariumNames.get(group.aquariumId) ?? '—',
        onEdit: handleOpenEdit,
        onDelete: async (population) =>
            unwrapActionResult(await deleteMyPopulation(population.id)),
    });

    return (
        <>
            {filteredGroups.length === 0 && (
                <Typography
                    variant="h5"
                    sx={{
                        textAlign: 'center',
                        color: 'card.colorTitle',
                        fontWeight: 700,
                        mt: 8,
                    }}
                >
                    {`Aucun individu de l'espèce « ${selectedSpecies} »`}
                </Typography>
            )}
            {isListView ? (
                <Stack spacing={2} sx={{ mt: 4 }}>
                    {filteredGroups.map((group) => (
                        <FaunaListItem key={group.id} {...getItemProps(group)} />
                    ))}
                </Stack>
            ) : (
                <Grid container spacing={3} sx={{ mt: 4 }}>
                    {filteredGroups.map((group) => (
                        <Grid key={group.id} size={{ xs: 12, md: 6, lg: 4 }}>
                            <FaunaCard {...getItemProps(group)} />
                        </Grid>
                    ))}
                </Grid>
            )}
            <MyPopulationFormDialog
                open={isEditOpen}
                data={editingPopulation}
                aquariums={aquariums}
                isLoading={isSaving}
                onClose={() => setIsEditOpen(false)}
                onSave={handleSaveEdit}
            />
        </>
    );
}
