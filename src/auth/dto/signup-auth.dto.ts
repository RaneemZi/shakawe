import { IsNotEmpty, IsString, MinLength, MaxLength, IsEmail } from "class-validator";

export class signupDto {
    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    firstname: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(3)
    @MaxLength(20)
    lastname: string;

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