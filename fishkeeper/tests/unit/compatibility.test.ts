import { describe, expect, it } from 'vitest';

import { getAquariumLabels } from '@/lib/aquarium-labels';
import {
    checkCompatibility,
    type AquariumConditions,
    type SpeciesNeeds,
} from '@/lib/compatibility';

const species: SpeciesNeeds = {
    waterType: 'FRESH_SOFT',
    minVolume: 60,
    minTemperature: 20,
    maxTemperature: 26,
    minPh: 6,
    maxPh: 7,
    minGh: 2,
    maxGh: 10,
    minKh: 1,
    maxKh: 5,
};

const measurement = { temperature: 24, ph: 6.5, gh: 5, kh: 3 };

const aquarium: AquariumConditions = {
    waterType: 'FRESH_SOFT',
    grossVolume: 120,
    measurement,
};

describe('checkCompatibility', () => {
    it('is compatible when every need is met, bounds included', () => {
        const atBounds = { temperature: 20, ph: 7, gh: 2, kh: 5 };
        for (const tank of [
            aquarium,
            { ...aquarium, grossVolume: 60, measurement: atBounds },
        ]) {
            expect(checkCompatibility(species, tank)).toMatchObject({
                status: 'COMPATIBLE',
                issues: [],
                missing: [],
            });
        }
    });

    it('lists every gap', () => {
        const result = checkCompatibility(species, {
            waterType: 'MARINE_HARD',
            grossVolume: 40,
            measurement: { temperature: 28, ph: 5, gh: 12, kh: 0 },
        });
        expect(result.status).toBe('INCOMPATIBLE');
        expect(result.issues).toEqual([
            "Type d'eau : eau de mer (besoin : eau douce)",
            'Volume : 40 L (besoin : ≥ 60 L)',
            'Température : 28 °C (besoin : 20 – 26 °C)',
            'pH : 5 (besoin : 6 – 7)',
            'GH : 12 (besoin : 2 – 10)',
            'KH : 0 (besoin : 1 – 5)',
        ]);
    });

    it('only compares the salinity of water types', () => {
        expect(
            checkCompatibility(species, {
                ...aquarium,
                waterType: 'BLACKWATER_HARD',
            }).status
        ).toBe('COMPATIBLE');
    });

    it('never concludes to a compatibility without all the data', () => {
        expect(
            checkCompatibility(species, { ...aquarium, measurement: null })
        ).toMatchObject({
            status: 'INCOMPLETE',
            issues: [],
            missing: [
                'Température (relevé)',
                'pH (relevé)',
                'GH (relevé)',
                'KH (relevé)',
            ],
        });
        expect(
            checkCompatibility(
                {
                    ...species,
                    waterType: null,
                    minVolume: null,
                    minPh: null,
                    maxPh: null,
                },
                aquarium
            )
        ).toMatchObject({
            status: 'INCOMPLETE',
            issues: [],
            missing: ["Type d'eau (espèce)", 'Volume (espèce)', 'pH (espèce)'],
        });
        expect(
            checkCompatibility(species, { ...aquarium, waterType: '???' })
                .missing
        ).toEqual(["Type d'eau (aquarium)"]);
    });

    it('reports a gap even when other data is missing', () => {
        expect(
            checkCompatibility(species, {
                ...aquarium,
                measurement: { ...measurement, temperature: 30, kh: null },
            })
        ).toMatchObject({
            status: 'INCOMPATIBLE',
            issues: ['Température : 30 °C (besoin : 20 – 26 °C)'],
            missing: ['KH (relevé)'],
        });
    });

    it('tells for each parameter whether the reading is fine, wrong or unknown', () => {
        const { parameters } = checkCompatibility(
            { ...species, minGh: null, maxGh: null },
            {
                ...aquarium,
                measurement: { ...measurement, temperature: 30, kh: null },
            }
        );
        expect(
            parameters.map(({ label, value, isOk }) => [label, value, isOk])
        ).toEqual([
            ['Température', 30, false],
            ['pH', 6.5, true],
            ['GH', 5, null],
            ['KH', null, null],
        ]);
    });

    it('supports a need with a single bound', () => {
        const onlyMin = { ...species, maxTemperature: null };
        expect(
            checkCompatibility(onlyMin, {
                ...aquarium,
                measurement: { ...measurement, temperature: 40 },
            }).status
        ).toBe('COMPATIBLE');
    });
});

describe('getAquariumLabels', () => {
    it('gives each aquarium its own label, distinct from the « Tous » tab', () => {
        const names = ['Salon', 'Salon', 'Salon (2)', 'Tous'];
        const labels = getAquariumLabels(
            names.map((name, index) => ({ id: String(index), name }))
        );
        expect([...labels.values()]).toEqual([
            'Salon',
            'Salon (2)',
            'Salon (2) (2)',
            'Tous (2)',
        ]);
    });
});
