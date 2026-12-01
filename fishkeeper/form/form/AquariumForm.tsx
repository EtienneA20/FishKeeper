'use client';

import {
    Box,
    CircularProgress,
    MenuItem,
    Stack,
    TextField,
} from '@mui/material';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm } from 'react-hook-form';

import DialogButton from '@/components/DialogButton';
import { EWaterType, WATER_TYPE_LABEL } from '@/constants/enum/water-type.enum';
import {
    aquariumSchema,
    type AquariumFormValues,
} from '../schema/aquarium.schema';

interface AquariumFormProps {
    isLoading?: boolean;
    onSubmit: (values: AquariumFormValues) => void | Promise<void>;
    onCancel: () => void;
}

export default function AquariumForm({
    isLoading = false,
    onSubmit,
    onCancel,
}: AquariumFormProps): React.JSX.Element {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<AquariumFormValues>({
        resolver: yupResolver(aquariumSchema),
        defaultValues: {
            name: '',
            grossVolume: undefined,
            netVolume: undefined,
            waterType: EWaterType.FRESH_SOFT,
            biotope: '',
            startedAt: '',
            dimension: '',
        },
    });

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2}>
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                        gap: 2,
                        pt: 1,
                    }}
                >
                    <TextField
                        label="Nom de l'aquarium"
                        {...register('name')}
                        error={Boolean(errors.name)}
                        helperText={errors.name?.message}
                        fullWidth
                        disabled={isLoading}
                        sx={{ gridColumn: '1 / -1' }}
                    />
                    <TextField
                        label="Volume brut (L)"
                        type="number"
                        {...register('grossVolume')}
                        error={Boolean(errors.grossVolume)}
                        helperText={errors.grossVolume?.message}
                        slotProps={{ htmlInput: { min: 0.01, step: 'any' } }}
                        fullWidth
                        disabled={isLoading}
                    />
                    <TextField
                        label="Volume net (L)"
                        type="number"
                        {...register('netVolume')}
                        error={Boolean(errors.netVolume)}
                        helperText={errors.netVolume?.message}
                        slotProps={{ htmlInput: { min: 0.01, step: 'any' } }}
                        fullWidth
                        disabled={isLoading}
                    />
                    <Controller
                        name="waterType"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                select
                                label="Type d'eau"
                                error={Boolean(errors.waterType)}
                                helperText={errors.waterType?.message}
                                fullWidth
                                disabled={isLoading}
                                sx={{ gridColumn: '1 / -1' }}
                            >
                                {Object.values(EWaterType).map((waterType) => (
                                    <MenuItem key={waterType} value={waterType}>
                                        {WATER_TYPE_LABEL[waterType]}
                                    </MenuItem>
                                ))}
                            </TextField>
                        )}
                    />
                    <TextField
                        label="Biotope"
                        {...register('biotope')}
                        error={Boolean(errors.biotope)}
                        helperText={errors.biotope?.message}
                        fullWidth
                        disabled={isLoading}
                    />
                    <TextField
                        label="Date de mise en eau"
                        type="date"
                        {...register('startedAt')}
                        error={Boolean(errors.startedAt)}
                        helperText={errors.startedAt?.message}
                        slotProps={{ inputLabel: { shrink: true } }}
                        fullWidth
                        disabled={isLoading}
                    />
                    <TextField
                        label="Dimensions (ex. 120 x 50 x 50 cm)"
                        {...register('dimension')}
                        error={Boolean(errors.dimension)}
                        helperText={errors.dimension?.message}
                        fullWidth
                        disabled={isLoading}
                        sx={{ gridColumn: '1 / -1' }}
                    />
                    <TextField
                        label="URL de l'image (facultatif)"
                        type="url"
                        {...register('imageURL')}
                        error={Boolean(errors.imageURL)}
                        helperText={errors.imageURL?.message}
                        fullWidth
                        disabled={isLoading}
                        sx={{ gridColumn: '1 / -1' }}
                    />
                </Box>

                <Stack
                    direction="row"
                    spacing={1}
                    sx={{ justifyContent: 'flex-end' }}
                >
                    <DialogButton
                        type="button"
                        label="Annuler"
                        backgroundColor="grey.700"
                        textColor="common.white"
                        onClick={onCancel}
                        disabled={isLoading}
                    />
                    <DialogButton
                        type="submit"
                        label={isLoading ? undefined : 'Créer'}
                        startIcon={
                            isLoading ? (
                                <CircularProgress size={20} />
                            ) : undefined
                        }
                        backgroundColor="darkBlueButton.background"
                        textColor="darkBlueButton.colorText"
                        disabled={isLoading}
                    />
                </Stack>
            </Stack>
        </Box>
    );
}
