import { IsNotEmpty, IsString, MinLength, IsEmail } from "class-validator";

export class LoginDto {
    @IsString()
    @IsEmail()
    @IsNotEmpty()
    @MinLength(3)
    email: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    password: string;
}
