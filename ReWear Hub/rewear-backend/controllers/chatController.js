import Message from '../models/Message.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

// ✅ Send Message (handles product linking too)
export const sendMessage = async (req, res) => {
  try {
    const { sender, receiver, content, product } = req.body;

    const message = new Message({
      sender,
      receiver,
      content,
      product: product || null,
      read: false,
    });

    let saved = await message.save();

    saved = await Message.findById(saved._id)
      .populate('sender', 'fullName avatar')
      .populate('receiver', 'fullName avatar')
      .populate('product', 'title price photos');

    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    console.error('sendMessage error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to send message',
      error: err.message,
    });
  }
};

// ✅ Get ALL messages between two users (ignore product)
export const getMessagesBetweenUsers = async (req, res) => {
  try {
    const { userId, companionId } = req.params;

    const query = {
      $or: [
        { sender: userId, receiver: companionId },
        { sender: companionId, receiver: userId },
      ],
    };

    const messages = await Message.find(query)
      .populate('sender', 'fullName _id avatar')
      .populate('receiver', 'fullName _id avatar')
      .populate({
        path: 'product',
        select: 'title price photos',
      })
      .sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (err) {
    console.error('🔥 getMessagesBetweenUsers FAILED:', err);
    res.status(500).json({ message: 'Failed to get messages', error: err.message });
  }
};

// ✅ Only one chat head per user (latest message shown)
export const getUserChats = async (req, res) => {
  try {
    const { userId } = req.params;

    const chats = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }],
    })
      .populate('sender', 'fullName avatar')
      .populate('receiver', 'fullName avatar')
      .populate('product', 'title photos price')
      .sort({ createdAt: -1 });

    const uniqueChatsMap = new Map();

    for (let msg of chats) {
      const otherUser = msg.sender._id.toString() === userId ? msg.receiver : msg.sender;
      const key = otherUser._id.toString(); // 🛠 remove product from key

      if (!uniqueChatsMap.has(key)) {
        uniqueChatsMap.set(key, {
          companion: otherUser,
          product: msg.product || null,
          lastMessage: msg,
        });
      }
    }

    const uniqueChats = Array.from(uniqueChatsMap.values());
    res.status(200).json(uniqueChats);
  } catch (err) {
    console.error('getUserChats error:', err);
    res.status(500).json({ message: 'Failed to fetch chats', error: err.message });
  }
};

// ✅ Mark messages as read
export const markMessagesAsRead = async (req, res) => {
  try {
    const { userId, companionId, productId } = req.body;

    const filter = {
      sender: companionId,
      receiver: userId,
      read: false,
    };

    if (productId) {
      filter.product = productId;
    }

    const result = await Message.updateMany(filter, { $set: { read: true } });

    res.status(200).json({
      message: 'Messages marked as read',
      updated: result.modifiedCount,
    });
  } catch (err) {
    console.error('markMessagesAsRead error:', err);
    res.status(500).json({ message: 'Failed to mark messages as read', error: err.message });
  }
};

// ✅ Delete all messages between two users (chat head removal)
export const deleteChatWithUser = async (req, res) => {
  try {
    const { userId, companionId } = req.params;

    const query = {
      $or: [
        { sender: userId, receiver: companionId },
        { sender: companionId, receiver: userId },
      ],
    };

    const result = await Message.deleteMany(query);

    res.status(200).json({
      success: true,
      message: 'Chat deleted successfully',
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error('deleteChatWithUser error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete chat', error: err.message });
  }
};
