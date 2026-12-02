import { EWaterType } from '@/constants/enum/water-type.enum';

export interface IAquarium {
    id: string;
    name: string;
    grossVolume: number;
    netVolume: number;
    waterType: EWaterType;
    biotope: string | null;
    startedAt: Date | null;
    dimension: string | null;
    imageURL: string | null;
    createdAt: Date;
    ownerId: string;
}

export type IAquariumSummary = Pick<
    IAquarium,
    | 'id'
    | 'name'
    | 'grossVolume'
    | 'netVolume'
    | 'waterType'
    | 'biotope'
    | 'startedAt'
    | 'dimension'
    | 'imageURL'
>;
