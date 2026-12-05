import { EWaterType } from '@/constants/enum/water-type.enum';
import * as yup from 'yup';

export interface AquariumFormValues {
    name: string;
    grossVolume: number;
    length?: number;
    width?: number;
    height?: number;
    waterType: EWaterType;
    biotope?: string;
    startedAt?: string;
    imageURL?: string;
}

export const aquariumSchema: yup.ObjectSchema<AquariumFormValues> = yup
    .object({
        name: yup
            .string()
            .trim()
            .required('Le nom est obligatoire.')
            .min(2, 'Le nom doit contenir au moins 2 caractères.')
            .max(100, 'Le nom ne peut pas dépasser 100 caractères.'),
        grossVolume: yup
            .number()
            .transform((value, originalValue) =>
                originalValue === '' ? undefined : value
            )
            .typeError('Le volume brut doit être un nombre.')
            .positive('Le volume brut doit être supérieur à zéro.')
            .max(200_000, 'Le volume brut ne peut pas dépasser 200 000 L.')
            .required('Le volume brut est obligatoire.'),
        length: yup
            .number()
            .transform((value, originalValue) =>
                originalValue === '' ? undefined : value
            )
            .typeError('La longueur doit être un nombre.')
            .min(1, 'La longueur minimale est de 1 cm.')
            .max(1_000, 'La longueur maximale est de 1 000 cm.')
            .optional(),
        width: yup
            .number()
            .transform((value, originalValue) =>
                originalValue === '' ? undefined : value
            )
            .typeError('La largeur doit être un nombre.')
            .min(1, 'La largeur minimale est de 1 cm.')
            .max(1_000, 'La largeur maximale est de 1 000 cm.')
            .optional(),
        height: yup
            .number()
            .transform((value, originalValue) =>
                originalValue === '' ? undefined : value
            )
            .typeError('La hauteur doit être un nombre.')
            .min(1, 'La hauteur minimale est de 1 cm.')
            .max(1_000, 'La hauteur maximale est de 1 000 cm.')
            .optional(),
        waterType: yup
            .mixed<EWaterType>()
            .oneOf(Object.values(EWaterType), "Le type d'eau est invalide.")
            .required("Le type d'eau est obligatoire."),
        biotope: yup
            .string()
            .trim()
            .max(100, 'Le biotope ne peut pas dépasser 100 caractères.')
            .optional(),
        startedAt: yup.string().optional(),
        imageURL: yup
            .string()
            .trim()
            .transform((value) => (value === '' ? undefined : value))
            .url("L'URL de l'image est invalide.")
            .max(2048, "L'URL de l'image est trop longue.")
            .optional(),
    })
    .required();
