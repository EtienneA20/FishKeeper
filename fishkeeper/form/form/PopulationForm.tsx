'use client';

import {
    Autocomplete,
    Alert,
    Box,
    Button,
    CircularProgress,
    Grid,
    Stack,
    TextField,
} from '@mui/material';
import { yupResolver } from '@hookform/resolvers/yup';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';

import { searchSpeciesOptions } from '@/actions/species.controller';
import { FormAutocomplete } from '@/components/form/FormAutocomplete';
import NumberField from '@/components/utils/NumberField';
import {
    POPULATION_LIMITS,
    POPULATION_MIN_DATE,
    TEXT_LIMITS,
} from '@/constants/form-limits';
import type { IPopulationAquariumOption } from '@/interface/entity/aquarium-population.entity';
import type { ISpeciesOption } from '@/interface/entity/species.entity';
import {
    populationSchema,
    todayAsInputValue,
    type PopulationFormValues,
} from '../schema/population.schema';

const SEARCH_DELAY_MS = 300;

/** Le propriétaire n'est affiché que s'il est fourni (gestion des données). */
export type AquariumFormOption = Pick<IPopulationAquariumOption, 'id' | 'name'> &
    Partial<Pick<IPopulationAquariumOption, 'ownerName'>>;

interface PopulationFormProps {
    initialValues?: Partial<PopulationFormValues>;
    /** Espèce déjà sélectionnée (modification), affichée sans attendre une recherche. */
    initialSpecies?: ISpeciesOption | null;
    aquariumOptions: AquariumFormOption[];
    isLoading?: boolean;
    onSubmit: (values: PopulationFormValues) => void | Promise<void>;
    onCancel: () => void;
    submitLabel?: string;
    /** Remplace les boutons par défaut (doit contenir un bouton `submit`). */
    actionsSlot?: React.ReactNode;
}

const getAquariumId = (option: AquariumFormOption): string => option.id;
const getAquariumName = (option: AquariumFormOption): string => option.name;
const getAquariumOwner = (option: AquariumFormOption): string | null =>
    option.ownerName ? `Propriétaire : ${option.ownerName}` : null;
const formatAquariumCount = (count: number): string =>
    count === 0 ? 'Obligatoire' : 'Aquarium sélectionné';

function formatSpeciesOption(option: ISpeciesOption): string {
    const name = option.scientificName
        ? `${option.name} (${option.scientificName})`
        : option.name;
    return option.minVolume === null
        ? `${name} — volume minimal à renseigner`
        : `${name} — minimum ${option.minVolume} L`;
}
const getSpeciesId = (option: ISpeciesOption): string => option.id;
const getSpeciesName = (option: ISpeciesOption): string => option.name;
const getSpeciesScientificName = (option: ISpeciesOption): string | null =>
    option.scientificName;
const formatSpeciesCount = (count: number): string =>
    count === 0 ? 'Obligatoire' : 'Espèce sélectionnée';
const formatSpeciesResultCount = (count: number): string =>
    `${count.toLocaleString('fr-FR')} espèce${count > 1 ? 's' : ''}`;

export default function PopulationForm({
    initialValues,
    initialSpecies = null,
    aquariumOptions,
    isLoading = false,
    onSubmit,
    onCancel,
    submitLabel = 'Enregistrer',
    actionsSlot,
}: PopulationFormProps): React.JSX.Element {
    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
    } = useForm<PopulationFormValues>({
        resolver: yupResolver(populationSchema),
        defaultValues: {
            ...initialValues,
            name: initialValues?.name ?? '',
            introducedAt: initialValues?.introducedAt ?? todayAsInputValue(),
            notes: initialValues?.notes ?? '',
            imageURL: initialValues?.imageURL ?? '',
            aquariumId: initialValues?.aquariumId ?? '',
            speciesId: initialValues?.speciesId ?? '',
        },
    });

    const hasOwners = aquariumOptions.some((option) => option.ownerName);

    // Recherche des espèces côté serveur : la base en contient trop pour tout charger.
    // Les espèces déjà rencontrées sont gardées pour afficher le nom de l'espèce choisie.
    const [knownSpecies, setKnownSpecies] = useState(
        () =>
            new Map(
                initialSpecies ? [[initialSpecies.id, initialSpecies]] : []
            )
    );
    const [speciesSearch, setSpeciesSearch] = useState('');
    const [speciesOptions, setSpeciesOptions] = useState<ISpeciesOption[]>([]);
    const [speciesTotal, setSpeciesTotal] = useState(0);
    // Recherche des résultats affichés : la suite de la liste doit la reprendre.
    const [loadedSearch, setLoadedSearch] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [speciesSearchError, setSpeciesSearchError] = useState<string | null>(
        null
    );
    // Seule la dernière requête est prise en compte, même si une plus ancienne répond après.
    const lastRequest = useRef(0);

    const loadSpecies = useCallback(
        async (search: string, offset: number): Promise<void> => {
            const request = ++lastRequest.current;
            setIsSearching(true);
            try {
                const options = await searchSpeciesOptions(speciesSearch);
                if (isActive) {
                    setSpeciesOptions(options);
                    setSpeciesSearchError(null);
                }
            } catch (error) {
                if (isActive) {
                    setSpeciesOptions([]);
                    setSpeciesSearchError(
                        error instanceof Error
                            ? error.message
                            : 'Impossible de rechercher les espèces.'
                    );
                const page = await searchSpeciesOptions(search, offset);
                if (request !== lastRequest.current) return;
                setSpeciesOptions((current) =>
                    offset === 0
                        ? page.options
                        : [
                              ...current,
                              ...page.options.filter(
                                  (option) =>
                                      !current.some(({ id }) => id === option.id)
                              ),
                          ]
                );
                setSpeciesTotal(page.total);
                setLoadedSearch(search);
                setKnownSpecies((current) => {
                    const next = new Map(current);
                    for (const option of page.options) next.set(option.id, option);
                    return next;
                });
            } catch {
                if (request === lastRequest.current && offset === 0) {
                    setSpeciesOptions([]);
                    setSpeciesTotal(0);
                }
            } finally {
                if (request === lastRequest.current) setIsSearching(false);
            }
        },
        []
    );

    useEffect(() => {
        const timeout = setTimeout(
            () => void loadSpecies(speciesSearch, 0),
            SEARCH_DELAY_MS
        );
        return () => clearTimeout(timeout);
    }, [speciesSearch, loadSpecies]);

    // L'espèce choisie doit rester dans la liste pour que FormAutocomplete l'affiche.
    const speciesId = useWatch({ control, name: 'speciesId' });
    const selectedSpecies = knownSpecies.get(speciesId);
    const displayedSpeciesOptions = useMemo(
        () =>
            selectedSpecies &&
            !speciesOptions.some((option) => option.id === selectedSpecies.id)
                ? [selectedSpecies, ...speciesOptions]
                : speciesOptions,
        [selectedSpecies, speciesOptions]
    );

    return (
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2} sx={{ pt: 1 }}>
                <FormAutocomplete
                    name="aquariumId"
                    control={control}
                    options={aquariumOptions}
                    getOptionValue={getAquariumId}
                    getOptionLabel={getAquariumName}
                    getOptionDescription={getAquariumOwner}
                    emptyValue=""
                    label="Aquarium"
                    dialogTitle="Choisir un aquarium"
                    placeholder={
                        hasOwners
                            ? 'Rechercher par nom ou propriétaire…'
                            : 'Rechercher par nom…'
                    }
                    noOptionsText="Aucun aquarium ne correspond à votre recherche"
                    emptyText="Aucun aquarium sélectionné"
                    formatSelectionCount={formatAquariumCount}
                    disabled={isLoading}
                />
                <FormAutocomplete
                    name="speciesId"
                    control={control}
                    options={displayedSpeciesOptions}
                    getOptionValue={getSpeciesId}
                    getOptionLabel={getSpeciesName}
                    getOptionDescription={getSpeciesScientificName}
                    onSearchChange={setSpeciesSearch}
                    loading={isSearching}
                    totalCount={speciesTotal}
                    formatResultCount={formatSpeciesResultCount}
                    hasMore={speciesOptions.length < speciesTotal}
                    onLoadMore={() =>
                        void loadSpecies(loadedSearch, speciesOptions.length)
                    }
                    emptyValue=""
                    label="Espèce"
                    dialogTitle="Choisir une espèce"
                    placeholder="Rechercher par nom ou nom scientifique…"
                    noOptionsText="Aucune espèce ne correspond à votre recherche"
                    emptyText="Aucune espèce sélectionnée"
                    formatSelectionCount={formatSpeciesCount}
                    disabled={isLoading}
                />
                {selectedSpecies?.minVolume === null && (
                    <Alert severity="warning">
                        Le volume minimal de cette espèce n&apos;est pas
                        renseigné. Ouvrez sa fiche dans la gestion des espèces
                        et remplissez le champ « Volume minimal » avant de
                        l&apos;ajouter à un aquarium.
                    </Alert>
                )}
                {speciesSearchError && (
                    <Alert severity="error">{speciesSearchError}</Alert>
                )}
                <TextField
                    label="Nom"
                    {...register('name')}
                    slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.name } }}
                    error={Boolean(errors.name)}
                    helperText={errors.name?.message}
                    fullWidth
                    disabled={isLoading}
                />
                <TextField
                    label="Date d'introduction"
                    type="date"
                    {...register('introducedAt')}
                    error={Boolean(errors.introducedAt)}
                    helperText={errors.introducedAt?.message}
                    fullWidth
                    disabled={isLoading}
                    slotProps={{
                        inputLabel: { shrink: true },
                        htmlInput: {
                            min: POPULATION_MIN_DATE,
                            max: todayAsInputValue(),
                        },
                    }}
                />
                <Grid container spacing={2}>
                    {(
                        [
                            ['size', 'Taille (cm)', POPULATION_LIMITS.size],
                            ['weight', 'Poids (g)', POPULATION_LIMITS.weight],
                        ] as const
                    ).map(([name, label, limit]) => (
                        <Grid key={name} size={{ xs: 12, sm: 6 }}>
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
                                        limit={limit}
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
                <TextField
                    label="URL de l'image"
                    type="url"
                    {...register('imageURL')}
                    slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.url } }}
                    error={Boolean(errors.imageURL)}
                    helperText={errors.imageURL?.message}
                    fullWidth
                    disabled={isLoading}
                />
                <TextField
                    label="Notes"
                    {...register('notes')}
                    slotProps={{ htmlInput: { maxLength: TEXT_LIMITS.notes } }}
                    error={Boolean(errors.notes)}
                    helperText={errors.notes?.message}
                    fullWidth
                    multiline
                    minRows={3}
                    disabled={isLoading}
                />

                {actionsSlot ?? (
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
                )}
            </Stack>
        </Box>
    );
}
