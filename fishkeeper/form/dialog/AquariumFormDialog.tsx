'use client';

import { Alert, Dialog, DialogContent, DialogTitle } from '@mui/material';
import { useState } from 'react';

import AquariumForm from '@/form/form/AquariumForm';
import type { AquariumFormValues } from '@/form/schema/aquarium.schema';

interface AquariumFormDialogProps {
    open: boolean;
    isLoading?: boolean;
    onClose: () => void;
    onSave: (values: AquariumFormValues) => void | Promise<void>;
}

export default function AquariumFormDialog({
    open,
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
                Créer un aquarium
            </DialogTitle>
            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}
                <AquariumForm
                    isLoading={isLoading}
                    onSubmit={handleSubmit}
                    onCancel={handleClose}
                />
            </DialogContent>
        </Dialog>
    );
}
