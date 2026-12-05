import type { Prisma } from '@/generated/prisma/client';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';
import { ActionError } from '@/lib/action-result';

/**
 * Recalcule le volume net à partir du volume brut et du besoin minimal
 * de chaque individu recensé dans l'aquarium.
 */
export async function recalculateAquariumNetVolume(
    transaction: Prisma.TransactionClient,
    aquariumId: string
): Promise<void> {
    const aquarium = await transaction.aquarium.findUnique({
        where: { id: aquariumId },
        select: { grossVolume: true },
    });

    if (!aquarium) {
        throw new ActionError(EERROR_MESSAGE.POPULATION_AQUARIUM_INVALID);
    }

    const population = await transaction.aquariumPopulation.findMany({
        where: { aquariumId },
        select: { species: { select: { minVolume: true } } },
    });
    const minimumVolumes = population.map(({ species }) => species.minVolume);
    const knownMinimumVolumes = minimumVolumes.filter(
        (minVolume): minVolume is number => minVolume !== null
    );
    if (knownMinimumVolumes.length !== minimumVolumes.length) {
        throw new ActionError(
            EERROR_MESSAGE.AQUARIUM_SPECIES_MIN_VOLUME_REQUIRED
        );
    }

    const occupiedVolume = knownMinimumVolumes.reduce(
        (total, minVolume) => total + minVolume,
        0
    );
    const netVolume = aquarium.grossVolume - occupiedVolume;

    if (netVolume <= 0) {
        throw new ActionError(EERROR_MESSAGE.AQUARIUM_CAPACITY_EXCEEDED);
    }

    await transaction.aquarium.update({
        where: { id: aquariumId },
        data: { netVolume },
    });
}
