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
import FaunaCard, { type FaunaItemProps } from './FaunaCard';
import FaunaListItem from './FaunaListItem';

interface FaunaCollectionProps {
    populations: IMyPopulation[];
    /** Aquariums dont le nom a été rendu unique (cf. getAquariumLabels). */
    aquariums: Pick<IAquarium, 'id' | 'name'>[];
}

export default function FaunaCollection({
    populations,
    aquariums,
}: FaunaCollectionProps): React.JSX.Element {
    const searchParams = useSearchParams();
    // CategoryFilterBar enregistre l'onglet choisi (ici un aquarium) dans « category ».
    const selectedAquarium = searchParams.get('category');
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

    const filteredPopulations = selectedAquarium
        ? populations.filter(
              (population) => aquariumNames.get(population.aquariumId) === selectedAquarium,
          )
        : populations;

    const getItemProps = (population: IMyPopulation): FaunaItemProps => ({
        population,
        aquariumLabel: aquariumNames.get(population.aquariumId) ?? '—',
        onEdit: () => handleOpenEdit(population),
        onDelete: async () => unwrapActionResult(await deleteMyPopulation(population.id)),
    });

    return (
        <>
            {filteredPopulations.length === 0 && (
                <Typography
                    variant="h5"
                    sx={{
                        textAlign: 'center',
                        color: 'card.colorTitle',
                        fontWeight: 700,
                        mt: 8,
                    }}
                >
                    {`Aucun individu dans l'aquarium « ${selectedAquarium} »`}
                </Typography>
            )}
            {isListView ? (
                <Stack spacing={2} sx={{ mt: 6 }}>
                    {filteredPopulations.map((population) => (
                        <FaunaListItem key={population.id} {...getItemProps(population)} />
                    ))}
                </Stack>
            ) : (
                <Grid container spacing={6} sx={{ mt: 6 }}>
                    {filteredPopulations.map((population) => (
                        <Grid key={population.id} size={{ xs: 12, md: 6, lg: 4 }}>
                            <FaunaCard {...getItemProps(population)} />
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
