import type { ICompatibility } from '@/lib/compatibility';
import type { ISpecies, ISpeciesDetails } from './species.entity';

export interface IAquariumPopulation {
    id: string;
    name: string | null;
    introducedAt: Date;
    notes: string | null;
    size: number | null;
    weight: number | null;
    imageURL: string | null;
    aquariumId: string;
    speciesId: string;
}

export interface IPopulationAquariumOption {
    id: string;
    name: string;
    ownerName: string;
}

export interface IAquariumPopulationDetails extends IAquariumPopulation {
    aquarium: IPopulationAquariumOption;
    species: {
        id: string;
        name: string;
        scientificName: string | null;
        minVolume: number | null;
    };
}

/** Individu de l'utilisateur connecté (page Faune et flore). */
export interface IMyPopulation extends IAquariumPopulation {
    species: Pick<
        ISpecies,
        | 'id'
        | 'name'
        | 'scientificName'
        | 'imageURL'
        | 'aggressiveness'
        | 'minVolume'
    > &
        Pick<ISpeciesDetails, 'categories'>;
    compatibility: ICompatibility;
}
