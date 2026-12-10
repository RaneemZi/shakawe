import { IsEnum, IsInt, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";
import { Transform } from 'class-transformer';
import { RequestStatus } from "../../generated/prisma/enums";

export class AdminResponseRequestDto{
@IsString()
    @IsNotEmpty()
    @MinLength(3)
    @IsEnum(RequestStatus)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    status: RequestStatus;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    adminResponse: string;
}