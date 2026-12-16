import { Router } from 'express';
import { healthRoutes } from './health.routes';
import { authRouter } from './auth.routes';
import vaultRouter from './vault.routes';
import familySharingRouter from './familySharing.routes';

const router = Router();

// System health verification route
router.use('/health', healthRoutes);

// Authentication & Identity routes (Phase 2A)
router.use('/auth', authRouter);

// Medical Vault routes (Phase 2C.3)
router.use('/vault', vaultRouter);

// Family Sharing routes (Phase 3 — Screen 04 Checkpoint 3)
router.use('/sharing', familySharingRouter);
router.use('/patient/sharing', familySharingRouter);
router.use('/v1/sharing', familySharingRouter);
router.use('/v1/patient/sharing', familySharingRouter);

export const apiRouter = router;
