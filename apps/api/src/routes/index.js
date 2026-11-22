import { Router } from 'express';
import healthCheck from './health-check.js';
import driveRouter from './drive.js';

const router = Router();

export default () => {
  router.get('/health', healthCheck);
  router.use(driveRouter);

  return router;
};