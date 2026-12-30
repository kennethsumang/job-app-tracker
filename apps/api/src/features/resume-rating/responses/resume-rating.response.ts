import { ApiProperty } from '@nestjs/swagger';

export class RateResumeResponse {
  @ApiProperty({
    example: 8.4,
    minimum: 1,
    maximum: 10,
    description: 'Resume rating from 1.0 to 10.0 with one decimal place',
  })
  rating!: number;

  @ApiProperty({
    example: 'Clear structure and relevant technical experience. Adding quantified achievements would strengthen it.',
    description: 'Concise Markdown feedback explaining the rating',
  })
  feedback!: string;
}
