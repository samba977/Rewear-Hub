// routes/chatRoutes.js

import express from 'express';
import {
  sendMessage,
  getMessagesBetweenUsers,
  getUserChats,
  markMessagesAsRead,
  deleteChatWithUser,
} from '../controllers/chatController.js';
import { requireSignIn } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/send', requireSignIn, sendMessage);
router.get('/:userId/:companionId', requireSignIn, getMessagesBetweenUsers);
router.get('/:userId', requireSignIn, getUserChats);
router.post('/mark-read', requireSignIn, markMessagesAsRead);
router.delete('/:userId/:companionId', requireSignIn, deleteChatWithUser);

export default router;
