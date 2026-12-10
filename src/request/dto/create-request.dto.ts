import { IsEnum, IsInt, IsNotEmpty, IsString, MaxLength, Min, MinLength } from "class-validator";
import { Transform } from 'class-transformer';
import {RequestType } from "../../generated/prisma/enums";

export class CreateRequestDto {

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(50)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    title: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @IsEnum(RequestType)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    type: RequestType;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(200)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    details: string;

    @IsInt()
    @Min(1)
    sectionId: number;
}
