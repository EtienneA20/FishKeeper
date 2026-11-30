'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import {
	Box,
	Paper,
	Stack,
	Typography,
	useMediaQuery,
	useTheme,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';


import { createUser, deleteUser, getUsers, updateUser } from '@/actions/user.controller';
import ControlPointTwoToneIcon from '@mui/icons-material/ControlPointTwoTone';
import DialogButton from '@/components/DialogButton';
import PageHeaderCard from '@/components/PageHeaderCard';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import ViewModeToggle from '@/components/ViewModeToggle';
import UserCard from './UserCard';
import UserFormDialog from '@/form/dialog/UserFormDialog';
import { UserFormValues } from '@/form/schema/user.schema';
import { useUserTable } from '@/hooks/table/useUserTable';
import { useCrudDisclosure } from '@/hooks/useCrudDiclosure';
import { IUser } from '@/interface/entity/user.entity';
import { canManageUser } from '@/constants/enum/role.enum';

export default function UserListPage(): React.JSX.Element {
	const [users, setUsers] = useState<IUser[]>([]);
	const [isSaving, setIsSaving] = useState(false);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const disclosure = useCrudDisclosure<IUser>();
	const theme = useTheme();
	const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
	const searchParams = useSearchParams();
	const isModeTable = (searchParams.get('viewmode') ?? 'list') === 'list';
	const isTableView = isMobile || isModeTable;
	const { data: session } = useSession();
	const currentUser = session?.user;

	const canEdit = useCallback(
		(user: IUser): boolean => canManageUser(currentUser?.role, user.role),
		[currentUser?.role],
	);
	const canDelete = useCallback(
		(user: IUser): boolean => user.id !== currentUser?.id && canEdit(user),
		[currentUser?.id, canEdit],
	);

	useEffect(() => {
		let isMounted = true;

		const loadUsers = async (): Promise<void> => {
			try {
				const loadedUsers = await getUsers();
				if (isMounted) {
					setUsers(loadedUsers);
				}
			} catch (loadError) {
				if (isMounted) {
					setError(loadError instanceof Error ? loadError.message : 'Une erreur est survenue.');
				}
			} finally {
				if (isMounted) {
					setIsLoading(false);
				}
			}
		};

		void loadUsers();

		return () => {
			isMounted = false;
		};
	}, []);

	const handleSave = async (
		values: UserFormValues,
		data: IUser | null,
	): Promise<void> => {
		setIsSaving(true);

		try {
			if (data) {
				await updateUser(data.id, values);
			} else {
				await createUser(values);
			}
			setUsers(await getUsers());
		} finally {
			setIsSaving(false);
		}
	};

	const handleDelete = async (id: string): Promise<void> => {
		setIsSaving(true);

		try {
			await deleteUser(id);
			setUsers(await getUsers());
		} catch (saveError) {
			setError(saveError instanceof Error ? saveError.message : 'Une erreur est survenue.');
		} finally {
			setIsSaving(false);
		}
	};

	const columns = useUserTable({
		handleOpenEdit: disclosure.openUpdate,
		handleDelete,
		canEdit,
		canDelete,
	});

	return (
		<Box sx={{ m: -3, p: 6, boxSizing: 'border-box', height: 'calc(100% + 48px)', overflowY: 'auto', scrollbarGutter: 'stable', backgroundColor: 'page.background' }}>
			<PageHeaderCard
				title="Utilisateurs"
				description="Gérez les utilisateurs de Fishkeeper."
				statusSlot={
					<>
						{error && <Typography color="error">{error}</Typography>}
					</>
				}
				actionsSlot={
					<>
						<DialogButton
							startIcon={<ControlPointTwoToneIcon />}
							label="Ajouter un utilisateur"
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
					<Paper sx={{ height: 520, width: '100%', minWidth: 0, overflow: 'hidden' }}>
						<DataGrid
							rows={users}
							columns={columns}
							columnVisibilityModel={{
								id: !isMobile,
								departement: !isMobile,
								imageURL: !isMobile,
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
							gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
							gap: 2,
						}}
					>
						{isLoading ? (
							<Typography>Chargement des utilisateurs...</Typography>
						) : users.length === 0 ? (
							<Typography color="text.secondary">Aucun utilisateur trouvé.</Typography>
						) : (
							users.map((user) => (
								<UserCard
									key={user.id}
									user={user}
									onEdit={disclosure.openUpdate}
									onDelete={handleDelete}
									canEdit={canEdit(user)}
									canDelete={canDelete(user)}
								/>
							))
						)}
					</Box>
				)}
			</Stack>

			<UserFormDialog
				open={disclosure.isOpen}
				data={disclosure.data}
				isLoading={isSaving}
				onClose={disclosure.onClose}
				onSave={handleSave}
			/>
		</Box>
	);
}
