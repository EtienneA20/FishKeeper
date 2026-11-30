import { EAggressiveness } from '@/constants/enum/aggressiveness.enum';
import type { CompatibilityStatus } from '@/lib/compatibility';

interface ChipColors {
    color: string;
    backgroundColor: string;
}

export const AGGRESSIVENESS_COLORS: Record<EAggressiveness, ChipColors> = {
    [EAggressiveness.PEACEFUL]: { color: '#047857', backgroundColor: '#D1FAE5' },
    [EAggressiveness.SEMI_AGGRESSIVE]: { color: '#B45309', backgroundColor: '#FEF3C7' },
    [EAggressiveness.AGGRESSIVE]: { color: '#BA1A1A', backgroundColor: '#FFDAD6' },
    [EAggressiveness.TERRITORIAL]: { color: '#B45309', backgroundColor: '#FEF3C7' },
};

interface CompatibilityDisplay {
    label: string;
    dotColor: string;
    labelColor: string;
}

export const COMPATIBILITY_DISPLAY: Record<CompatibilityStatus, CompatibilityDisplay> = {
    COMPATIBLE: {
        label: 'Compatible avec le bac',
        dotColor: '#10B981',
        labelColor: '#047857',
    },
    INCOMPATIBLE: {
        label: 'Incompatible avec le bac',
        dotColor: '#BA1A1A',
        labelColor: '#BA1A1A',
    },
    INCOMPLETE: {
        label: 'Données incomplètes',
        dotColor: '#94A3B8',
        labelColor: 'card.colorText',
    },
};
