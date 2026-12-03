import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ApplicationNotesService } from './application-notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { NoteResponse } from './responses/note.response';
import type { ApplicationNote } from './types';

@ApiTags('Application Notes')
@Controller({ version: '1', path: 'applications' })
@ApiHeader({ name: 'X-Api-Version', required: true, description: 'API version' })
export class ApplicationNotesController {
  constructor(private readonly service: ApplicationNotesService) {}

  @Get(':id/notes')
  @ApiOperation({ summary: 'List notes for a job application (newest first)' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Notes returned.', type: NoteResponse, isArray: true })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async getApplicationNotes(@Session() session: UserSession, @Param('id') id: string): Promise<ApplicationNote[]> {
    return this.service.getApplicationNotes(session.user.id, id);
  }

  @Post(':id/notes')
  @ApiOperation({ summary: 'Create a note for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiResponse({ status: 201, description: 'Note created.', type: NoteResponse })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Application not found or does not belong to the user.' })
  async createNote(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Body() dto: CreateNoteDto,
  ): Promise<ApplicationNote> {
    return this.service.createNote(session.user.id, id, dto);
  }

  @Patch(':id/notes/:noteId')
  @ApiOperation({ summary: 'Update a note for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiParam({ name: 'noteId', description: 'Note ID (cuid2)' })
  @ApiResponse({ status: 200, description: 'Note updated.', type: NoteResponse })
  @ApiResponse({ status: 400, description: 'Validation error.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Note not found or does not belong to the user.' })
  async updateNote(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Param('noteId') noteId: string,
    @Body() dto: UpdateNoteDto,
  ): Promise<ApplicationNote> {
    return this.service.updateNote(session.user.id, id, noteId, dto);
  }

  @Delete(':id/notes/:noteId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a note for a job application' })
  @ApiParam({ name: 'id', description: 'Application ID (cuid2)' })
  @ApiParam({ name: 'noteId', description: 'Note ID (cuid2)' })
  @ApiResponse({ status: 204, description: 'Note deleted.' })
  @ApiResponse({ status: 401, description: 'Unauthorized.' })
  @ApiResponse({ status: 404, description: 'Note not found or does not belong to the user.' })
  async deleteNote(
    @Session() session: UserSession,
    @Param('id') id: string,
    @Param('noteId') noteId: string,
  ): Promise<void> {
    await this.service.deleteNote(session.user.id, id, noteId);
  }
}
