'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth-guard';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { EWaterType } from '@/constants/enum/water-type.enum';
import { IAquariumDto } from '@/interface/dto/aquarium.dto';
import type { IAquariumSummary } from '@/interface/entity/aquarium.entity';
import { ActionError, runAction, type ActionResult } from '@/lib/action-result';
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
        const dto = Object.assign(new IAquariumDto(), aquariumDto);
        dto.name = dto.name?.trim() ?? '';
        dto.biotope = emptyToUndefined(dto.biotope);
        dto.startedAt = emptyToUndefined(dto.startedAt);
        dto.dimension = emptyToUndefined(dto.dimension);
        dto.imageURL = emptyToUndefined(dto.imageURL);

        await assertValidDto(dto, EERROR_MESSAGE.AQUARIUM_VALIDATION);

        if (dto.netVolume > dto.grossVolume) {
            throw new ActionError(EERROR_MESSAGE.AQUARIUM_VOLUMES_INVALID);
        }

        await prisma.aquarium.create({
            data: {
                name: dto.name,
                grossVolume: dto.grossVolume,
                netVolume: dto.netVolume,
                waterType: dto.waterType ?? EWaterType.FRESH_SOFT,
                biotope: dto.biotope ?? null,
                startedAt: dto.startedAt ? new Date(dto.startedAt) : null,
                dimension: dto.dimension ?? null,
                imageURL: dto.imageURL ?? null,
                ownerId: session.user.id,
            },
        });

        revalidatePath('/aquariums');
    });
}
