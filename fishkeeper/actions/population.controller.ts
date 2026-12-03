'use server';

import { revalidatePath } from 'next/cache';

import type { EAggressiveness } from '@/constants/enum/aggressiveness.enum';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { DATA_ADMIN_ROLES } from '@/constants/enum/role.enum';
import { POPULATION_MIN_DATE } from '@/constants/form-limits';
import { IAquariumPopulationDto } from '@/interface/dto/aquarium-population.dto';
import type {
    IAquariumPopulationDetails,
    IMyPopulation,
    IPopulationAquariumOption,
} from '@/interface/entity/aquarium-population.entity';
import { ActionError, runAction, type ActionResult } from '@/lib/action-result';
import { requireRole } from '@/lib/auth-guard';
import { checkCompatibility } from '@/lib/compatibility';
import prisma from '@/lib/db';
import { assertValidDto, emptyToUndefined } from '@/lib/validate-dto';
import { recalculateAquariumNetVolume } from '@/lib/aquarium-volume';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const POPULATION_DETAILS_INCLUDE = {
    aquarium: {
        select: { id: true, name: true, owner: { select: { name: true } } },
    },
    species: {
        select: { id: true, name: true, scientificName: true, minVolume: true },
    },
} as const;

interface PopulationRow {
    id: string;
    name: string | null;
    introducedAt: Date;
    notes: string | null;
    size: number | null;
    weight: number | null;
    imageURL: string | null;
    aquariumId: string;
    speciesId: string;
    aquarium: { id: string; name: string; owner: { name: string } };
    species: {
        id: string;
        name: string;
        scientificName: string | null;
        minVolume: number | null;
    };
}

interface PopulationData {
    name: string | null;
    /** `undefined` : date par défaut à la création, inchangée à la modification. */
    introducedAt: Date | undefined;
    notes: string | null;
    size: number | null;
    weight: number | null;
    imageURL: string | null;
    aquariumId: string;
    speciesId: string;
}

function revalidatePopulationPages(): void {
    revalidatePath('/data/individu');
    revalidatePath('/data/espece');
    revalidatePath('/data');
    revalidatePath('/aquariums');
    revalidatePath('/faune');
}

function toPopulationDetails({
    aquarium,
    ...row
}: PopulationRow): IAquariumPopulationDetails {
    return {
        ...row,
        aquarium: {
            id: aquarium.id,
            name: aquarium.name,
            ownerName: aquarium.owner.name,
        },
    };
}

/** Avec `ownerId`, l'aquarium doit en plus appartenir à cet utilisateur. */
async function validatePopulationDto(
    populationDto: IAquariumPopulationDto,
    allowExistingSpeciesWithoutMinimumVolume = false,
    ownerId?: string
): Promise<PopulationData> {
    const dto = Object.assign(new IAquariumPopulationDto(), populationDto);
    dto.name = emptyToUndefined(dto.name);
    dto.notes = emptyToUndefined(dto.notes);
    dto.imageURL = emptyToUndefined(dto.imageURL);
    dto.introducedAt = emptyToUndefined(dto.introducedAt);

    await assertValidDto(dto, EERROR_MESSAGE.POPULATION_VALIDATION);

    const introducedAt = dto.introducedAt
        ? new Date(dto.introducedAt)
        : undefined;
    // Un jour de marge : le client envoie la date du jour dans son propre fuseau.
    const latest = Date.now() + ONE_DAY_MS;
    if (
        introducedAt &&
        (introducedAt.getTime() < new Date(POPULATION_MIN_DATE).getTime() ||
            introducedAt.getTime() > latest)
    ) {
        throw new ActionError(EERROR_MESSAGE.POPULATION_DATE_OUT_OF_RANGE);
    }

    const [aquarium, species] = await Promise.all([
        prisma.aquarium.findFirst({
            where: { id: dto.aquariumId, ownerId },
            select: { id: true },
        }),
        prisma.species.findUnique({
            where: { id: dto.speciesId },
            select: { id: true, minVolume: true },
        }),
    ]);
    if (!aquarium)
        throw new ActionError(EERROR_MESSAGE.POPULATION_AQUARIUM_INVALID);
    if (!species) throw new ActionError(EERROR_MESSAGE.SPECIES_NOT_FOUND);
    if (
        species.minVolume === null &&
        !allowExistingSpeciesWithoutMinimumVolume
    ) {
        throw new ActionError(
            EERROR_MESSAGE.AQUARIUM_SPECIES_MIN_VOLUME_REQUIRED
        );
    }

    return {
        name: dto.name ?? null,
        introducedAt,
        notes: dto.notes ?? null,
        size: dto.size ?? null,
        weight: dto.weight ?? null,
        imageURL: dto.imageURL ?? null,
        aquariumId: dto.aquariumId,
        speciesId: dto.speciesId,
    };
}

export async function getPopulations(): Promise<IAquariumPopulationDetails[]> {
    await requireRole(...DATA_ADMIN_ROLES);
    const populations = await prisma.aquariumPopulation.findMany({
        include: POPULATION_DETAILS_INCLUDE,
        orderBy: [{ aquarium: { name: 'asc' } }, { species: { name: 'asc' } }],
    });

    return populations.map(toPopulationDetails);
}

export async function getPopulationById(
    id: string
): Promise<IAquariumPopulationDetails | null> {
    await requireRole(...DATA_ADMIN_ROLES);
    const population = await prisma.aquariumPopulation.findUnique({
        where: { id },
        include: POPULATION_DETAILS_INCLUDE,
    });

    return population ? toPopulationDetails(population) : null;
}

/** Tous les aquariums, avec le nom de leur propriétaire, pour le formulaire. */
export async function getPopulationAquariumOptions(): Promise<
    IPopulationAquariumOption[]
> {
    await requireRole(...DATA_ADMIN_ROLES);
    const aquariums = await prisma.aquarium.findMany({
        select: { id: true, name: true, owner: { select: { name: true } } },
        orderBy: [{ name: 'asc' }, { owner: { name: 'asc' } }],
    });

    return aquariums.map(({ id, name, owner }) => ({
        id,
        name,
        ownerName: owner.name,
    }));
}

export async function createPopulation(
    populationDto: IAquariumPopulationDto
): Promise<ActionResult> {
    await requireRole(...DATA_ADMIN_ROLES);
    return runAction(async () => {
        const data = await validatePopulationDto(populationDto);

        await prisma.$transaction(async (transaction) => {
            await transaction.aquariumPopulation.create({ data });
            await recalculateAquariumNetVolume(transaction, data.aquariumId);
        });

        revalidatePopulationPages();
    });
}

export async function updatePopulation(
    id: string,
    populationDto: IAquariumPopulationDto
): Promise<ActionResult> {
    await requireRole(...DATA_ADMIN_ROLES);
    return runAction(async () => {
        const existing = await prisma.aquariumPopulation.findUnique({
            where: { id },
            select: { aquariumId: true, speciesId: true },
        });
        if (!existing) {
            throw new ActionError(EERROR_MESSAGE.POPULATION_NOT_FOUND);
        }
        const staysInSameAquariumWithSameSpecies =
            existing.aquariumId === populationDto.aquariumId &&
            existing.speciesId === populationDto.speciesId;
        const data = await validatePopulationDto(
            populationDto,
            staysInSameAquariumWithSameSpecies
        );

        await prisma.$transaction(async (transaction) => {
            await transaction.aquariumPopulation.update({
                where: { id },
                data,
            });
            const aquariumOrSpeciesChanged =
                data.aquariumId !== existing.aquariumId ||
                data.speciesId !== existing.speciesId;
            if (aquariumOrSpeciesChanged) {
                await recalculateAquariumNetVolume(
                    transaction,
                    existing.aquariumId
                );
            }
            if (data.aquariumId !== existing.aquariumId) {
                await recalculateAquariumNetVolume(
                    transaction,
                    data.aquariumId
                );
            }
        });

        revalidatePopulationPages();
    });
}

export async function deletePopulation(id: string): Promise<ActionResult> {
    await requireRole(...DATA_ADMIN_ROLES);
    return runAction(async () => {
        await prisma.$transaction(async (transaction) => {
            const existing = await transaction.aquariumPopulation.findUnique({
                where: { id },
                select: { aquariumId: true },
            });
            if (!existing) {
                throw new ActionError(EERROR_MESSAGE.POPULATION_NOT_FOUND);
            }

            await transaction.aquariumPopulation.delete({ where: { id } });
            await recalculateAquariumNetVolume(
                transaction,
                existing.aquariumId
            );
        });

        revalidatePopulationPages();
    });
}

// ------------------------------------------------------------
// Page Faune et flore : chacun gère les individus de ses propres aquariums.
// ------------------------------------------------------------

async function assertOwnedPopulation(
    id: string,
    ownerId: string
): Promise<void> {
    const population = await prisma.aquariumPopulation.findFirst({
        where: { id, aquarium: { ownerId } },
        select: { id: true },
    });

    if (!population) {
        throw new ActionError(EERROR_MESSAGE.POPULATION_NOT_FOUND);
    }
}

export async function getMyPopulations(): Promise<IMyPopulation[]> {
    const session = await requireRole();
    const populations = await prisma.aquariumPopulation.findMany({
        where: { aquarium: { ownerId: session.user.id } },
        include: {
            species: {
                include: {
                    categories: {
                        select: { id: true, name: true },
                        orderBy: { name: 'asc' },
                    },
                },
            },
            aquarium: {
                select: {
                    waterType: true,
                    grossVolume: true,
                    measurements: {
                        select: {
                            temperature: true,
                            ph: true,
                            gh: true,
                            kh: true,
                        },
                        orderBy: [{ measuredAt: 'desc' }, { id: 'desc' }],
                        take: 1,
                    },
                },
            },
        },
        orderBy: [{ species: { name: 'asc' } }, { introducedAt: 'asc' }],
    });

    return populations.map(({ aquarium, species, ...population }) => ({
        ...population,
        species: {
            id: species.id,
            name: species.name,
            scientificName: species.scientificName,
            imageURL: species.imageURL,
            aggressiveness: species.aggressiveness as EAggressiveness | null,
            minVolume: species.minVolume,
            categories: species.categories,
        },
        compatibility: checkCompatibility(species, {
            waterType: aquarium.waterType,
            grossVolume: aquarium.grossVolume,
            measurement: aquarium.measurements[0] ?? null,
        }),
    }));
}

export async function createMyPopulation(
    populationDto: IAquariumPopulationDto
): Promise<ActionResult> {
    const session = await requireRole();
    return runAction(async () => {
        const data = await validatePopulationDto(
            populationDto,
            true,
            session.user.id
        );

        await prisma.aquariumPopulation.create({ data });

        revalidatePopulationPages();
    });
}

export async function updateMyPopulation(
    id: string,
    populationDto: IAquariumPopulationDto
): Promise<ActionResult> {
    const session = await requireRole();
    return runAction(async () => {
        await assertOwnedPopulation(id, session.user.id);
        const data = await validatePopulationDto(
            populationDto,
            true,
            session.user.id
        );

        await prisma.aquariumPopulation.update({ where: { id }, data });

        revalidatePopulationPages();
    });
}

export async function deleteMyPopulation(id: string): Promise<ActionResult> {
    const session = await requireRole();
    return runAction(async () => {
        await assertOwnedPopulation(id, session.user.id);

        await prisma.aquariumPopulation.delete({ where: { id } });

        revalidatePopulationPages();
    });
}
