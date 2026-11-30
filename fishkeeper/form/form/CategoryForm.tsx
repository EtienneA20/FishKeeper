'use client';

import { Box, Button, CircularProgress, Stack, TextField } from '@mui/material';
import { yupResolver } from '@hookform/resolvers/yup';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';

import { FormAutocomplete } from '@/components/form/FormAutocomplete';
import type { ISpeciesCategory } from '@/interface/entity/species-category.entity';
import {
    categorySchema,
    type CategoryFormValues,
} from '../schema/category.schema';

export type CategoryOption = Pick<ISpeciesCategory, 'id' | 'name'> &
    Partial<Pick<ISpeciesCategory, 'description'>>;

// Définies hors du composant pour rester stables entre les rendus.
const getCategoryId = (option: CategoryOption): string => option.id;
const getCategoryName = (option: CategoryOption): string => option.name;
const getCategoryDescription = (
    option: CategoryOption
): string | null | undefined => option.description;
const formatCategoryCount = (count: number): string =>
    count === 0
        ? 'Aucune sélectionnée'
        : `${count} catégorie${count > 1 ? 's' : ''} sélectionnée${count > 1 ? 's' : ''}`;

interface CategoryFormProps {
    initialValues?: Partial<CategoryFormValues>;
    categoryOptions: CategoryOption[];
    isLoading?: boolean;
    onSubmit: (values: CategoryFormValues) => void | Promise<void>;
    onCancel: () => void;
    submitLabel?: string;
}

export default function CategoryForm({
    initialValues,
    categoryOptions,
    isLoading = false,
    onSubmit,
    onCancel,
    submitLabel = 'Enregistrer',
}: CategoryFormProps): React.JSX.Element {
    const {
        register,
        handleSubmit,
        reset,
        control,
        formState: { errors },
    } = useForm<CategoryFormValues>({
        resolver: yupResolver(categorySchema),
        defaultValues: {
            name: initialValues?.name ?? '',
            description: initialValues?.description ?? '',
            incompatibleWithIds: initialValues?.incompatibleWithIds ?? [],
        },
    });

    const incompatibleKey = initialValues?.incompatibleWithIds?.join(',');
    useEffect(() => {
        reset({
            name: initialValues?.name ?? '',
            description: initialValues?.description ?? '',
            incompatibleWithIds: initialValues?.incompatibleWithIds ?? [],
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        initialValues?.name,
        initialValues?.description,
        incompatibleKey,
        reset,
    ]);

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2} sx={{ pt: 1 }}>
                <TextField
                    label="Nom"
                    {...register('name')}
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    autoFocus
                    fullWidth
                    disabled={isLoading}
                />
                <TextField
                    label="Description"
                    {...register('description')}
                    error={Boolean(errors.description)}
                    helperText={errors.description?.message}
                    fullWidth
                    multiline
                    minRows={3}
                    disabled={isLoading}
                />
                <FormAutocomplete
                    name="incompatibleWithIds"
                    control={control}
                    multiple
                    options={categoryOptions}
                    getOptionValue={getCategoryId}
                    getOptionLabel={getCategoryName}
                    getOptionDescription={getCategoryDescription}
                    label="Catégories incompatibles"
                    placeholder="Rechercher une catégorie…"
                    helperText="L'incompatibilité s'applique dans les deux sens."
                    dialogTitle="Choisir les catégories incompatibles"
                    noOptionsText="Aucune catégorie ne correspond à votre recherche"
                    emptyText="Aucune catégorie incompatible pour l'instant"
                    formatSelectionCount={formatCategoryCount}
                    disabled={isLoading}
                />

                <Stack direction="row" spacing={1}>
                    <Button
                        type="button"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        Annuler
                    </Button>
                    <Button
                        type="submit"
                        variant="contained"
                        disabled={isLoading}
                    >
                        {isLoading ? (
                            <CircularProgress size={20} />
                        ) : (
                            submitLabel
                        )}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
}
