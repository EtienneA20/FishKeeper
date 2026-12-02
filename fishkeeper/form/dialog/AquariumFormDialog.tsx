'use client';

import { Alert, Dialog, DialogContent, DialogTitle } from '@mui/material';
import { useState } from 'react';

import AquariumForm from '@/form/form/AquariumForm';
import type { AquariumFormValues } from '@/form/schema/aquarium.schema';
import type { IAquariumSummary } from '@/interface/entity/aquarium.entity';
import { parseAquariumDimensions } from '@/lib/aquarium-dimensions';

interface AquariumFormDialogProps {
    open: boolean;
    data?: IAquariumSummary | null;
    isLoading?: boolean;
    onClose: () => void;
    onSave: (values: AquariumFormValues) => void | Promise<void>;
}

function toFormValues(data: IAquariumSummary): Partial<AquariumFormValues> {
    return {
        name: data.name,
        grossVolume: data.grossVolume,
        ...parseAquariumDimensions(data.dimension),
        waterType: data.waterType,
        biotope: data.biotope ?? '',
        startedAt: data.startedAt
            ? new Date(data.startedAt).toISOString().slice(0, 10)
            : '',
        imageURL: data.imageURL ?? '',
    };
}

export default function AquariumFormDialog({
    open,
    data = null,
    isLoading = false,
    onClose,
    onSave,
}: AquariumFormDialogProps): React.JSX.Element {
    const [error, setError] = useState<string | null>(null);

    const handleClose = (): void => {
        setError(null);
        onClose();
    };

    const handleSubmit = async (values: AquariumFormValues): Promise<void> => {
        setError(null);
        try {
            await onSave(values);
            handleClose();
        } catch (saveError) {
            setError(
                saveError instanceof Error
                    ? saveError.message
                    : 'Une erreur est survenue.'
            );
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
            <DialogTitle
                sx={{
                    textAlign: 'center',
                    fontSize: '1.5em',
                    fontWeight: 700,
                    pb: 1.5,
                }}
            >
                {data ? 'Modifier un aquarium' : 'Créer un aquarium'}
            </DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}
                <AquariumForm
                    key={data?.id ?? 'new'}
                    initialValues={data ? toFormValues(data) : undefined}
                    isLoading={isLoading}
                    onSubmit={handleSubmit}
                    onCancel={handleClose}
                    submitLabel={data ? 'Enregistrer' : 'Créer'}
                />
            </DialogContent>
        </Dialog>
    );
}
