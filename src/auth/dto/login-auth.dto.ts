import { IsNotEmpty, IsString, MinLength, IsEmail } from "class-validator";
import { Transform } from 'class-transformer';

export class LoginDto {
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
