import { describe, expect, it } from 'vitest';
import { resolveSelectedAquariumId } from '@/lib/aquarium-selection';

const aquariums = [
    { id: 'aquarium-1', name: 'Bac principal' },
    { id: 'aquarium-2', name: 'Bac secondaire' },
];

describe('resolveSelectedAquariumId', () => {
    it('keeps the saved aquarium when it belongs to the user', () => {
        expect(resolveSelectedAquariumId(aquariums, 'aquarium-2')).toBe(
            'aquarium-2'
        );
    });

    it('selects the first aquarium when there is no valid saved selection', () => {
        expect(resolveSelectedAquariumId(aquariums, null)).toBe('aquarium-1');
        expect(resolveSelectedAquariumId(aquariums, 'missing-aquarium')).toBe(
            'aquarium-1'
        );
    });

    it('returns no selection when the user has no aquariums', () => {
        expect(resolveSelectedAquariumId([], null)).toBeNull();
    });
});
