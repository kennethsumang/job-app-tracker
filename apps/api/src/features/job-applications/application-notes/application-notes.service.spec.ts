import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PgDialect } from 'drizzle-orm/pg-core';
import { DrizzleService } from '../../../db/drizzle.service';
import { applicationNotes, jobApplications } from '../../../db/schema';
import { ApplicationNotesService } from './application-notes.service';
import type { CreateNoteDto } from './dto/create-note.dto';
import type { UpdateNoteDto } from './dto/update-note.dto';
import type { ApplicationNote } from './types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const mockUserId = 'user-cuid-01';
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

describe('ApplicationNotesService', () => {
  let service: ApplicationNotesService;

  // -------------------------------------------------------------------------
  // getApplicationNotes
  // -------------------------------------------------------------------------
  describe('getApplicationNotes', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockOrderBy = jest.fn();

    beforeEach(async () => {
      jest.clearAllMocks();

      mockSelect.mockReturnValue({ from: mockFrom });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockWhere.mockReturnValue({ orderBy: mockOrderBy });

      const module: TestingModule = await Test.createTestingModule({
        providers: [ApplicationNotesService, { provide: DrizzleService, useValue: { db: { select: mockSelect } } }],
      }).compile();

      service = module.get<ApplicationNotesService>(ApplicationNotesService);
    });

    it('should return notes for a given application', async () => {
      const mockNotes = [makeMockNote(), makeMockNote({ id: 'note-cuid-02' })];
      mockOrderBy.mockResolvedValue(mockNotes);

      const result = await service.getApplicationNotes(mockUserId, mockApplicationId);

      expect(mockSelect).toHaveBeenCalled();
      expect(mockFrom).toHaveBeenCalledWith(applicationNotes);
      expect(mockInnerJoin).toHaveBeenCalledWith(jobApplications, expect.any(Object));
      expect(mockWhere).toHaveBeenCalled();
      expect(mockOrderBy).toHaveBeenCalled();
      expect(result).toEqual(mockNotes);
    });

    it('should return an empty array when no notes exist', async () => {
      mockOrderBy.mockResolvedValue([]);

      const result = await service.getApplicationNotes(mockUserId, mockApplicationId);

      expect(result).toEqual([]);
    });

    it('should exclude soft-deleted applications from the query', async () => {
      mockOrderBy.mockResolvedValue([]);

      await service.getApplicationNotes(mockUserId, mockApplicationId);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // createNote
  // -------------------------------------------------------------------------
  describe('createNote', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockWhere = jest.fn();
    const mockLimit = jest.fn();
    const mockInsert = jest.fn();
    const mockValues = jest.fn();
    const mockReturning = jest.fn();

    const validDto: CreateNoteDto = { content: 'Recruiter said they will follow up next week' };

    beforeEach(async () => {
      jest.clearAllMocks();

      // Default: application exists and belongs to the user
      mockLimit.mockResolvedValue([{ id: mockApplicationId }]);
      mockWhere.mockReturnValue({ limit: mockLimit });
      mockFrom.mockReturnValue({ where: mockWhere });
      mockSelect.mockReturnValue({ from: mockFrom });
      mockReturning.mockResolvedValue([makeMockNote()]);
      mockValues.mockReturnValue({ returning: mockReturning });
      mockInsert.mockReturnValue({ values: mockValues });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          ApplicationNotesService,
          { provide: DrizzleService, useValue: { db: { select: mockSelect, insert: mockInsert } } },
        ],
      }).compile();

      service = module.get<ApplicationNotesService>(ApplicationNotesService);
    });

    it('should verify application ownership and insert the note', async () => {
      const result = await service.createNote(mockUserId, mockApplicationId, validDto);

      expect(mockFrom).toHaveBeenCalledWith(jobApplications);
      expect(mockInsert).toHaveBeenCalledWith(applicationNotes);
      expect(mockValues).toHaveBeenCalledWith({
        applicationId: mockApplicationId,
        content: validDto.content,
      });
      expect(result).toEqual(makeMockNote());
    });

    it('should throw NotFoundException when application does not belong to user', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(service.createNote(mockUserId, 'non-existent-app', validDto)).rejects.toThrow(NotFoundException);
      expect(mockInsert).not.toHaveBeenCalled();
    });

    it('should exclude soft-deleted applications in ownership check', async () => {
      await service.createNote(mockUserId, mockApplicationId, validDto);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // updateNote
  // -------------------------------------------------------------------------
  describe('updateNote', () => {
    // Ownership verification (select + innerJoin)
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockLimit = jest.fn();

    // Update chain
    const mockUpdate = jest.fn();
    const mockSet = jest.fn();
    const mockUpdateWhere = jest.fn();
    const mockReturning = jest.fn();

    const updatedContent = 'Updated note content';

    beforeEach(async () => {
      jest.clearAllMocks();

      // Default: note exists, is not deleted, and belongs to the user
      mockLimit.mockResolvedValue([{ id: mockNoteId }]);
      mockWhere.mockReturnValue({ limit: mockLimit });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockSelect.mockReturnValue({ from: mockFrom });

      mockReturning.mockResolvedValue([makeMockNote({ content: updatedContent })]);
      mockUpdateWhere.mockReturnValue({ returning: mockReturning });
      mockSet.mockReturnValue({ where: mockUpdateWhere });
      mockUpdate.mockReturnValue({ set: mockSet });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          ApplicationNotesService,
          { provide: DrizzleService, useValue: { db: { select: mockSelect, update: mockUpdate } } },
        ],
      }).compile();

      service = module.get<ApplicationNotesService>(ApplicationNotesService);
    });

    it('should verify note ownership and update the note content', async () => {
      const dto: UpdateNoteDto = { content: updatedContent };

      const result = await service.updateNote(mockUserId, mockApplicationId, mockNoteId, dto);

      expect(mockFrom).toHaveBeenCalledWith(applicationNotes);
      expect(mockUpdate).toHaveBeenCalledWith(applicationNotes);
      expect(mockSet).toHaveBeenCalledWith(
        expect.objectContaining({ content: updatedContent, updatedAt: expect.any(Date) }),
      );
      expect(result).toEqual(makeMockNote({ content: updatedContent }));
    });

    it('should throw NotFoundException when note does not exist', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(
        service.updateNote(mockUserId, mockApplicationId, 'non-existent-note', { content: 'x' }),
      ).rejects.toThrow(NotFoundException);
      expect(mockUpdate).not.toHaveBeenCalled();
    });

    it('should not set content when the DTO omits it', async () => {
      await service.updateNote(mockUserId, mockApplicationId, mockNoteId, {});

      const setArg = mockSet.mock.calls[0][0];
      expect(setArg.content).toBeUndefined();
      expect(setArg.updatedAt).toEqual(expect.any(Date));
    });

    it('should exclude soft-deleted applications in ownership check', async () => {
      await service.updateNote(mockUserId, mockApplicationId, mockNoteId, { content: updatedContent });

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });

  // -------------------------------------------------------------------------
  // deleteNote
  // -------------------------------------------------------------------------
  describe('deleteNote', () => {
    const mockSelect = jest.fn();
    const mockFrom = jest.fn();
    const mockInnerJoin = jest.fn();
    const mockWhere = jest.fn();
    const mockLimit = jest.fn();

    const mockDelete = jest.fn();
    const mockDeleteWhere = jest.fn();

    beforeEach(async () => {
      jest.clearAllMocks();

      // Default: the note exists and belongs to the user
      mockLimit.mockResolvedValue([{ id: mockNoteId }]);
      mockWhere.mockReturnValue({ limit: mockLimit });
      mockInnerJoin.mockReturnValue({ where: mockWhere });
      mockFrom.mockReturnValue({ innerJoin: mockInnerJoin });
      mockSelect.mockReturnValue({ from: mockFrom });

      mockDeleteWhere.mockResolvedValue(undefined);
      mockDelete.mockReturnValue({ where: mockDeleteWhere });

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          ApplicationNotesService,
          { provide: DrizzleService, useValue: { db: { select: mockSelect, delete: mockDelete } } },
        ],
      }).compile();

      service = module.get<ApplicationNotesService>(ApplicationNotesService);
    });

    it('should hard-delete the note', async () => {
      await service.deleteNote(mockUserId, mockApplicationId, mockNoteId);

      expect(mockDelete).toHaveBeenCalledWith(applicationNotes);
      expect(mockDeleteWhere).toHaveBeenCalled();
    });

    it('should throw NotFoundException when note does not exist', async () => {
      mockLimit.mockResolvedValue([]);

      await expect(service.deleteNote(mockUserId, mockApplicationId, 'non-existent-note')).rejects.toThrow(
        NotFoundException,
      );
      expect(mockDelete).not.toHaveBeenCalled();
    });

    it('should exclude soft-deleted applications in ownership check', async () => {
      await service.deleteNote(mockUserId, mockApplicationId, mockNoteId);

      const dialect = new PgDialect();
      const { sql } = dialect.sqlToQuery(mockWhere.mock.calls[0][0]);
      expect(sql).toContain('"job_applications"."deleted_at" is null');
    });
  });
});
