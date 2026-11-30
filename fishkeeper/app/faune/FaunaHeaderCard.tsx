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
}

export default function FaunaHeaderCard({
    populations,
    aquariums,
}: FaunaHeaderCardProps): React.JSX.Element {
    const hasAquarium = aquariums.length > 0;
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    const nbCompatible = populations.filter(
        (population) => population.compatibility.status === 'COMPATIBLE',
    ).length;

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
                title="Faune & Flore"
                description="Inventaire des habitants de vos aquariums et compatibilité avec leur bac."
                statusSlot={
                    <StatusChip
                        label={`Individus compatibles (${nbCompatible}/${populations.length})`}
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
                isLoading={isSaving}
                onClose={() => setIsAddOpen(false)}
                onSave={handleSave}
            />
        </>
    );
}
