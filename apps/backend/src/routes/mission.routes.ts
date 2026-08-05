import { Router } from 'express';
import { MissionController } from '../controllers/mission.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router: Router = Router();

router.use(authenticateToken);

router.post('/', MissionController.create);
router.get('/project/:projectId', MissionController.getByProject);
router.get('/:id', MissionController.getById);
router.put('/:id', MissionController.update);
router.delete('/:id', MissionController.delete);

export const missionRoutes: Router = router;
