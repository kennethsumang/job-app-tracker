import { Test, TestingModule } from '@nestjs/testing';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import type { UpdateStatusDto } from './dto/update-status.dto';
import { JobApplicationsController } from './job-applications.controller';
import { JobApplicationsService } from './job-applications.service';

describe('JobApplicationsController', () => {
  let controller: JobApplicationsController;

  const session = { user: { id: 'user-1' } } as UserSession;
  const cuidSession = { user: { id: 'user-cuid-01' } } as UserSession;

  const mockApplication = {
    id: 'app-1',
    userId: 'user-1',
    companyName: 'Acme Corp',
    companyWebsite: 'https://acme.example.com',
    positionTitle: 'Software Engineer',
    jobLocation: 'Remote',
    employmentType: 'FULL_TIME',
    workplaceType: 'REMOTE',
    salaryMin: 80000,
    salaryMax: 120000,
    salaryCurrency: 'USD',
    status: 'APPLIED',
    lastContactedAt: null,
    offerDeadline: null,
    rejectedAt: null,
    recruiterName: null,
    recruiterEmail: null,
    recruiterPhone: null,
    jobPostingUrl: null,
    coverLetterUrl: null,
    source: null,
    notes: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  };

  const mockService = {
    listApplications: jest.fn(),
    getApplication: jest.fn(),
    createApplication: jest.fn(),
    updateApplication: jest.fn(),
    updateStatus: jest.fn(),
    softDeleteApplication: jest.fn(),
    restoreApplication: jest.fn(),
    permanentDeleteApplication: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [JobApplicationsController],
      providers: [{ provide: JobApplicationsService, useValue: mockService }],
    }).compile();

    controller = module.get<JobApplicationsController>(JobApplicationsController);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // -------------------------------------------------------------------------
  // updateApplication
  // -------------------------------------------------------------------------
  describe('updateApplication', () => {
    it('should call service.updateApplication with userId, id, and dto', async () => {
      const dto = { notes: 'Updated notes', status: 'INTERVIEW' as const };
      mockService.updateApplication.mockResolvedValue({
        ...mockApplication,
        ...dto,
      });

      const result = await controller.updateApplication(session, 'app-1', dto);

      expect(mockService.updateApplication).toHaveBeenCalledWith('user-1', 'app-1', dto);
      expect(result).toMatchObject(dto);
    });

    it('should propagate NotFoundException from service', async () => {
      mockService.updateApplication.mockRejectedValue(new Error('Application not found'));

      await expect(controller.updateApplication(session, 'nonexistent', {})).rejects.toThrow('Application not found');
    });

    it('should accept a partial update with only status', async () => {
      const dto = { status: 'REJECTED' as const };
      mockService.updateApplication.mockResolvedValue({
        ...mockApplication,
        ...dto,
      });

      const result = await controller.updateApplication(session, 'app-1', dto);

      expect(mockService.updateApplication).toHaveBeenCalledWith('user-1', 'app-1', dto);
      expect(result.status).toBe('REJECTED');
    });
  });

  // -------------------------------------------------------------------------
  // updateStatus
  // -------------------------------------------------------------------------
  describe('updateStatus', () => {
    const mockApp = {
      id: 'app-cuid-01',
      userId: 'user-cuid-01',
      companyName: 'Acme Corp',
      positionTitle: 'Software Engineer',
      status: 'INTERVIEW',
      deletedAt: null,
    };

    it('should call service.updateStatus with the correct arguments', async () => {
      mockService.updateStatus.mockResolvedValue(mockApp);

      const dto: UpdateStatusDto = { status: 'INTERVIEW' };
      const result = await controller.updateStatus(cuidSession, 'app-cuid-01', dto);

      expect(mockService.updateStatus).toHaveBeenCalledWith('user-cuid-01', 'app-cuid-01', 'INTERVIEW', undefined);
      expect(result).toEqual(mockApp);
    });

    it('should propagate errors from the service', async () => {
      const notFoundError = new Error('Application not found');
      mockService.updateStatus.mockRejectedValue(notFoundError);

      const dto: UpdateStatusDto = { status: 'REJECTED' };
      await expect(controller.updateStatus(cuidSession, 'app-cuid-01', dto)).rejects.toThrow('Application not found');

      expect(mockService.updateStatus).toHaveBeenCalledWith('user-cuid-01', 'app-cuid-01', 'REJECTED', undefined);
    });

    it('should handle transition to ACCEPTED status', async () => {
      mockService.updateStatus.mockResolvedValue({ ...mockApp, status: 'ACCEPTED' });

      const dto: UpdateStatusDto = { status: 'ACCEPTED' };
      const result = await controller.updateStatus(cuidSession, 'app-cuid-01', dto);

      expect(mockService.updateStatus).toHaveBeenCalledWith('user-cuid-01', 'app-cuid-01', 'ACCEPTED', undefined);
      expect(result.status).toBe('ACCEPTED');
    });
  });

  // -------------------------------------------------------------------------
  // softDeleteApplication
  // -------------------------------------------------------------------------
  describe('softDeleteApplication', () => {
    it('should call service.softDeleteApplication with userId and id', async () => {
      const deletedApp = { ...mockApplication, deletedAt: new Date() };
      mockService.softDeleteApplication.mockResolvedValue(deletedApp);

      const result = await controller.softDeleteApplication(session, 'app-1');

      expect(mockService.softDeleteApplication).toHaveBeenCalledWith('user-1', 'app-1');
      expect(result.deletedAt).not.toBeNull();
    });

    it('should propagate NotFoundException from service', async () => {
      mockService.softDeleteApplication.mockRejectedValue(new Error('Application not found'));

      await expect(controller.softDeleteApplication(session, 'nonexistent')).rejects.toThrow('Application not found');
    });
  });

  // -------------------------------------------------------------------------
  // restoreApplication
  // -------------------------------------------------------------------------
  describe('restoreApplication', () => {
    it('should call service.restoreApplication with userId and id', async () => {
      mockService.restoreApplication.mockResolvedValue(mockApplication);

      const result = await controller.restoreApplication(session, 'app-1');

      expect(mockService.restoreApplication).toHaveBeenCalledWith('user-1', 'app-1');
      expect(result.deletedAt).toBeNull();
    });

    it('should propagate NotFoundException from service', async () => {
      mockService.restoreApplication.mockRejectedValue(new Error('Application not found'));

      await expect(controller.restoreApplication(session, 'nonexistent')).rejects.toThrow('Application not found');
    });
  });

  // -------------------------------------------------------------------------
  // permanentDeleteApplication
  // -------------------------------------------------------------------------
  describe('permanentDeleteApplication', () => {
    it('should call service.permanentDeleteApplication with userId and id', async () => {
      mockService.permanentDeleteApplication.mockResolvedValue(undefined);

      const result = await controller.permanentDeleteApplication(session, 'app-1');

      expect(mockService.permanentDeleteApplication).toHaveBeenCalledWith('user-1', 'app-1');
      expect(result).toBeUndefined();
    });

    it('should propagate NotFoundException from service', async () => {
      mockService.permanentDeleteApplication.mockRejectedValue(new Error('Application not found'));

      await expect(controller.permanentDeleteApplication(session, 'nonexistent')).rejects.toThrow(
        'Application not found',
      );
    });
  });
});
