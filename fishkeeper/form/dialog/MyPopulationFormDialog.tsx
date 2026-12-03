'use client';

import { Alert, CircularProgress, Dialog, DialogContent, DialogTitle, Stack } from '@mui/material';
import { useState } from 'react';

import DialogButton from '@/components/DialogButton';
import type { IMyPopulation } from '@/interface/entity/aquarium-population.entity';
import PopulationForm, { type AquariumFormOption } from '../form/PopulationForm';
import type { PopulationFormValues } from '../schema/population.schema';
import { toFormValues } from './PopulationFormDialog';

interface MyPopulationFormDialogProps {
    open: boolean;
    data?: IMyPopulation | null;
    aquariums: AquariumFormOption[];
    defaultAquariumId?: string | null;
    isLoading?: boolean;
    onClose: () => void;
    onSave: (values: PopulationFormValues, data: IMyPopulation | null) => void | Promise<void>;
}

export default function MyPopulationFormDialog({
    open,
    data = null,
    aquariums,
    defaultAquariumId,
    isLoading = false,
    onClose,
    onSave,
}: MyPopulationFormDialogProps): React.JSX.Element {
    const [error, setError] = useState<string | null>(null);

    const handleClose = (): void => {
        setError(null);
        onClose();
    };

    const handleSubmit = async (values: PopulationFormValues): Promise<void> => {
        setError(null);
        try {
            await onSave(values, data);
            handleClose();
        } catch (saveError) {
            setError(saveError instanceof Error ? saveError.message : 'Une erreur est survenue.');
        }
    };

    return (
        <Dialog
            open={open}
            onClose={isLoading ? undefined : handleClose}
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
            <DialogTitle sx={{ textAlign: 'center', fontSize: '1.5em', fontWeight: 700, pb: 1.5 }}>
                {data ? 'Modifier un individu' : 'Ajouter un individu'}
            </DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}
                <PopulationForm
                    key={data?.id ?? 'new'}
                    initialValues={
                        data
                            ? toFormValues(data)
                            : {
                                  aquariumId:
                                      defaultAquariumId ?? aquariums[0]?.id,
                              }
                    }
                    initialSpecies={data?.species ?? null}
                    aquariumOptions={aquariums}
                    isLoading={isLoading}
                    onSubmit={handleSubmit}
                    onCancel={handleClose}
                    actionsSlot={
                        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
                            <DialogButton
                                type="button"
                                label="Annuler"
                                backgroundColor="grey.700"
                                textColor="common.white"
                                onClick={handleClose}
                                disabled={isLoading}
                            />
                            <DialogButton
                                type="submit"
                                label={isLoading ? undefined : data ? 'Modifier' : 'Ajouter'}
                                startIcon={isLoading ? <CircularProgress size={20} /> : undefined}
                                backgroundColor="darkBlueButton.background"
                                textColor="darkBlueButton.colorText"
                                disabled={isLoading}
                            />
                        </Stack>
                    }
                />
            </DialogContent>
        </Dialog>
    );
}
