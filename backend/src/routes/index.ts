import { Router } from 'express';
import { healthRoutes } from './health.routes';
import { authRouter } from './auth.routes';
import vaultRouter from './vault.routes';
import familySharingRouter from './familySharing.routes';
import patientProfileRouter from './patientProfile.routes';
import companionsRouter from './companions.routes';
import companionPortalRouter from './companionPortal.routes';
import adminRouter from './admin.routes';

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

// Patient Profile & Settings routes (Option 1 — Milestone B2)
router.use('/patient/profile', patientProfileRouter);
router.use('/v1/patient/profile', patientProfileRouter);

// Hospital Companions directory & patient bookings
router.use('/companions', companionsRouter);
router.use('/v1/companions', companionsRouter);

// Hospital Companion Portal routes (Role.COMPANION)
router.use('/companion', companionPortalRouter);
router.use('/v1/companion', companionPortalRouter);

// Zero-PHI Trust & Safety Admin routes (Role.ADMIN)
router.use('/admin', adminRouter);
router.use('/v1/admin', adminRouter);

export const apiRouter = router;
