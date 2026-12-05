import {
    IsDateString,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsPositive,
    IsString,
    Max,
    MaxLength,
    Min,
    MinLength,
    IsUrl,
} from 'class-validator';
import { EWaterType } from '@/constants/enum/water-type.enum';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';

export class IAquariumDto {
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(100) name!: string;
    @IsNumber({ maxDecimalPlaces: 1 })
    @IsPositive()
    @Max(200_000)
    grossVolume!: number;
    @IsNumber({ maxDecimalPlaces: 1 })
    @IsOptional()
    @Min(1)
    @Max(1_000)
    length?: number;
    @IsNumber({ maxDecimalPlaces: 1 })
    @IsOptional()
    @Min(1)
    @Max(1_000)
    width?: number;
    @IsNumber({ maxDecimalPlaces: 1 })
    @IsOptional()
    @Min(1)
    @Max(1_000)
    height?: number;
    @IsEnum(EWaterType) @IsOptional() waterType?: EWaterType;
    @IsString() @IsOptional() @MaxLength(100) biotope?: string;
    @IsDateString() @IsOptional() startedAt?: string;
    @IsUrl(
        { require_protocol: true },
        { message: EERROR_MESSAGE.IMAGE_URL_INVALID }
    )
    @IsOptional()
    @MaxLength(2048)
    imageURL?: string;
}
