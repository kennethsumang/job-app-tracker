import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

/** Request body for `DELETE /users/me`: re-authenticates the user. */
export class DeleteUserDto {
  @ApiProperty({ description: 'Current account password for re-authentication' })
  @IsString()
  @IsNotEmpty()
  password: string;
}
