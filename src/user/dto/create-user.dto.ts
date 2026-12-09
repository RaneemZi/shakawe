import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

export class CreateUserDto {
    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    @MaxLength(20)
    email: string;

    @IsNotEmpty()
    @IsString()
    @MinLength(3)
    password: string;
}
