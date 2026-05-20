import { ApiProperty } from '@nestjs/swagger';
import { IsInt } from 'class-validator';

export class UpdateItemQuantityDto {
  @ApiProperty({ description: 'New quantity', example: 2, minimum: 1 })
  @IsInt()
  quantity!: number;
}
