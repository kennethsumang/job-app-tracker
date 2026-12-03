import { Module } from '@nestjs/common';
import { ApplicationNotesController } from './application-notes.controller';
import { ApplicationNotesService } from './application-notes.service';

@Module({
  controllers: [ApplicationNotesController],
  providers: [ApplicationNotesService],
})
export class ApplicationNotesModule {}
