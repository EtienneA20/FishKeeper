'use server';

import { revalidatePath } from 'next/cache';

import { EAggressiveness } from '@/constants/enum/aggressiveness.enum';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { DATA_ADMIN_ROLES } from '@/constants/enum/role.enum';
import { SPECIES_OPTIONS_PAGE_SIZE } from '@/constants/form-limits';
import { EWaterType } from '@/constants/enum/water-type.enum';
import { ISpeciesDto } from '@/interface/dto/species.dto';
import {
    SPECIES_SORT_FIELDS,
    type ISpeciesDetails,
    type ISpeciesOption,
    type ISpeciesOptionsPage,
    type ISpeciesPage,
    type ISpeciesQuery,
} from '@/interface/entity/species.entity';
import { ActionError, runAction, type ActionResult } from '@/lib/action-result';
import { requireRole } from '@/lib/auth-guard';
import prisma from '@/lib/db';
import { normalizeSearchText } from '@/lib/search-text';
import { assertValidDto, emptyToUndefined } from '@/lib/validate-dto';
import { recalculateAquariumNetVolume } from '@/lib/aquarium-volume';

const MAX_PAGE_SIZE = 100;
const SPECIES_OPTION_SELECT = {
    id: true,
    name: true,
    scientificName: true,
} as const;

const SPECIES_DETAILS_INCLUDE = {
    categories: { select: { id: true, name: true }, orderBy: { name: 'asc' } },
    _count: { select: { aquariumLinks: true } },
} as const;

/** Paires min/max dont le minimum ne doit pas dépasser le maximum. */
const RANGES = [
    ['minTemperature', 'maxTemperature'],
    ['minPh', 'maxPh'],
    ['minGh', 'maxGh'],
    ['minKh', 'maxKh'],
] as const;

interface SpeciesRow {
    id: string;
    name: string;
    scientificName: string | null;
    description: string | null;
    imageURL: string | null;
    waterType: string | null;
    minTemperature: number | null;
    maxTemperature: number | null;
    minPh: number | null;
    maxPh: number | null;
    minGh: number | null;
    maxGh: number | null;
    minKh: number | null;
    maxKh: number | null;
    minVolume: number | null;
    aggressiveness: string | null;
    categories: { id: string; name: string }[];
    _count: { aquariumLinks: number };
}

/** Données écrites en base : les champs vides deviennent `null` (et effacent l'ancienne valeur). */
interface SpeciesData {
    name: string;
    scientificName: string | null;
    categoryIds: string[];
    description: string | null;
    imageURL: string | null;
    waterType: EWaterType | null;
    minTemperature: number | null;
    maxTemperature: number | null;
    minPh: number | null;
    maxPh: number | null;
    minGh: number | null;
    maxGh: number | null;
    minKh: number | null;
    maxKh: number | null;
    minVolume: number | null;
    aggressiveness: EAggressiveness | null;
}

function revalidateSpeciesPages(): void {
    revalidatePath('/data/espece');
    revalidatePath('/data/categorie');
    revalidatePath('/data/individu');
    revalidatePath('/data');
    revalidatePath('/aquariums');
    revalidatePath('/faune');
}

function toSpeciesDetails({ _count, ...row }: SpeciesRow): ISpeciesDetails {
    return {
        ...row,
        waterType: row.waterType as EWaterType | null,
        aggressiveness: row.aggressiveness as EAggressiveness | null,
        categoryIds: row.categories.map((category) => category.id),
        populationCount: _count.aquariumLinks,
    };
}

async function validateSpeciesDto(
    speciesDto: ISpeciesDto
): Promise<SpeciesData> {
    const dto = Object.assign(new ISpeciesDto(), speciesDto);
    dto.name = dto.name?.trim();
    dto.scientificName = emptyToUndefined(dto.scientificName);
    dto.description = emptyToUndefined(dto.description);
    dto.imageURL = emptyToUndefined(dto.imageURL);

    await assertValidDto(dto, EERROR_MESSAGE.SPECIES_VALIDATION);

    for (const [min, max] of RANGES) {
        const minValue = dto[min];
        const maxValue = dto[max];
        if (minValue != null && maxValue != null && minValue > maxValue) {
            throw new ActionError(EERROR_MESSAGE.SPECIES_RANGE_INVALID);
        }
    }

    const categoryIds = [...new Set(dto.categoryIds)];
    const found = await prisma.speciesCategory.count({
        where: { id: { in: categoryIds } },
    });
    if (found !== categoryIds.length) {
        throw new ActionError(EERROR_MESSAGE.SPECIES_CATEGORY_INVALID);
    }

    return {
        name: dto.name,
        scientificName: dto.scientificName ?? null,
        categoryIds,
        description: dto.description ?? null,
        imageURL: dto.imageURL ?? null,
        waterType: dto.waterType ?? null,
        minTemperature: dto.minTemperature ?? null,
        maxTemperature: dto.maxTemperature ?? null,
        minPh: dto.minPh ?? null,
        maxPh: dto.maxPh ?? null,
        minGh: dto.minGh ?? null,
        maxGh: dto.maxGh ?? null,
        minKh: dto.minKh ?? null,
        maxKh: dto.maxKh ?? null,
        minVolume: dto.minVolume ?? null,
        aggressiveness: dto.aggressiveness ?? null,
    };
}

async function assertSpeciesExists(id: string): Promise<void> {
    const species = await prisma.species.findUnique({
        where: { id },
        select: { id: true },
    });

    if (!species) {
        throw new ActionError(EERROR_MESSAGE.SPECIES_NOT_FOUND);
    }
}

/** Le nom est unique : un doublon (même concurrent) est détecté par la contrainte en base. */
const SPECIES_WRITE_OPTIONS = {
    uniqueViolation: EERROR_MESSAGE.SPECIES_NAME_TAKEN,
};

function searchWhere(search?: string) {
    const term = search?.trim();
    if (!term) return {};
    return {
        OR: [
            { name: { contains: term } },
            { scientificName: { contains: term } },
        ],
    };
}

/**
 * Liste paginée côté serveur : la base contient plusieurs dizaines de milliers d'espèces.
 */
export async function getSpecies(query: ISpeciesQuery): Promise<ISpeciesPage> {
    await requireRole(...DATA_ADMIN_ROLES);

    const pageSize = Math.min(
        Math.max(Math.trunc(query.pageSize) || 10, 1),
        MAX_PAGE_SIZE
    );
    const page = Math.max(Math.trunc(query.page) || 0, 0);
    const sortField =
        query.sortField && SPECIES_SORT_FIELDS.includes(query.sortField)
            ? query.sortField
            : 'name';
    const sortOrder = query.sortOrder === 'desc' ? 'desc' : 'asc';
    const where = searchWhere(query.search);

    const [rows, total] = await prisma.$transaction([
        prisma.species.findMany({
            where,
            include: SPECIES_DETAILS_INCLUDE,
            // Tri secondaire par nom pour un ordre stable entre les pages.
            orderBy:
                sortField === 'name'
                    ? { name: sortOrder }
                    : [{ [sortField]: sortOrder }, { name: 'asc' }],
            skip: page * pageSize,
            take: pageSize,
        }),
        prisma.species.count({ where }),
    ]);

    return { rows: rows.map(toSpeciesDetails), total };
}

export async function getSpeciesById(
    id: string
): Promise<ISpeciesDetails | null> {
    await requireRole(...DATA_ADMIN_ROLES);
    const species = await prisma.species.findUnique({
        where: { id },
        include: SPECIES_DETAILS_INCLUDE,
    });

    return species ? toSpeciesDetails(species) : null;
}

/**
 * Recherche d'espèces pour les sélecteurs (limitée à quelques résultats).
 * Ouverte à tout utilisateur connecté : elle sert aussi à la page Faune et flore.
 */
export async function searchSpeciesOptions(
    search: string,
    offset = 0
): Promise<ISpeciesOptionsPage> {
    await requireRole();
    return prisma.species.findMany({
        where: searchWhere(search),
        select: { id: true, name: true, scientificName: true, minVolume: true },
    const start = Math.max(Math.trunc(offset) || 0, 0);
    const term = normalizeSearchText(typeof search === 'string' ? search : '');

    if (!term) {
        const [options, total] = await prisma.$transaction([
            prisma.species.findMany({
                select: SPECIES_OPTION_SELECT,
                orderBy: { name: 'asc' },
                skip: start,
                take: SPECIES_OPTIONS_PAGE_SIZE,
            }),
            prisma.species.count(),
        ]);
        return { options, total };
    }

    // Ni SQLite ni PostgreSQL (sans extension) ne comparent sans les accents :
    // le filtre est fait ici, sur les noms seulement (quelques dizaines de ms).
    const species = await prisma.species.findMany({
        select: SPECIES_OPTION_SELECT,
        orderBy: { name: 'asc' },
    });
    const matches = species.filter(
        (option: ISpeciesOption) =>
            normalizeSearchText(option.name).includes(term) ||
            normalizeSearchText(option.scientificName ?? '').includes(term)
    );

    return {
        options: matches.slice(start, start + SPECIES_OPTIONS_PAGE_SIZE),
        total: matches.length,
    };
}

export async function createSpecies(
    speciesDto: ISpeciesDto
): Promise<ActionResult> {
    await requireRole(...DATA_ADMIN_ROLES);
    return runAction(async () => {
        const { categoryIds, ...data } = await validateSpeciesDto(speciesDto);

        await prisma.species.create({
            data: {
                ...data,
                categories: { connect: categoryIds.map((id) => ({ id })) },
            },
        });

        revalidateSpeciesPages();
    }, SPECIES_WRITE_OPTIONS);
}

export async function updateSpecies(
    id: string,
    speciesDto: ISpeciesDto
): Promise<ActionResult> {
    await requireRole(...DATA_ADMIN_ROLES);
    return runAction(async () => {
        await assertSpeciesExists(id);
        const { categoryIds, ...data } = await validateSpeciesDto(speciesDto);

        const linkedAquariums = await prisma.aquariumPopulation.findMany({
            where: { speciesId: id },
            select: { aquariumId: true },
        });
        if (linkedAquariums.length > 0 && data.minVolume === null) {
            throw new ActionError(
                EERROR_MESSAGE.AQUARIUM_SPECIES_MIN_VOLUME_REQUIRED
            );
        }

        await prisma.$transaction(async (transaction) => {
            await transaction.species.update({
                where: { id },
                data: {
                    ...data,
                    categories: {
                        set: categoryIds.map((categoryId) => ({
                            id: categoryId,
                        })),
                    },
                },
            });

            const aquariumIds = [
                ...new Set(linkedAquariums.map(({ aquariumId }) => aquariumId)),
            ];
            for (const aquariumId of aquariumIds) {
                await recalculateAquariumNetVolume(transaction, aquariumId);
            }
        });

        revalidateSpeciesPages();
    }, SPECIES_WRITE_OPTIONS);
}

/** Refusé si l'espèce vit encore dans un aquarium (relation `onDelete: Restrict`). */
export async function deleteSpecies(id: string): Promise<ActionResult> {
    await requireRole(...DATA_ADMIN_ROLES);
    return runAction(async () => {
        await assertSpeciesExists(id);

        const populations = await prisma.aquariumPopulation.count({
            where: { speciesId: id },
        });
        if (populations > 0) {
            throw new ActionError(EERROR_MESSAGE.SPECIES_IN_AQUARIUM);
        }

        // Les lignes de la table de jointure espèce ↔ catégorie partent en cascade.
        await prisma.species.delete({ where: { id } });

        revalidateSpeciesPages();
    });
}
