import { EWaterType } from '@/constants/enum/water-type.enum';
import * as yup from 'yup';

export interface AquariumFormValues {
    name: string;
    grossVolume: number;
    netVolume: number;
    waterType: EWaterType;
    biotope?: string;
    startedAt?: string;
    dimension?: string;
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
            .required('Le volume brut est obligatoire.'),
        netVolume: yup
            .number()
            .transform((value, originalValue) =>
                originalValue === '' ? undefined : value
            )
            .typeError('Le volume net doit être un nombre.')
            .positive('Le volume net doit être supérieur à zéro.')
            .max(
                yup.ref('grossVolume'),
                'Le volume net ne peut pas dépasser le volume brut.'
            )
            .required('Le volume net est obligatoire.'),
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
        dimension: yup
            .string()
            .trim()
            .max(100, 'Les dimensions ne peuvent pas dépasser 100 caractères.')
            .optional(),
        imageURL: yup
            .string()
            .trim()
            .transform((value) => (value === '' ? undefined : value))
            .url("L'URL de l'image est invalide.")
            .max(2048, "L'URL de l'image est trop longue.")
            .optional(),
    })
    .required();
