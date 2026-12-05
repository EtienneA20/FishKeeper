'use client';

import React, { useState } from 'react';
import { Box, Tooltip } from '@mui/material';
import ControlPointTwoToneIcon from '@mui/icons-material/ControlPointTwoTone';
import { createMyPopulation } from '@/actions/population.controller';
import DialogButton from '@/components/DialogButton';
import PageHeaderCard from '@/components/PageHeaderCard';
import StatusChip from '@/components/StatusChip';
import MyPopulationFormDialog from '@/form/dialog/MyPopulationFormDialog';
import type { PopulationFormValues } from '@/form/schema/population.schema';
import type { IAquarium } from '@/interface/entity/aquarium.entity';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import { unwrapActionResult } from '@/lib/action-result';

interface FaunaHeaderCardProps {
    populations: IMyPopulation[];
    aquariums: Pick<IAquarium, 'id' | 'name'>[];
    selectedAquariumId: string | null;
}

export default function FaunaHeaderCard({
    populations,
    aquariums,
    selectedAquariumId,
}: FaunaHeaderCardProps): React.JSX.Element {
    const hasAquarium = aquariums.length > 0;
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const nbIndividuals = populations.length;
    const nbSpecies = new Set(populations.map((population) => population.speciesId)).size;

    const handleSave = async (values: PopulationFormValues): Promise<void> => {
        setIsSaving(true);
        try {
            unwrapActionResult(await createMyPopulation(values));
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <>
            <PageHeaderCard
                title="Espèces & Vivant"
                description="Inventaire détaillé du vivant et contrôle de compatibilité."
                statusSlot={
                    <StatusChip
                        label={`${nbIndividuals} individu${nbIndividuals > 1 ? 's' : ''} / ${nbSpecies} espèce${nbSpecies > 1 ? 's' : ''}`}
                        color="#009d8d"
                        backgroundColor="#e5f5f4"
                    />
                }
                actionsSlot={
                    <Tooltip
                        title={hasAquarium ? '' : "Créez d'abord un aquarium pour pouvoir ajouter un individu."}
                    >
                        {/* Un bouton désactivé ne déclenche pas le Tooltip : on l'enveloppe. */}
                        <Box component="span">
                            <DialogButton
                                startIcon={<ControlPointTwoToneIcon />}
                                label="Ajouter un individu"
                                backgroundColor="darkBlueButton.background"
                                textColor="darkBlueButton.colorText"
                                onClick={() => setIsAddOpen(true)}
                                disabled={!hasAquarium}
                            />
                        </Box>
                    </Tooltip>
                }
            />
            <MyPopulationFormDialog
                open={isAddOpen}
                aquariums={aquariums}
                defaultAquariumId={selectedAquariumId}
                isLoading={isSaving}
                onClose={() => setIsAddOpen(false)}
                onSave={handleSave}
            />
        </>
    );
}
