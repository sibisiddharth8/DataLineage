import { Router } from 'express';
import { getFullGraphController, getAttributeLineageController, getImpactAnalysisController } from '../controllers/lineageController';
import { validateRequest } from '../middlewares/validateRequest';
import { getAttributeLineageSchema, getImpactAnalysisSchema } from '../schemas/lineageSchema';

const router = Router();

// GET /api/lineage/graph/full
router.get('/graph/full', getFullGraphController);

// GET /api/lineage/attribute/:id
router.get('/attribute/:id', validateRequest(getAttributeLineageSchema), getAttributeLineageController);

// GET /api/lineage/impact/:id
router.get('/impact/:id', validateRequest(getImpactAnalysisSchema), getImpactAnalysisController);

export default router;
