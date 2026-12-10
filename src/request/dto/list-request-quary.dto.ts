import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Transform, Type } from "class-transformer";
import { RequestStatus, RequestType } from "../../generated/prisma/browser";

export class ListRequestQueryDto {
    @IsInt()  
    @Min(1)
    @IsOptional()
    @Type(() => Number)
    page?: number;

    @IsInt()
    @Min(1)
    @Max(100)
    @IsOptional()
    @Type(() => Number)
    limit?: number;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    title?: string;

    @IsString()
    @IsOptional()
    @IsEnum(RequestType)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    type?: RequestType;

    @IsString()
    @IsOptional()
    @IsEnum(RequestStatus)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    status?: RequestStatus;

    @IsString()
    @IsOptional()
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    sectionName?: string;
}