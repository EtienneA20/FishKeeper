'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth-guard';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { EWaterType } from '@/constants/enum/water-type.enum';
import { IAquariumDto } from '@/interface/dto/aquarium.dto';
import type { IAquariumSummary } from '@/interface/entity/aquarium.entity';
import { ActionError, runAction, type ActionResult } from '@/lib/action-result';
import { serializeAquariumDimensions } from '@/lib/aquarium-dimensions';
import { recalculateAquariumNetVolume } from '@/lib/aquarium-volume';
import { assertValidDto, emptyToUndefined } from '@/lib/validate-dto';

export async function getMyAquariums(): Promise<IAquariumSummary[]> {
    const session = await requireRole();

    const aquariums = await prisma.aquarium.findMany({
        where: { ownerId: session.user.id },
        select: {
            id: true,
            name: true,
            grossVolume: true,
            netVolume: true,
            waterType: true,
            biotope: true,
            startedAt: true,
            dimension: true,
            imageURL: true,
        },
        orderBy: { createdAt: 'asc' },
    });

    return aquariums.map((aquarium) => ({
        ...aquarium,
        waterType: aquarium.waterType as EWaterType,
    }));
}

export async function createAquarium(
    aquariumDto: IAquariumDto
): Promise<ActionResult> {
    const session = await requireRole();

    return runAction(async () => {
        const dto = await validateAquariumDto(aquariumDto);

        await prisma.aquarium.create({
            data: {
                name: dto.name,
                grossVolume: dto.grossVolume,
                netVolume: dto.grossVolume,
                waterType: dto.waterType ?? EWaterType.FRESH_SOFT,
                biotope: dto.biotope ?? null,
                startedAt: dto.startedAt ? new Date(dto.startedAt) : null,
                dimension: serializeAquariumDimensions(dto),
                imageURL: dto.imageURL ?? null,
                ownerId: session.user.id,
            },
        });

        revalidatePath('/aquariums');
        revalidatePath('/');
    });
}

async function validateAquariumDto(
    aquariumDto: IAquariumDto
): Promise<IAquariumDto> {
    const dto = Object.assign(new IAquariumDto(), aquariumDto);
    dto.name = dto.name?.trim() ?? '';
    dto.biotope = emptyToUndefined(dto.biotope);
    dto.startedAt = emptyToUndefined(dto.startedAt);
    dto.imageURL = emptyToUndefined(dto.imageURL);

    await assertValidDto(dto, EERROR_MESSAGE.AQUARIUM_VALIDATION);
    const dimensionsCount = [dto.length, dto.width, dto.height].filter(
        (dimension) => dimension !== undefined
    ).length;
    if (dimensionsCount !== 0 && dimensionsCount !== 3) {
        throw new ActionError(EERROR_MESSAGE.AQUARIUM_DIMENSIONS_INCOMPLETE);
    }

    return dto;
}

export async function updateAquarium(
    id: string,
    aquariumDto: IAquariumDto
): Promise<ActionResult> {
    const session = await requireRole();

    return runAction(async () => {
        const dto = await validateAquariumDto(aquariumDto);
        const aquarium = await prisma.aquarium.findFirst({
            where: { id, ownerId: session.user.id },
            select: { id: true },
        });

        if (!aquarium) {
            throw new ActionError(EERROR_MESSAGE.AQUARIUM_NOT_FOUND);
        }

        await prisma.$transaction(async (transaction) => {
            await transaction.aquarium.update({
                where: { id: aquarium.id },
                data: {
                    name: dto.name,
                    grossVolume: dto.grossVolume,
                    netVolume: dto.grossVolume,
                    waterType: dto.waterType ?? EWaterType.FRESH_SOFT,
                    biotope: dto.biotope ?? null,
                    startedAt: dto.startedAt ? new Date(dto.startedAt) : null,
                    dimension: serializeAquariumDimensions(dto),
                    imageURL: dto.imageURL ?? null,
                },
            });

            await recalculateAquariumNetVolume(transaction, aquarium.id);
        });

        revalidatePath('/aquariums');
        revalidatePath('/');
    });
}

export async function deleteAquarium(id: string): Promise<ActionResult> {
    const session = await requireRole();

    return runAction(async () => {
        const { count } = await prisma.aquarium.deleteMany({
            where: { id, ownerId: session.user.id },
        });

        if (count === 0) {
            throw new ActionError(EERROR_MESSAGE.AQUARIUM_NOT_FOUND);
        }

        revalidatePath('/aquariums');
        revalidatePath('/');
    });
}
