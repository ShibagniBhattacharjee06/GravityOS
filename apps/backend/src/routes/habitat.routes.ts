import { Router } from 'express';
import { HabitatController } from '../controllers/habitat.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router: Router = Router();

router.use(authenticateToken);

router.post('/', HabitatController.create);
router.post('/:id/versions', HabitatController.createVersion);
router.get('/mission/:missionId', HabitatController.getByMission);
router.get('/:id', HabitatController.getById);
router.get('/:id/versions', HabitatController.getVersionHistory);

export const habitatRoutes: Router = router;
