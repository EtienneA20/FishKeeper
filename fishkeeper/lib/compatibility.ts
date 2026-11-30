import { EWaterType } from '@/constants/enum/water-type.enum';
import type { ISpecies } from '@/interface/entity/species.entity';
import { formatRange } from '@/lib/format';

/**
 * - `COMPATIBLE` : tous les critères ont pu être vérifiés et sont respectés ;
 * - `INCOMPATIBLE` : au moins un critère n'est pas respecté ;
 * - `INCOMPLETE` : aucun écart constaté, mais il manque des données pour conclure.
 */
export type CompatibilityStatus = 'COMPATIBLE' | 'INCOMPATIBLE' | 'INCOMPLETE';

export interface IParameterCheck {
    label: string;
    unit?: string;
    min: number | null;
    max: number | null;
    /** Valeur du dernier relevé. */
    value: number | null;
    /** `null` : besoin ou relevé manquant, comparaison impossible. */
    isOk: boolean | null;
}

export interface ICompatibility {
    status: CompatibilityStatus;
    parameters: IParameterCheck[];
    /** Écarts constatés entre les besoins de l'espèce et l'aquarium. */
    issues: string[];
    /** Critères impossibles à vérifier, avec l'origine de la donnée manquante. */
    missing: string[];
}

export type SpeciesNeeds = Pick<
    ISpecies,
    | 'minTemperature'
    | 'maxTemperature'
    | 'minPh'
    | 'maxPh'
    | 'minGh'
    | 'maxGh'
    | 'minKh'
    | 'maxKh'
    | 'minVolume'
> & { waterType: string | null };

export interface AquariumConditions {
    waterType: string;
    /** Volume brut en litres (`minVolume` est le volume minimal du bac). */
    grossVolume: number;
    /** Dernier relevé de l'aquarium, `null` si aucun n'a été effectué. */
    measurement: {
        temperature: number | null;
        ph: number | null;
        gh: number | null;
        kh: number | null;
    } | null;
}

/**
 * Seule la salinité est comparée : la dureté et la température, qui
 * distinguent les autres types d'eau, sont vérifiées avec le relevé.
 */
const SALINITY: Record<EWaterType, string> = {
    [EWaterType.FRESH_SOFT]: 'eau douce',
    [EWaterType.FRESH_HARD]: 'eau douce',
    [EWaterType.RO_SOFT]: 'eau douce',
    [EWaterType.RO_HARD]: 'eau douce',
    [EWaterType.DI_SOFT]: 'eau douce',
    [EWaterType.DI_HARD]: 'eau douce',
    [EWaterType.BLACKWATER_SOFT]: 'eau douce',
    [EWaterType.BLACKWATER_HARD]: 'eau douce',
    [EWaterType.COLD_FRESH_SOFT]: 'eau douce',
    [EWaterType.COLD_FRESH_HARD]: 'eau douce',
    [EWaterType.BRACKISH_SOFT]: 'eau saumâtre',
    [EWaterType.BRACKISH_HARD]: 'eau saumâtre',
    [EWaterType.MARINE_SOFT]: 'eau de mer',
    [EWaterType.MARINE_HARD]: 'eau de mer',
    [EWaterType.HYPER_SALINE_SOFT]: 'eau hypersaline',
    [EWaterType.HYPER_SALINE_HARD]: 'eau hypersaline',
};

/** Le type d'eau est un simple texte en base : il peut être absent ou inconnu. */
function getSalinity(waterType: string | null): string | undefined {
    return SALINITY[waterType as EWaterType];
}

/** Compare les besoins d'une espèce à un aquarium et à son dernier relevé. */
export function checkCompatibility(
    species: SpeciesNeeds,
    aquarium: AquariumConditions
): ICompatibility {
    const issues: string[] = [];
    const missing: string[] = [];

    const needed = getSalinity(species.waterType);
    const actual = getSalinity(aquarium.waterType);
    if (!needed) {
        missing.push("Type d'eau (espèce)");
    } else if (!actual) {
        missing.push("Type d'eau (aquarium)");
    } else if (needed !== actual) {
        issues.push(`Type d'eau : ${actual} (besoin : ${needed})`);
    }

    if (species.minVolume === null) {
        missing.push('Volume (espèce)');
    } else if (aquarium.grossVolume < species.minVolume) {
        issues.push(
            `Volume : ${aquarium.grossVolume} L (besoin : ${formatRange(species.minVolume, null, 'L')})`
        );
    }

    const { measurement } = aquarium;
    const needs: Omit<IParameterCheck, 'isOk'>[] = [
        {
            label: 'Température',
            unit: '°C',
            min: species.minTemperature,
            max: species.maxTemperature,
            value: measurement?.temperature ?? null,
        },
        {
            label: 'pH',
            min: species.minPh,
            max: species.maxPh,
            value: measurement?.ph ?? null,
        },
        {
            label: 'GH',
            min: species.minGh,
            max: species.maxGh,
            value: measurement?.gh ?? null,
        },
        {
            label: 'KH',
            min: species.minKh,
            max: species.maxKh,
            value: measurement?.kh ?? null,
        },
    ];

    const parameters = needs.map((need): IParameterCheck => {
        const { label, unit, min, max, value } = need;
        if (min === null && max === null) {
            missing.push(`${label} (espèce)`);
            return { ...need, isOk: null };
        }
        if (value === null) {
            missing.push(`${label} (relevé)`);
            return { ...need, isOk: null };
        }

        const isOk =
            (min === null || value >= min) && (max === null || value <= max);
        if (!isOk) {
            issues.push(
                `${label} : ${value}${unit ? ` ${unit}` : ''} (besoin : ${formatRange(min, max, unit)})`
            );
        }
        return { ...need, isOk };
    });

    let status: CompatibilityStatus = 'COMPATIBLE';
    if (issues.length > 0) status = 'INCOMPATIBLE';
    else if (missing.length > 0) status = 'INCOMPLETE';

    return { status, parameters, issues, missing };
}
