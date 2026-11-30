export interface AquariumSelectionOption {
    id: string;
    name: string;
}

export function resolveSelectedAquariumId(
    aquariums: readonly AquariumSelectionOption[],
    storedId: string | null
): string | null {
    if (storedId && aquariums.some((aquarium) => aquarium.id === storedId)) {
        return storedId;
    }

    return aquariums[0]?.id ?? null;
}
