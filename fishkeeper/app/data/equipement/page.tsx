import { Box } from '@mui/material';
import PageHeaderCard from '@/components/PageHeaderCard';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DialogButton from '@/components/DialogButton';
import { requireDataAdminPage } from '@/lib/auth-guard';

export default async function EquipementDataPage(): Promise<React.JSX.Element> {
    await requireDataAdminPage();

    return (
        <Box sx={{ m: -3, p: 6, boxSizing: 'border-box', height: 'calc(100% + 48px)', overflowY: 'auto', scrollbarGutter: 'stable', backgroundColor: 'page.background' }}>
            <PageHeaderCard
                title="Équipements"
                description="Gérez les équipements installés dans les aquariums."
            />
            <Box>
                <DialogButton
                    href="/data"
                    startIcon={<ArrowBackRoundedIcon />}
                    label="Retour"
                    backgroundColor="grey.700"
                    textColor="common.white"
                />
            </Box>
        </Box>
    );
}
