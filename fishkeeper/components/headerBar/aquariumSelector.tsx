'use client';

import * as React from 'react';
import {
    Box,
    ButtonBase,
    Typography,
    Menu,
    MenuItem,
    Avatar,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SetMealTwoToneIcon from '@mui/icons-material/SetMealTwoTone';
import { useAquariumSelection } from '@/contexts/AquariumSelectionContext';

export default function AquariumSelector() {
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
    const hasHydrated = React.useSyncExternalStore(
        () => () => {},
        () => true,
        () => false
    );
    const {
        aquariums,
        selectedAquariumId,
        isLoading,
        isAuthenticated,
        error,
        selectAquarium,
    } = useAquariumSelection();

    const open = Boolean(anchorEl);
    const selectedAquarium =
        aquariums.find((aquarium) => aquarium.id === selectedAquariumId) ??
        null;
    const label = !hasHydrated
        ? 'Sélectionner un aquarium'
        : error
          ? 'Erreur de chargement'
          : isLoading
            ? 'Chargement…'
            : !isAuthenticated
              ? 'Non connecté'
              : (selectedAquarium?.name ?? 'Aucun aquarium');

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        if (!hasHydrated || isLoading || aquariums.length === 0) {
            return;
        }

        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleSelect = (id: string) => {
        selectAquarium(id);
        handleClose();
    };

    return (
        <>
            <ButtonBase
                onClick={handleClick}
                aria-label="Sélectionner un aquarium"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    py: 0.8,
                    px: 1.8,
                    bgcolor: '#ffffff',
                    borderRadius: '0.85rem',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                        bgcolor: '#f8fafc',
                        borderColor: '#cbd5e1',
                    },
                }}
            >
                <Avatar
                    src={selectedAquarium?.imageURL ?? undefined}
                    alt={selectedAquarium?.name ?? 'Aquarium'}
                    variant="rounded"
                    sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '0.4rem',
                        bgcolor: 'transparent',
                        objectFit: 'contain',
                    }}
                >
                    <SetMealTwoToneIcon />
                </Avatar>

                <Typography
                    sx={{
                        fontSize: '0.9rem',
                        fontWeight: 600,
                        color: '#031c38',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {label}
                </Typography>

                <KeyboardArrowDownIcon
                    sx={{
                        fontSize: '1.2rem',
                        color: '#64748b',
                        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                    }}
                />
            </ButtonBase>

            {/* Menu déroulant */}
            <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                slotProps={{
                    paper: {
                        sx: {
                            mt: 1,
                            borderRadius: '0.75rem',
                            minWidth: '15rem',
                            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
                            border: '1px solid #e2e8f0',
                            p: 0.5,
                        },
                    },
                }}
            >
                {aquariums.map((aquarium) => (
                    <MenuItem
                        key={aquarium.id}
                        onClick={() => handleSelect(aquarium.id)}
                        selected={aquarium.id === selectedAquariumId}
                        sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            borderRadius: '0.5rem',
                            my: 0.25,
                            py: 1,
                            '&.Mui-selected': {
                                bgcolor: '#dff1fb',
                                color: '#031c38',
                                fontWeight: 600,
                                '&:hover': {
                                    bgcolor: '#d2ebf9',
                                },
                            },
                        }}
                    >
                        <Avatar
                            src={aquarium.imageURL ?? undefined}
                            alt={aquarium.name}
                            variant="rounded"
                            sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '0.35rem',
                            }}
                        >
                            <SetMealTwoToneIcon fontSize="small" />
                        </Avatar>
                        <Box>
                            <Typography
                                sx={{
                                    fontSize: '0.875rem',
                                    fontWeight: 'inherit',
                                }}
                            >
                                {aquarium.name}
                            </Typography>
                        </Box>
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}
