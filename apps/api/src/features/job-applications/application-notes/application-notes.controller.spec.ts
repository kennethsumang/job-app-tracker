import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import { ApplicationNotesController } from './application-notes.controller';
import { ApplicationNotesService } from './application-notes.service';
import type { CreateNoteDto } from './dto/create-note.dto';
import type { UpdateNoteDto } from './dto/update-note.dto';
import type { ApplicationNote } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
const mockSession = { user: { id: mockUserId } } as UserSession;
const mockApplicationId = 'app-cuid-01';
const mockNoteId = 'note-cuid-01';

function makeMockNote(overrides: Partial<ApplicationNote> = {}): ApplicationNote {
  return {
    id: mockNoteId,
    applicationId: mockApplicationId,
    content: 'Recruiter said they will follow up next week',
    createdAt: new Date('2026-07-13T00:00:00.000Z'),
    updatedAt: new Date('2026-07-13T00:00:00.000Z'),
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('ApplicationNotesController', () => {
  let controller: ApplicationNotesController;

  const mockService = {
    getApplicationNotes: jest.fn(),
    createNote: jest.fn(),
    updateNote: jest.fn(),
    deleteNote: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApplicationNotesController],
      providers: [{ provide: ApplicationNotesService, useValue: mockService }],
    }).compile();

    controller = module.get<ApplicationNotesController>(ApplicationNotesController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // getApplicationNotes
  // -------------------------------------------------------------------------
  describe('getApplicationNotes', () => {
    it('should return notes for the application', async () => {
      const notes = [makeMockNote(), makeMockNote({ id: 'note-cuid-02' })];
      mockService.getApplicationNotes.mockResolvedValue(notes);

      const result = await controller.getApplicationNotes(mockSession, mockApplicationId);

      expect(mockService.getApplicationNotes).toHaveBeenCalledWith(mockUserId, mockApplicationId);
      expect(result).toEqual(notes);
    });

    it('should propagate errors from the service', async () => {
      mockService.getApplicationNotes.mockRejectedValue(new Error('Database error'));

      await expect(controller.getApplicationNotes(mockSession, mockApplicationId)).rejects.toThrow('Database error');
    });
  });

  // -------------------------------------------------------------------------
  // createNote
  // -------------------------------------------------------------------------
  describe('createNote', () => {
    it('should call service.createNote with correct arguments', async () => {
      const dto: CreateNoteDto = { content: 'Recruiter said they will follow up next week' };
      mockService.createNote.mockResolvedValue(makeMockNote());

      const result = await controller.createNote(mockSession, mockApplicationId, dto);

      expect(mockService.createNote).toHaveBeenCalledWith(mockUserId, mockApplicationId, dto);
      expect(result).toEqual(makeMockNote());
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.createNote.mockRejectedValue(new Error('Application not found'));

      await expect(controller.createNote(mockSession, 'non-existent-app', { content: 'x' })).rejects.toThrow(
        'Application not found',
      );
    });
  });

  // -------------------------------------------------------------------------
  // updateNote
  // -------------------------------------------------------------------------
  describe('updateNote', () => {
    it('should call service.updateNote with correct arguments', async () => {
      const dto: UpdateNoteDto = { content: 'Updated content' };
      const updated = makeMockNote({ content: 'Updated content' });
      mockService.updateNote.mockResolvedValue(updated);

      const result = await controller.updateNote(mockSession, mockApplicationId, mockNoteId, dto);

      expect(mockService.updateNote).toHaveBeenCalledWith(mockUserId, mockApplicationId, mockNoteId, dto);
      expect(result).toEqual(updated);
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.updateNote.mockRejectedValue(new Error('Note not found'));

      await expect(
        controller.updateNote(mockSession, mockApplicationId, 'non-existent-note', { content: 'x' }),
      ).rejects.toThrow('Note not found');
    });
  });

  // -------------------------------------------------------------------------
  // deleteNote
  // -------------------------------------------------------------------------
  describe('deleteNote', () => {
    it('should call service.deleteNote with correct arguments', async () => {
      mockService.deleteNote.mockResolvedValue(undefined);

      await controller.deleteNote(mockSession, mockApplicationId, mockNoteId);

      expect(mockService.deleteNote).toHaveBeenCalledWith(mockUserId, mockApplicationId, mockNoteId);
    });

    it('should propagate NotFoundException from the service', async () => {
      mockService.deleteNote.mockRejectedValue(new Error('Note not found'));

      await expect(controller.deleteNote(mockSession, mockApplicationId, 'non-existent-note')).rejects.toThrow(
        'Note not found',
      );
    });
  });
});
