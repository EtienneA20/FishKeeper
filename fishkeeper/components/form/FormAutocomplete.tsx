'use client';

import { useMemo, useRef, useState, type ReactNode } from 'react';
import {
    Box,
    Button,
    Checkbox,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    FormControl,
    FormHelperText,
    IconButton,
    InputAdornment,
    List,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Paper,
    Stack,
    TextField,
    Tooltip,
    Typography,
    createFilterOptions,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import {
    DataGrid,
    type GridColDef,
    type GridValidRowModel,
} from '@mui/x-data-grid';
import { ListPlus, Search, Trash2, X } from 'lucide-react';
import {
    Controller,
    type Control,
    type FieldPath,
    type FieldValues,
} from 'react-hook-form';

const PAGE_SIZE = 5;

interface OptionPickerConfig<
    TOption extends GridValidRowModel,
    TValue extends string | number,
> {
    options: readonly TOption[];
    getOptionValue: (option: TOption) => TValue;
    getOptionLabel: (option: TOption) => string;
    /** Texte secondaire affiché sous le libellé (modal) et dans une colonne du tableau. */
    getOptionDescription?: (option: TOption) => string | null | undefined;
    /** Textes sur lesquels porte la recherche. Par défaut : libellé + description. */
    getOptionSearchText?: (option: TOption) => string | readonly string[];
    /** `any` : le texte saisi peut apparaître n'importe où ; `start` : en début de texte. */
    matchFrom?: 'any' | 'start';
    multiple?: boolean;
    disabled?: boolean;
    label: string;
    helperText?: ReactNode;
    /** Titre de la modal (par défaut : `label`). */
    dialogTitle?: string;
    /** Placeholder du champ de recherche de la modal. */
    placeholder?: string;
    /** Message quand la recherche ne renvoie rien. */
    noOptionsText?: string;
    /** Message quand rien n'est sélectionné. */
    emptyText?: string;
    /** Texte du compteur de sélection. */
    formatSelectionCount?: (count: number) => string;
    /** Colonnes supplémentaires du tableau des éléments choisis (avant la colonne d'action). */
    extraColumns?: GridColDef<TOption>[];
    /** Valeur envoyée au formulaire quand la sélection est vidée (mode simple). */
    emptyValue?: TValue | null;
    /**
     * Recherche faite par le parent (ex. côté serveur) : `options` contient alors
     * déjà les résultats, ainsi que les éléments sélectionnés pour afficher leur nom.
     */
    onSearchChange?: (search: string) => void;
    /** Recherche du parent en cours. */
    loading?: boolean;
    /** Nombre total de résultats de la recherche du parent, affiché sous le champ. */
    totalCount?: number;
    formatResultCount?: (count: number) => string;
    /** Résultats chargés par pages : `onLoadMore` est appelé en bas de la liste. */
    hasMore?: boolean;
    onLoadMore?: () => void;
}

interface FormAutocompleteProps<
    TFieldValues extends FieldValues,
    TName extends FieldPath<TFieldValues>,
    TOption extends GridValidRowModel,
    TValue extends string | number = string,
> extends OptionPickerConfig<TOption, TValue> {
    name: TName;
    control: Control<TFieldValues>;
}

const defaultFormatResultCount = (count: number): string =>
    `${count.toLocaleString('fr-FR')} résultat${count > 1 ? 's' : ''}`;

/** Distance (px) au bas de la liste à partir de laquelle la page suivante est chargée. */
const LOAD_MORE_THRESHOLD = 200;

const defaultFormatSelectionCount = (count: number): string =>
    count === 0
        ? 'Aucune sélection'
        : `${count} sélectionné${count > 1 ? 's' : ''}`;

/**
 * Champ de sélection relié à react-hook-form.
 * Les éléments se choisissent dans une modal avec recherche, et les éléments choisis
 * s'affichent dans un tableau (mode `multiple`) ou une ligne (mode simple).
 */
export function FormAutocomplete<
    TFieldValues extends FieldValues,
    TName extends FieldPath<TFieldValues>,
    TOption extends GridValidRowModel,
    TValue extends string | number = string,
>({
    name,
    control,
    ...config
}: FormAutocompleteProps<TFieldValues, TName, TOption, TValue>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState: { error } }) => (
                <OptionPicker<TOption, TValue>
                    {...config}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={error?.message}
                />
            )}
        />
    );
}

interface OptionPickerProps<
    TOption extends GridValidRowModel,
    TValue extends string | number,
> extends OptionPickerConfig<TOption, TValue> {
    value: unknown;
    onChange: (value: TValue[] | TValue | null) => void;
    onBlur: () => void;
    error?: string;
}

function OptionPicker<
    TOption extends GridValidRowModel,
    TValue extends string | number,
>({
    options,
    getOptionValue,
    getOptionLabel,
    getOptionDescription,
    getOptionSearchText,
    matchFrom = 'any',
    multiple = false,
    disabled = false,
    label,
    helperText,
    dialogTitle,
    placeholder = 'Rechercher…',
    noOptionsText = 'Aucun résultat',
    emptyText = 'Aucun élément sélectionné',
    formatSelectionCount = defaultFormatSelectionCount,
    extraColumns = [],
    emptyValue = null,
    onSearchChange,
    loading = false,
    totalCount,
    formatResultCount = defaultFormatResultCount,
    hasMore = false,
    onLoadMore,
    value,
    onChange,
    onBlur,
    error,
}: OptionPickerProps<TOption, TValue>): React.JSX.Element {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [draft, setDraft] = useState<TValue[]>([]);
    const listRef = useRef<HTMLDivElement>(null);

    const optionsByValue = useMemo(() => {
        const map = new Map<TValue, TOption>();
        for (const option of options) {
            map.set(getOptionValue(option), option);
        }
        return map;
    }, [options, getOptionValue]);

    const selectedValues: TValue[] = multiple
        ? Array.isArray(value)
            ? (value as TValue[])
            : []
        : value !== null &&
            value !== undefined &&
            value !== '' &&
            value !== emptyValue
          ? [value as TValue]
          : [];

    const selectedOptions = selectedValues
        .map((val) => optionsByValue.get(val))
        .filter((option): option is TOption => option !== undefined);

    // Recherche insensible à la casse et aux accents ("especes" trouve "Espèces").
    const filterOptions = useMemo(
        () =>
            createFilterOptions<TOption>({
                matchFrom,
                ignoreAccents: true,
                ignoreCase: true,
                trim: true,
                stringify: (option) => {
                    if (getOptionSearchText) {
                        const text = getOptionSearchText(option);
                        return typeof text === 'string' ? text : text.join(' ');
                    }
                    return [
                        getOptionLabel(option),
                        getOptionDescription?.(option),
                    ]
                        .filter(Boolean)
                        .join(' ');
                },
            }),
        [matchFrom, getOptionSearchText, getOptionLabel, getOptionDescription]
    );

    const filteredOptions = useMemo(
        () =>
            onSearchChange
                ? options
                : filterOptions([...options], {
                      inputValue: search,
                      getOptionLabel,
                  }),
        [onSearchChange, filterOptions, options, search, getOptionLabel]
    );

    const handleSearchChange = (nextSearch: string): void => {
        setSearch(nextSearch);
        onSearchChange?.(nextSearch);
        listRef.current?.scrollTo({ top: 0 });
    };

    const loadMore = (): void => {
        if (hasMore && !loading) onLoadMore?.();
    };

    const handleListScroll = (event: React.UIEvent<HTMLDivElement>): void => {
        const list = event.currentTarget;
        if (
            list.scrollTop + list.clientHeight >=
            list.scrollHeight - LOAD_MORE_THRESHOLD
        ) {
            loadMore();
        }
    };

    const handleOpen = (): void => {
        setDraft(selectedValues);
        handleSearchChange('');
        setIsOpen(true);
    };

    const handleClose = (): void => {
        setIsOpen(false);
        onBlur();
    };

    const handleToggle = (optionValue: TValue): void => {
        if (!multiple) {
            onChange(optionValue);
            handleClose();
            return;
        }
        setDraft((current) =>
            current.includes(optionValue)
                ? current.filter((val) => val !== optionValue)
                : [...current, optionValue]
        );
    };

    const handleConfirm = (): void => {
        // On conserve l'ordre des options pour un affichage stable.
        onChange(
            options
                .map((option) => getOptionValue(option))
                .filter((val) => draft.includes(val))
        );
        handleClose();
    };

    const handleRemove = (optionValue: TValue): void => {
        onChange(
            multiple
                ? selectedValues.filter((val) => val !== optionValue)
                : emptyValue
        );
        onBlur();
    };

    const columns: GridColDef<TOption>[] = [
        {
            field: '__label',
            headerName: 'Nom',
            flex: 1,
            minWidth: 140,
            valueGetter: (_value, row) => getOptionLabel(row),
            renderCell: ({ row }) => (
                <Typography
                    variant="body2"
                    noWrap
                    sx={{ fontWeight: 500, lineHeight: 'inherit' }}
                >
                    {getOptionLabel(row)}
                </Typography>
            ),
        },
        ...(getOptionDescription && !isMobile
            ? [
                  {
                      field: '__description',
                      headerName: 'Description',
                      flex: 1.6,
                      minWidth: 160,
                      sortable: false,
                      valueGetter: (_value: unknown, row: TOption) =>
                          getOptionDescription(row) || '',
                      renderCell: ({ row }: { row: TOption }) => {
                          const description = getOptionDescription(row);
                          return (
                              <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  noWrap
                                  title={description ?? undefined}
                                  sx={{ lineHeight: 'inherit' }}
                              >
                                  {description || '—'}
                              </Typography>
                          );
                      },
                  } satisfies GridColDef<TOption>,
              ]
            : []),
        ...extraColumns,
        {
            field: '__actions',
            headerName: '',
            width: 56,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            align: 'center',
            renderCell: ({ row }) => {
                const optionLabel = getOptionLabel(row);
                return (
                    <Tooltip title="Retirer">
                        <span>
                            <IconButton
                                size="small"
                                aria-label={`Retirer ${optionLabel}`}
                                onClick={() =>
                                    handleRemove(getOptionValue(row))
                                }
                                disabled={disabled}
                                sx={{
                                    color: 'text.secondary',
                                    '&:hover': { color: 'error.main' },
                                }}
                            >
                                <Trash2 size={16} />
                            </IconButton>
                        </span>
                    </Tooltip>
                );
            },
        },
    ];

    const hasError = Boolean(error);
    const count = selectedOptions.length;
    const openLabel = count > 0 ? 'Modifier' : 'Choisir';

    return (
        <FormControl fullWidth error={hasError} disabled={disabled}>
            <Paper
                variant="outlined"
                sx={{
                    borderRadius: 2,
                    overflow: 'hidden',
                    borderColor: hasError ? 'error.main' : 'divider',
                    opacity: disabled ? 0.6 : 1,
                }}
            >
                <Stack
                    direction="row"
                    spacing={2}
                    sx={{
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        px: 2,
                        py: 1.25,
                        bgcolor: 'action.hover',
                    }}
                >
                    <Box sx={{ minWidth: 0 }}>
                        <Typography
                            variant="subtitle2"
                            color={hasError ? 'error' : 'text.primary'}
                            noWrap
                        >
                            {label}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {formatSelectionCount(count)}
                        </Typography>
                    </Box>
                    <Button
                        size="small"
                        variant="outlined"
                        startIcon={<ListPlus size={16} />}
                        onClick={handleOpen}
                        disabled={disabled}
                        aria-label={`${openLabel} : ${label}`}
                        sx={{ flexShrink: 0 }}
                    >
                        {openLabel}
                    </Button>
                </Stack>

                <Divider />

                {count === 0 ? (
                    <Box
                        sx={{
                            py: 3,
                            px: 2,
                            textAlign: 'center',
                            color: 'text.secondary',
                        }}
                    >
                        <Typography variant="body2">{emptyText}</Typography>
                    </Box>
                ) : multiple ? (
                    <DataGrid
                        rows={selectedOptions}
                        columns={columns}
                        getRowId={(row) => getOptionValue(row)}
                        autoHeight
                        density="compact"
                        disableColumnMenu
                        disableRowSelectionOnClick
                        hideFooter={count <= PAGE_SIZE}
                        pageSizeOptions={[PAGE_SIZE]}
                        initialState={{
                            pagination: {
                                paginationModel: { pageSize: PAGE_SIZE },
                            },
                        }}
                        sx={{
                            border: 0,
                            borderRadius: 0,
                            '--DataGrid-containerBackground': 'transparent',
                            '& .MuiDataGrid-columnHeaderTitle': {
                                fontWeight: 600,
                                fontSize: '0.75rem',
                                textTransform: 'uppercase',
                                letterSpacing: '0.04em',
                                color: 'text.secondary',
                            },
                            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within, & .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within':
                                { outline: 'none' },
                        }}
                    />
                ) : (
                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: 'center', px: 2, py: 1.5 }}
                    >
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Typography
                                variant="body2"
                                noWrap
                                sx={{ fontWeight: 500 }}
                            >
                                {getOptionLabel(selectedOptions[0])}
                            </Typography>
                            {getOptionDescription?.(selectedOptions[0]) && (
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                    noWrap
                                >
                                    {getOptionDescription(selectedOptions[0])}
                                </Typography>
                            )}
                        </Box>
                        <IconButton
                            size="small"
                            aria-label="Effacer la sélection"
                            onClick={() =>
                                handleRemove(getOptionValue(selectedOptions[0]))
                            }
                            disabled={disabled}
                        >
                            <X size={16} />
                        </IconButton>
                    </Stack>
                )}
            </Paper>

            {(error || helperText) && (
                <FormHelperText sx={{ mx: 0.5 }}>
                    {error ?? helperText}
                </FormHelperText>
            )}

            <Dialog
                open={isOpen}
                onClose={handleClose}
                fullWidth
                maxWidth="sm"
                fullScreen={isMobile}
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: isMobile ? 0 : 3,
                            height: isMobile ? '100%' : 'min(640px, 80vh)',
                        },
                    },
                }}
            >
                <DialogTitle sx={{ pb: 1 }}>
                    <Stack
                        direction="row"
                        sx={{
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                        }}
                    >
                        <Box>
                            <Typography variant="h6" component="span">
                                {dialogTitle ?? label}
                            </Typography>
                            {multiple && (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    {formatSelectionCount(draft.length)}
                                </Typography>
                            )}
                        </Box>
                        <IconButton
                            aria-label="Fermer"
                            onClick={handleClose}
                            edge="end"
                        >
                            <X size={20} />
                        </IconButton>
                    </Stack>
                </DialogTitle>

                <Box sx={{ px: 3, pb: 2 }}>
                    <TextField
                        autoFocus
                        fullWidth
                        size="small"
                        placeholder={placeholder}
                        value={search}
                        onChange={(event) =>
                            handleSearchChange(event.target.value)
                        }
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Search size={18} />
                                    </InputAdornment>
                                ),
                                endAdornment: search ? (
                                    <InputAdornment position="end">
                                        <IconButton
                                            size="small"
                                            aria-label="Effacer la recherche"
                                            onClick={() =>
                                                handleSearchChange('')
                                            }
                                            edge="end"
                                        >
                                            <X size={16} />
                                        </IconButton>
                                    </InputAdornment>
                                ) : undefined,
                            },
                        }}
                    />
                    {totalCount !== undefined && (
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            role="status"
                            sx={{ display: 'block', mt: 1 }}
                        >
                            {formatResultCount(totalCount)}
                        </Typography>
                    )}
                </Box>

                <Divider />

                <DialogContent
                    ref={listRef}
                    onScroll={handleListScroll}
                    sx={{ p: 0 }}
                >
                    {filteredOptions.length === 0 ? (
                        <Box sx={{ py: 6, px: 3, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                {loading
                                    ? 'Recherche…'
                                    : options.length === 0 && !onSearchChange
                                      ? 'Aucun élément disponible'
                                      : noOptionsText}
                            </Typography>
                        </Box>
                    ) : (
                        <List disablePadding>
                            {filteredOptions.map((option) => {
                                const optionValue = getOptionValue(option);
                                const isSelected = multiple
                                    ? draft.includes(optionValue)
                                    : selectedValues.includes(optionValue);
                                const description =
                                    getOptionDescription?.(option);
                                return (
                                    <ListItemButton
                                        key={String(optionValue)}
                                        selected={isSelected}
                                        onClick={() =>
                                            handleToggle(optionValue)
                                        }
                                        sx={{
                                            px: 3,
                                            py: 1.25,
                                            borderBottom: 1,
                                            borderColor: 'divider',
                                            alignItems: 'flex-start',
                                        }}
                                    >
                                        {multiple && (
                                            <ListItemIcon
                                                sx={{ minWidth: 40, mt: -0.5 }}
                                            >
                                                <Checkbox
                                                    edge="start"
                                                    size="small"
                                                    checked={isSelected}
                                                    tabIndex={-1}
                                                    disableRipple
                                                />
                                            </ListItemIcon>
                                        )}
                                        <ListItemText
                                            primary={getOptionLabel(option)}
                                            secondary={description || undefined}
                                            sx={{ my: 0 }}
                                            slotProps={{
                                                primary: {
                                                    variant: 'body2',
                                                    sx: { fontWeight: 500 },
                                                },
                                                secondary: {
                                                    variant: 'caption',
                                                },
                                            }}
                                        />
                                    </ListItemButton>
                                );
                            })}
                            {hasMore && (
                                <Box sx={{ p: 2, textAlign: 'center' }}>
                                    <Button
                                        size="small"
                                        onClick={loadMore}
                                        disabled={loading}
                                    >
                                        {loading
                                            ? 'Chargement…'
                                            : 'Afficher plus'}
                                    </Button>
                                </Box>
                            )}
                        </List>
                    )}
                </DialogContent>

                <Divider />

                <DialogActions sx={{ px: 3, py: 1.5 }}>
                    {multiple && (
                        <Button
                            color="inherit"
                            onClick={() => setDraft([])}
                            disabled={draft.length === 0}
                            sx={{ mr: 'auto' }}
                        >
                            Tout retirer
                        </Button>
                    )}
                    <Button color="inherit" onClick={handleClose}>
                        Annuler
                    </Button>
                    {multiple && (
                        <Button variant="contained" onClick={handleConfirm}>
                            Valider
                        </Button>
                    )}
                </DialogActions>
            </Dialog>
        </FormControl>
    );
}
