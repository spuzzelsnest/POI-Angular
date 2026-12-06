import express from 'express';

import LogicController from '../controllers/logic.js';

const router = express.Router();

router.get('/api/c', LogicController.getCats);
router.get('/api/m', LogicController.getFootage);

export default router;
