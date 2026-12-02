export interface AquariumDimensions {
    length: number;
    width: number;
    height: number;
}

export function parseAquariumDimensions(
    value: string | null
): Partial<AquariumDimensions> {
    if (!value) return {};

    try {
        const parsed: unknown = JSON.parse(value);
        if (typeof parsed !== 'object' || parsed === null) return {};

        const dimensions = parsed as Record<string, unknown>;
        return {
            ...(typeof dimensions.length === 'number' &&
            Number.isFinite(dimensions.length)
                ? { length: dimensions.length }
                : {}),
            ...(typeof dimensions.width === 'number' &&
            Number.isFinite(dimensions.width)
                ? { width: dimensions.width }
                : {}),
            ...(typeof dimensions.height === 'number' &&
            Number.isFinite(dimensions.height)
                ? { height: dimensions.height }
                : {}),
        };
    } catch {
        return {};
    }
}

export function serializeAquariumDimensions(
    dimensions: Partial<AquariumDimensions>
): string | null {
    const entries = (['length', 'width', 'height'] as const).flatMap((key) => {
        const value = dimensions[key];
        return typeof value === 'number' && Number.isFinite(value)
            ? [[key, value] as const]
            : [];
    });

    return entries.length > 0
        ? JSON.stringify(Object.fromEntries(entries))
        : null;
}

export function formatAquariumDimensions(value: string | null): string {
    const dimensions = parseAquariumDimensions(value);
    const allDimensions = [
        dimensions.length,
        dimensions.width,
        dimensions.height,
    ];

    if (allDimensions.every((dimension) => dimension !== undefined)) {
        return `${dimensions.length} × ${dimensions.width} × ${dimensions.height} cm`;
    }

    const labels = [
        ['Longueur', dimensions.length],
        ['Largeur', dimensions.width],
        ['Hauteur', dimensions.height],
    ] as const;
    const availableDimensions = labels
        .filter(([, dimension]) => dimension !== undefined)
        .map(([label, dimension]) => `${label} : ${dimension} cm`);

    return availableDimensions.length > 0
        ? availableDimensions.join(' · ')
        : 'Non renseignées';
}
