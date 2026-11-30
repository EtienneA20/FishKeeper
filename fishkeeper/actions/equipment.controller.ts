'use server';

import { revalidatePath } from 'next/cache';
import prisma from '@/lib/db';
import { requireRole } from '@/lib/auth-guard';
import { ActionError, runAction, type ActionResult } from '@/lib/action-result';
import { assertValidDto, emptyToUndefined } from '@/lib/validate-dto';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { IEquipmentDto } from '@/interface/dto/equipment.dto';
import { IEquipment } from '@/interface/entity/equipment.entity';
import { EEquipmentType } from '@/constants/enum/equipment-type.enum';
import { EEquipmentStatus } from '@/constants/enum/equipment-status.enum';


export async function getMyEquipments(): Promise<IEquipment[]> {
    const session = await requireRole();

    const equipments = await prisma.equipment.findMany({
        where: { aquarium: { ownerId: session.user.id } },
        orderBy: { name: 'asc' },
    });

    return equipments.map((equipment) => ({
        ...equipment,
        type: equipment.type as EEquipmentType,
        status: equipment.status as EEquipmentStatus,
    }));
}

async function validateEquipmentDto(equipmentDto: IEquipmentDto): Promise<IEquipmentDto> {
    const dto = Object.assign(new IEquipmentDto(), equipmentDto);
    dto.name = dto.name?.trim();
    dto.brand = emptyToUndefined(dto.brand);
    dto.model = emptyToUndefined(dto.model);
    dto.purchasedAt = emptyToUndefined(dto.purchasedAt);
    dto.lastMaintainedAt = emptyToUndefined(dto.lastMaintainedAt);
    dto.notes = emptyToUndefined(dto.notes);
    dto.imageURL = emptyToUndefined(dto.imageURL);

    await assertValidDto(dto, EERROR_MESSAGE.EQUIPMENT_VALIDATION);

    if (
        dto.purchasedAt &&
        dto.lastMaintainedAt &&
        new Date(dto.lastMaintainedAt) < new Date(dto.purchasedAt)
    ) {
        throw new ActionError(EERROR_MESSAGE.EQUIPMENT_MAINTENANCE_BEFORE_PURCHASE);
    }
    return dto;
}

async function assertOwnedAquarium(aquariumId: string, userId: string): Promise<void> {
    const aquarium = await prisma.aquarium.findFirst({
        where: { id: aquariumId, ownerId: userId },
        select: { id: true },
    });
    if (!aquarium) {
        throw new ActionError(EERROR_MESSAGE.EQUIPMENT_AQUARIUM_INVALID);
    }
}

function toEquipmentData(dto: IEquipmentDto) {
    return {
        name: dto.name,
        type: dto.type,
        status: dto.status,
        brand: dto.brand ?? null,
        model: dto.model ?? null,
        maintenanceInterval: dto.maintenanceInterval ?? null,
        purchasedAt: dto.purchasedAt ? new Date(dto.purchasedAt) : null,
        lastMaintainedAt: dto.lastMaintainedAt ? new Date(dto.lastMaintainedAt) : null,
        imageURL: dto.imageURL ?? null,
        notes: dto.notes ?? null,
        aquariumId: dto.aquariumId,
    };
}

export async function createEquipment(equipmentDto: IEquipmentDto): Promise<ActionResult> {
    const session = await requireRole();
    return runAction(async () => {
        const dto = await validateEquipmentDto(equipmentDto);
        await assertOwnedAquarium(dto.aquariumId, session.user.id);

        await prisma.equipment.create({ data: toEquipmentData(dto) });

        revalidatePath('/materiel');
    });
}

export async function updateEquipment(
    id: string,
    equipmentDto: IEquipmentDto,
): Promise<ActionResult> {
    const session = await requireRole();
    return runAction(async () => {
        const dto = await validateEquipmentDto(equipmentDto);

        const equipment = await prisma.equipment.findFirst({
            where: { id, aquarium: { ownerId: session.user.id } },
            select: { id: true },
        });
        if (!equipment) {
            throw new ActionError(EERROR_MESSAGE.EQUIPMENT_NOT_FOUND);
        }
        await assertOwnedAquarium(dto.aquariumId, session.user.id);

        await prisma.equipment.update({
            where: { id: equipment.id },
            data: toEquipmentData(dto),
        });

        revalidatePath('/materiel');
    });
}

export async function deleteEquipment(id: string): Promise<ActionResult> {
    const session = await requireRole();
    return runAction(async () => {
        const { count } = await prisma.equipment.deleteMany({
            where: { id, aquarium: { ownerId: session.user.id } },
        });
        if (count === 0) {
            throw new ActionError(EERROR_MESSAGE.EQUIPMENT_NOT_FOUND);
        }

        revalidatePath('/materiel');
    });
}
