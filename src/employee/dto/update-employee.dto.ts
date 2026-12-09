import { PartialType } from '@nestjs/swagger';
import { signupDto } from '../../auth/dto/signup-auth.dto';

export class UpdateEmployeeDto extends PartialType(signupDto, {
    skipNullProperties: false,
}) {}
