import {
    IsDateString,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsPositive,
    IsString,
    MaxLength,
    MinLength,
    IsUrl,
} from 'class-validator';
import { EWaterType } from '@/constants/enum/water-type.enum';
import { EERROR_MESSAGE } from '@/constants/enum/error-message.enum';

export class IAquariumDto {
    @IsString() @IsNotEmpty() @MinLength(2) @MaxLength(100) name!: string;
    @IsNumber() @IsPositive() grossVolume!: number;
    @IsNumber() @IsPositive() netVolume!: number;
    @IsEnum(EWaterType) @IsOptional() waterType?: EWaterType;
    @IsString() @IsOptional() @MaxLength(100) biotope?: string;
    @IsDateString() @IsOptional() startedAt?: string;
    @IsString() @IsOptional() @MaxLength(100) dimension?: string;
    @IsUrl(
        { require_protocol: true },
        { message: EERROR_MESSAGE.IMAGE_URL_INVALID }
    )
    @IsOptional()
    @MaxLength(2048)
    imageURL?: string;
}
