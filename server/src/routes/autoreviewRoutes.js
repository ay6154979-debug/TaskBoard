import { Router } from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import {
  createWebhook,
  deleteWebhook,
  executeAgentPipeline,
  getDashboardOverview,
  getRepositoryDetails,
  getSettings,
  importGithubRepository,
  listAblations,
  listEvaluations,
  listRepositories,
  listReviews,
  listWebhooks,
  retryWebhookDelivery,
  runAblationExperiment,
  runEvaluationSuite,
  updateFindingStatus,
  updateSettings,
  updateWebhook,
} from '../controllers/autoreviewController.js';

const router = Router();
router.use(requireAuth);

// Dashboard
router.get('/dashboard', getDashboardOverview);

// Reviews
router.get('/reviews', listReviews);
router.patch('/reviews/:id/findings/:findingId', updateFindingStatus);

// Repositories
router.get('/repositories', listRepositories);
router.post('/repositories/import', importGithubRepository);
router.get('/repositories/:id', getRepositoryDetails);

// Agent Pipeline
router.post('/pipeline/run', executeAgentPipeline);

// Evaluation
router.get('/evaluation', listEvaluations);
router.post('/evaluation/run', runEvaluationSuite);

// Ablation Studies
router.get('/ablation', listAblations);
router.post('/ablation/run', runAblationExperiment);

// Settings
router.get('/settings', getSettings);
router.put('/settings', updateSettings);

// Webhooks
router.get('/webhooks', listWebhooks);
router.post('/webhooks', createWebhook);
router.put('/webhooks/:id', updateWebhook);
router.delete('/webhooks/:id', deleteWebhook);
router.post('/webhooks/:id/retry', retryWebhookDelivery);

export default router;
