import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";
import { Transform } from 'class-transformer';


export class CreateUserDto {
    @IsNotEmpty()
    @IsString()
    @IsEmail()
    @MinLength(3)
    @MaxLength(20)
    @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
    email: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    password: string;
}
