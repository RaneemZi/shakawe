import { IsNotEmpty, IsString, MinLength, MaxLength, IsEmail } from "class-validator";
import { Transform } from 'class-transformer';

export class signupDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    firstname: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    lastname: string;

    @IsString()
    @IsEmail()
    @IsNotEmpty()
    @MinLength(3)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    password: string;

}