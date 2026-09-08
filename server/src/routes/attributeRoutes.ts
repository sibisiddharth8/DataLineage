import { Router } from 'express';
import { searchAttributesController } from '../controllers/attributeController';
import { validateRequest } from '../middlewares/validateRequest';
import { searchAttributesSchema } from '../schemas/attributeSchema';

const router = Router();

// GET /api/attributes/search?q=:name&page=1&limit=10
router.get('/search', validateRequest(searchAttributesSchema), searchAttributesController);

export default router;
