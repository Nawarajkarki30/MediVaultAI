// backend/src/controllers/intelligence.controller.ts
// MediVault AI — Document Intelligence REST API Controller

import { Request, Response, NextFunction } from 'express';
import { intelligenceService } from '../services/intelligence/intelligence.service';
import { intelligenceRepository } from '../services/intelligence/intelligence.repository';
import { getClientIp } from '../middleware/rateLimiter';
import { AppError } from '../utils/appError';

export class IntelligenceController {
  /**
   * POST /api/vault/:documentId/intelligence
   * Triggers local document extraction.
   */
  async requestExtraction(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const documentId = req.params.documentId as string;
      const userId = req.user!.id;
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'] as string | undefined;

      const job = await intelligenceService.requestExtraction(documentId, userId, {
        ipAddress,
        userAgent,
      });

      res.status(202).json({
        success: true,
        message: 'Document intelligence processing queued successfully.',
        data: {
          jobId: job.id,
          documentId: job.documentId,
          status: job.status,
          engine: job.engine,
          createdAt: job.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/vault/:documentId/intelligence
   * Fetches latest extraction results with patient revisions applied.
   */
  async getIntelligenceResult(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const documentId = req.params.documentId as string;
      const userId = req.user!.id;

      const result = await intelligenceService.getIntelligenceResult(documentId, userId);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * GET /api/vault/:documentId/intelligence/jobs/:jobId
   * Polling status of a specific processing job.
   */
  async getJobStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const documentId = req.params.documentId as string;
      const jobId = req.params.jobId as string;
      const userId = req.user!.id;

      const job = await intelligenceRepository.findJobById(jobId);
      if (!job || job.documentId !== documentId || (job as any).document?.ownerId !== userId) {
        throw new AppError('Job not found or access denied', 404, 'NOT_FOUND');
      }

      res.status(200).json({
        success: true,
        data: {
          id: job.id,
          documentId: job.documentId,
          status: job.status,
          engine: job.engine,
          errorMessage: job.errorMessage,
          startedAt: job.startedAt,
          completedAt: job.completedAt,
          createdAt: job.createdAt,
        },
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * POST /api/vault/:documentId/intelligence/cancel
   * Cancels a queued or in-progress extraction job.
   */
  async cancelJob(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const documentId = req.params.documentId as string;
      const userId = req.user!.id;
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'] as string | undefined;

      await intelligenceService.cancelJob(documentId, userId, { ipAddress, userAgent });

      res.status(200).json({
        success: true,
        message: 'Extraction job cancelled successfully.',
      });
    } catch (err) {
      next(err);
    }
  }

  /**
   * PATCH /api/vault/:documentId/intelligence/review
   * Saves patient review corrections with optimistic concurrency control.
   */
  async submitReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const documentId = req.params.documentId as string;
      const userId = req.user!.id;
      const ipAddress = getClientIp(req);
      const userAgent = req.headers['user-agent'] as string | undefined;

      const { expectedRevisionNumber, corrections, summary } = req.body;

      if (typeof expectedRevisionNumber !== 'number') {
        throw new AppError('Missing or invalid expectedRevisionNumber', 400, 'VALIDATION_ERROR');
      }

      if (!corrections || typeof corrections !== 'object') {
        throw new AppError('Missing corrections payload', 400, 'VALIDATION_ERROR');
      }

      const outcome = await intelligenceService.submitReview(documentId, userId, {
        expectedRevisionNumber,
        corrections,
        summary,
        ipAddress,
        userAgent,
      });

      res.status(200).json({
        success: true,
        message: 'Patient corrections saved successfully.',
        data: outcome,
      });
    } catch (err) {
      next(err);
    }
  }
}

export const intelligenceController = new IntelligenceController();
