import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";
import { Transform } from 'class-transformer';

export class CreateSectionDto {

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    name: string;
}
