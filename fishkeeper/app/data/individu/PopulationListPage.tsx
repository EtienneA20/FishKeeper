'use client';

import { useEffect, useState } from 'react';
import {
    Box,
    Paper,
    Stack,
    Typography,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

import {
    createPopulation,
    deletePopulation,
    getPopulationAquariumOptions,
    getPopulations,
    updatePopulation,
} from '@/actions/population.controller';
import ConfirmDialog from '@/components/utils/ConfirmDialog';
import ControlPointTwoToneIcon from '@mui/icons-material/ControlPointTwoTone';
import DialogButton from '@/components/DialogButton';
import PageHeaderCard from '@/components/PageHeaderCard';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ViewModeToggle from '@/components/ViewModeToggle';
import PopulationFormDialog from '@/form/dialog/PopulationFormDialog';
import type { PopulationFormValues } from '@/form/schema/population.schema';
import { usePopulationTable } from '@/hooks/table/usePopulationTable';
import { useCrudDisclosure } from '@/hooks/useCrudDiclosure';
import type {
    IAquariumPopulationDetails,
    IPopulationAquariumOption,
} from '@/interface/entity/aquarium-population.entity';
import { unwrapActionResult } from '@/lib/action-result';
import PopulationCard from './PopulationCard';

export default function PopulationListPage(): React.JSX.Element {
    const [populations, setPopulations] = useState<
        IAquariumPopulationDetails[]
    >([]);
    const [aquariumOptions, setAquariumOptions] = useState<
        IPopulationAquariumOption[]
    >([]);
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [toDelete, setToDelete] = useState<IAquariumPopulationDetails | null>(
        null
    );
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const disclosure = useCrudDisclosure<IAquariumPopulationDetails>();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const searchParams = useSearchParams();
    const isModeTable = (searchParams.get('viewmode') ?? 'list') === 'list';
    const isTableView = isMobile || isModeTable;

    useEffect(() => {
        let isMounted = true;

        const loadPopulations = async (): Promise<void> => {
            try {
                const [loadedPopulations, loadedAquariums] = await Promise.all([
                    getPopulations(),
                    getPopulationAquariumOptions(),
                ]);
                if (isMounted) {
                    setPopulations(loadedPopulations);
                    setAquariumOptions(loadedAquariums);
                }
            } catch (loadError) {
                if (isMounted) {
                    setError(
                        loadError instanceof Error
                            ? loadError.message
                            : 'Une erreur est survenue.'
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadPopulations();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSave = async (
        values: PopulationFormValues,
        data: IAquariumPopulationDetails | null
    ): Promise<void> => {
        setIsSaving(true);

        try {
            // Un échec est relevé en exception : le dialogue l'affiche et reste ouvert.
            unwrapActionResult(
                data
                    ? await updatePopulation(data.id, values)
                    : await createPopulation(values)
            );
            setPopulations(await getPopulations());
        } finally {
            setIsSaving(false);
        }
    };

    const handleAskDelete = (population: IAquariumPopulationDetails): void => {
        setDeleteError(null);
        setToDelete(population);
    };

    const handleCloseDelete = (): void => {
        setToDelete(null);
        setDeleteError(null);
    };

    const handleConfirmDelete = async (): Promise<void> => {
        if (!toDelete) return;
        setIsSaving(true);

        try {
            unwrapActionResult(await deletePopulation(toDelete.id));
            setPopulations(await getPopulations());
            handleCloseDelete();
        } catch (saveError) {
            setDeleteError(
                saveError instanceof Error
                    ? saveError.message
                    : 'Une erreur est survenue.'
            );
        } finally {
            setIsSaving(false);
        }
    };

    const columns = usePopulationTable({
        handleOpenEdit: disclosure.openUpdate,
        handleDelete: handleAskDelete,
    });

    return (
        <Box sx={{ m: -3, p: 6, boxSizing: 'border-box', height: 'calc(100% + 48px)', overflowY: 'auto', scrollbarGutter: 'stable', backgroundColor: 'page.background' }}>
            <PageHeaderCard
                title="Individus"
                description="Gérez les individus présents dans les aquariums."
                statusSlot={
                    <>
                        {error && <Typography color="error">{error}</Typography>}
                    </>
                }
                actionsSlot={
                    <>
                        <DialogButton
                            startIcon={<ControlPointTwoToneIcon />}
                            label="Ajouter un individu"
                            backgroundColor="darkBlueButton.background"
                            textColor="darkBlueButton.colorText"
                            onClick={disclosure.openCreate}
                        />
                    </>
                }
            />
            <Stack spacing={3}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <DialogButton
                        LinkComponent={Link}
                        href="/data"
                        startIcon={<ArrowBackRoundedIcon />}
                        label="Retour"
                        backgroundColor="grey.700"
                        textColor="common.white"
                    />
                    {!isMobile && <ViewModeToggle defaultView="list" />}
                </Box>

                {isTableView ? (
                    <Paper
                        sx={{
                            height: 520,
                            width: '100%',
                            minWidth: 0,
                            overflow: 'hidden',
                        }}
                    >
                        <DataGrid
                            rows={populations}
                            columns={columns}
                            columnVisibilityModel={{
                                owner: !isMobile,
                                introducedAt: !isMobile,
                                size: !isMobile,
                                weight: !isMobile,
                            }}
                            loading={isLoading}
                            disableRowSelectionOnClick
                            pageSizeOptions={[5, 10, 25]}
                            initialState={{
                                pagination: {
                                    paginationModel: { pageSize: 10, page: 0 },
                                },
                            }}
                        />
                    </Paper>
                ) : (
                    <Box
                        sx={{
                            display: 'grid',
                            gridTemplateColumns:
                                'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: 2,
                        }}
                    >
                        {isLoading ? (
                            <Typography>Chargement des individus...</Typography>
                        ) : populations.length === 0 ? (
                            <Typography color="text.secondary">
                                Aucun individu trouvé.
                            </Typography>
                        ) : (
                            populations.map((population) => (
                                <PopulationCard
                                    key={population.id}
                                    population={population}
                                    onEdit={disclosure.openUpdate}
                                    onDelete={handleAskDelete}
                                />
                            ))
                        )}
                    </Box>
                )}
            </Stack>

            <PopulationFormDialog
                open={disclosure.isOpen}
                data={disclosure.data}
                aquariumOptions={aquariumOptions}
                isLoading={isSaving}
                onClose={disclosure.onClose}
                onSave={handleSave}
            />

            <ConfirmDialog
                open={toDelete !== null}
                title="Supprimer l'individu ?"
                isLoading={isSaving}
                error={deleteError}
                onClose={handleCloseDelete}
                onConfirm={handleConfirmDelete}
                message={
                    toDelete && (
                        <>
                            L&apos;individu{' '}
                            <strong>
                                {toDelete.name || toDelete.species.name}
                            </strong>{' '}
                            va être retiré de l&apos;aquarium{' '}
                            <strong>{toDelete.aquarium.name}</strong>. Cette
                            action est irréversible.
                        </>
                    )
                }
            />
        </Box>
    );
}
