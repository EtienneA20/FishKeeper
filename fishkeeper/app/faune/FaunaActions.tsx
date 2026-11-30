'use client';

import React, { useId, useState } from 'react';
import { IconButton, ListItemIcon, ListItemText, Menu, MenuItem } from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { Pencil, Trash2 } from 'lucide-react';
import ConfirmDialog from '@/components/utils/ConfirmDialog';

interface FaunaActionsProps {
    title: string;
    onEdit: () => void;
    onDelete: () => Promise<void>;
}

/** Menu « Modifier / Supprimer » partagé par la carte et la ligne de liste. */
export default function FaunaActions({
    title,
    onEdit,
    onDelete,
}: FaunaActionsProps): React.JSX.Element {
    const menuId = useId();
    const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
    const isMenuOpen = Boolean(menuAnchor);

    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const handleCloseMenu = (): void => {
        setMenuAnchor(null);
    };

    const handleEdit = (): void => {
        handleCloseMenu();
        onEdit();
    };

    const handleAskDelete = (): void => {
        handleCloseMenu();
        setDeleteError(null);
        setIsConfirmOpen(true);
    };

    const handleConfirmDelete = async (): Promise<void> => {
        setIsDeleting(true);
        setDeleteError(null);
        try {
            await onDelete();
            setIsConfirmOpen(false);
        } catch (error) {
            setDeleteError(error instanceof Error ? error.message : 'Erreur lors de la suppression.');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <>
            <IconButton
                size="small"
                aria-label={`Plus d'actions pour ${title}`}
                aria-controls={isMenuOpen ? menuId : undefined}
                aria-haspopup="true"
                aria-expanded={isMenuOpen ? 'true' : undefined}
                onClick={(event) => setMenuAnchor(event.currentTarget)}
                sx={{ color: 'card.colorText' }}
            >
                <MoreVertIcon fontSize="small" />
            </IconButton>

            <Menu
                id={menuId}
                anchorEl={menuAnchor}
                open={isMenuOpen}
                onClose={handleCloseMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
                slotProps={{
                    paper: {
                        sx: {
                            minWidth: 160,
                            borderRadius: 3,
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: '0px 10px 30px rgba(0, 0, 0, 0.08)',
                        },
                    },
                }}
            >
                <MenuItem onClick={handleEdit}>
                    <ListItemIcon>
                        <Pencil size={16} />
                    </ListItemIcon>
                    <ListItemText>Modifier</ListItemText>
                </MenuItem>
                <MenuItem onClick={handleAskDelete} sx={{ color: '#DC2626' }}>
                    <ListItemIcon sx={{ color: 'inherit' }}>
                        <Trash2 size={16} />
                    </ListItemIcon>
                    <ListItemText>Supprimer</ListItemText>
                </MenuItem>
            </Menu>

            <ConfirmDialog
                open={isConfirmOpen}
                title="Supprimer l'individu ?"
                isLoading={isDeleting}
                error={deleteError}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={handleConfirmDelete}
                message={
                    <>
                        Êtes-vous sûr de vouloir supprimer <strong>{title}</strong> ?
                        Cette action est irréversible.
                    </>
                }
            />
        </>
    );
}
