'use client';

import {
    Box,
    CircularProgress,
    Grid,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { yupResolver } from '@hookform/resolvers/yup';
import { Controller, useForm, useWatch } from 'react-hook-form';

import DialogButton from '@/components/DialogButton';
import NumberField from '@/components/utils/NumberField';
import { AQUARIUM_LIMITS } from '@/constants/form-limits';
import { EWaterType, WATER_TYPE_LABEL } from '@/constants/enum/water-type.enum';
import {
    aquariumSchema,
    type AquariumFormValues,
} from '../schema/aquarium.schema';

interface AquariumFormProps {
    initialValues?: Partial<AquariumFormValues>;
    isLoading?: boolean;
    onSubmit: (values: AquariumFormValues) => void | Promise<void>;
    onCancel: () => void;
    submitLabel?: string;
}

export default function AquariumForm({
    initialValues,
    isLoading = false,
    onSubmit,
    onCancel,
    submitLabel = 'Créer',
}: AquariumFormProps): React.JSX.Element {
    const {
        register,
        handleSubmit,
        control,
        setValue,
        formState: { errors },
    } = useForm<AquariumFormValues>({
        resolver: yupResolver(aquariumSchema),
        defaultValues: {
            name: initialValues?.name ?? '',
            grossVolume: initialValues?.grossVolume,
            length: initialValues?.length,
            width: initialValues?.width,
            height: initialValues?.height,
            waterType: initialValues?.waterType ?? EWaterType.FRESH_SOFT,
            biotope: initialValues?.biotope ?? '',
            startedAt: initialValues?.startedAt ?? '',
            imageURL: initialValues?.imageURL ?? '',
        },
    });

    const length = useWatch({ control, name: 'length' });
    const width = useWatch({ control, name: 'width' });
    const height = useWatch({ control, name: 'height' });
    const suggestedGrossVolume =
        length && width && height
            ? Math.round((length * width * height) / 100) / 10
            : null;

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2}>
                <Box>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: 'card.colorTitle',
                            fontWeight: 700,
                            mb: 1,
                        }}
                    >
                        1. Mesures intérieures du bac
                    </Typography>
                    <Grid container spacing={2}>
                        {(
                            [
                                ['length', 'Longueur (cm)'],
                                ['width', 'Largeur (cm)'],
                                ['height', 'Hauteur (cm)'],
                            ] as const
                        ).map(([name, label]) => (
                            <Grid key={name} size={{ xs: 12, sm: 4 }}>
                                <Controller
                                    name={name}
                                    control={control}
                                    render={({ field }) => (
                                        <NumberField
                                            label={label}
                                            name={field.name}
                                            inputRef={field.ref}
                                            value={field.value}
                                            onChange={field.onChange}
                                            onBlur={field.onBlur}
                                            limit={AQUARIUM_LIMITS.dimension}
                                            error={Boolean(errors[name])}
                                            helperText={errors[name]?.message}
                                            fullWidth
                                            disabled={isLoading}
                                        />
                                    )}
                                />
                            </Grid>
                        ))}
                    </Grid>
                </Box>

                <Box>
                    <Typography
                        variant="subtitle1"
                        sx={{
                            color: 'card.colorTitle',
                            fontWeight: 700,
                            mb: 1,
                        }}
                    >
                        2. Volume brut
                    </Typography>
                    <Controller
                        name="grossVolume"
                        control={control}
                        render={({ field }) => (
                            <NumberField
                                label="Volume brut déclaré (L)"
                                name={field.name}
                                inputRef={field.ref}
                                value={field.value}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                limit={AQUARIUM_LIMITS.grossVolume}
                                error={Boolean(errors.grossVolume)}
                                helperText={
                                    errors.grossVolume?.message ??
                                    'Indiquez le volume brut fourni par le constructeur.'
                                }
                                fullWidth
                                disabled={isLoading}
                            />
                        )}
                    />
                    {suggestedGrossVolume !== null && (
                        <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1}
                            sx={{
                                mt: 1,
                                alignItems: {
                                    xs: 'flex-start',
                                    sm: 'center',
                                },
                            }}
                        >
                            <Typography variant="body2" color="text.secondary">
                                Suggestion d’après les mesures :{' '}
                                <strong>{suggestedGrossVolume} L</strong>
                            </Typography>
                            <DialogButton
                                type="button"
                                label="Utiliser cette suggestion"
                                variant="outlined"
                                onClick={() =>
                                    setValue(
                                        'grossVolume',
                                        suggestedGrossVolume,
                                        {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                        }
                                    )
                                }
                                disabled={isLoading}
                            />
                        </Stack>
                    )}
                </Box>

                <Typography variant="body2" color="text.secondary">
                    Le volume net sera calculé automatiquement : volume brut
                    moins le volume minimal nécessaire aux individus recensés.
                </Typography>

                <Grid container spacing={2}>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            label="Nom de l'aquarium"
                            {...register('name')}
                            error={Boolean(errors.name)}
                            helperText={errors.name?.message}
                            fullWidth
                            disabled={isLoading}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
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
                                >
                                    {Object.values(EWaterType).map(
                                        (waterType) => (
                                            <MenuItem
                                                key={waterType}
                                                value={waterType}
                                            >
                                                {WATER_TYPE_LABEL[waterType]}
                                            </MenuItem>
                                        )
                                    )}
                                </TextField>
                            )}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            label="Biotope"
                            {...register('biotope')}
                            error={Boolean(errors.biotope)}
                            helperText={errors.biotope?.message}
                            fullWidth
                            disabled={isLoading}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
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
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <TextField
                            label="URL de l'image (facultatif)"
                            type="url"
                            {...register('imageURL')}
                            error={Boolean(errors.imageURL)}
                            helperText={errors.imageURL?.message}
                            fullWidth
                            disabled={isLoading}
                        />
                    </Grid>
                </Grid>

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
                        label={isLoading ? undefined : submitLabel}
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
