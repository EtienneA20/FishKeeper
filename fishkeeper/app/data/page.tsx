import {
  Boxes,
  Fish,
  FishSymbol,
  FlaskConical,
  Package,
  Users,
  Waves,
} from 'lucide-react';
import { Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';
import prisma from '../../lib/db';
import { requireDataAdminPage } from '@/lib/auth-guard';
import DataModuleLink from '../../components/utils/DataModuleLink';
import ExportJsonButton from '../../components/utils/ExportJsonButton';
import PageHeaderCard from '@/components/PageHeaderCard';

const MODULES = [
  {
    title: 'Utilisateurs',
    description: 'Gérez les comptes et les informations des utilisateurs de Fishkeeper.',
    href: '/data/user',
    icon: Users,
    color: '#2563eb',
    countKey: 'users',
  },
  {
    title: 'Aquariums',
    description: 'Consultez et administrez les aquariums enregistrés dans l’application.',
    href: '/data/aquarium',
    icon: Waves,
    color: '#0891b2',
    countKey: 'aquariums',
  },
  {
    title: 'Espèces',
    description: 'Référencez les espèces pouvant peupler vos aquariums.',
    href: '/data/espece',
    icon: Fish,
    color: '#059669',
    countKey: 'species',
  },
  {
    title: 'Catégories',
    description: 'Organisez les espèces grâce à leurs catégories de référence.',
    href: '/data/categorie',
    icon: Boxes,
    color: '#7c3aed',
    countKey: 'speciesCategories',
  },
  {
    title: 'Individus',
    description: 'Suivez les individus présents dans les aquariums.',
    href: '/data/individu',
    icon: FishSymbol,
    color: '#0d9488',
    countKey: 'populations',
  },
  {
    title: 'Équipements',
    description: 'Gérez le matériel utilisé pour vos aquariums.',
    href: '/data/equipement',
    icon: FlaskConical,
    color: '#ea580c',
    countKey: 'equipment',
  },
  {
    title: 'Consommables',
    description: 'Suivez les consommables et les stocks nécessaires à l’entretien.',
    href: '/data/consomable',
    icon: Package,
    color: '#db2777',
    countKey: 'consumables',
  },
] as const;

export default async function DataHomePage(): Promise<React.JSX.Element> {
  await requireDataAdminPage();
  const [
    users,
    aquariums,
    species,
    speciesCategories,
    equipment,
    consumables,
    populations,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.aquarium.count(),
    prisma.species.count(),
    prisma.speciesCategory.count(),
    prisma.equipment.count(),
    prisma.consumable.count(),
    prisma.aquariumPopulation.count(),
  ]);

  const moduleCounts = {
    users,
    aquariums,
    species,
    speciesCategories,
    equipment,
    consumables,
    populations,
  };
  return (
    <Box sx={{ m: -3, p: 6, boxSizing: 'border-box', height: 'calc(100% + 48px)', overflowY: 'auto', scrollbarGutter: 'stable', backgroundColor: 'page.background' }}>
      <PageHeaderCard
        title="Gestion des données"
        description="Accédez rapidement aux différents référentiels de Fishkeeper."
        actionsSlot={
          <ExportJsonButton />
        }
      />

      <Grid container spacing={3}>
        {MODULES.map((module) => {
          const Icon = module.icon;

          return (
            <Grid key={module.href} size={{ xs: 12, sm: 6, lg: 4 }}>
              <Card
                sx={{
                  height: '100%',
                  border: '1px solid',
                  borderColor: 'card.borderColor',
                  borderRadius: 4,
                  backgroundColor: 'card.background',
                  boxShadow: 'none',
                  transition: 'transform 160ms ease, box-shadow 160ms ease',
                  '&:hover': {
                    transform: 'translateY(-5px)',
                    boxShadow: `0 14px 30px ${module.color}22`,
                    borderColor: `${module.color}66`,
                  },
                }}
              >
                <DataModuleLink href={module.href}>
                  <CardContent sx={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 2.5, p: 3 }}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        display: 'grid',
                        placeItems: 'center',
                        borderRadius: 2,
                        color: module.color,
                        backgroundColor: `${module.color}18`,
                      }}
                    >
                      <Icon size={25} strokeWidth={2} />
                    </Box>
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" component="h2" sx={{ fontWeight: 700 }}>
                        {module.title}
                      </Typography>
                      <Typography color="text.secondary" sx={{ mt: 1, minHeight: 48 }}>
                        {module.description}
                      </Typography>
                    </Box>
                    <Chip
                      label={`${moduleCounts[module.countKey]} élément${moduleCounts[module.countKey] > 1 ? 's' : ''}`}
                      sx={{ alignSelf: 'flex-start', fontWeight: 600 }}
                      variant="outlined"
                    />
                  </CardContent>
                </DataModuleLink>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}