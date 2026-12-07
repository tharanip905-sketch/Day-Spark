const express = require('express');
const { body } = require('express-validator');
const taskController = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', taskController.getTasks);
router.get('/stats', taskController.getStats);
router.post('/seed', taskController.seedDemoTasks);

router.post(
  '/',
  [
    body('title').trim().notEmpty().withMessage('Task title is required.'),
    body('priority')
      .optional()
      .isIn(['High', 'Medium', 'Low'])
      .withMessage('Priority must be High, Medium, or Low.'),
  ],
  taskController.createTask
);

router.put(
  '/:id',
  [
    body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty.'),
    body('priority')
      .optional()
      .isIn(['High', 'Medium', 'Low'])
      .withMessage('Priority must be High, Medium, or Low.'),
  ],
  taskController.updateTask
);

router.patch('/:id/toggle', taskController.toggleTask);
router.delete('/:id', taskController.deleteTask);

module.exports = router;
