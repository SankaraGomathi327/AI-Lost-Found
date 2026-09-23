const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const Notification = require('../models/Notification');

// @desc    Get user conversations
// @route   GET /api/conversations
exports.getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id })
      .populate('participants', 'name email phone')
      .populate('itemId')
      .populate('claimId')
      .sort({ lastMessageAt: -1 });

    res.status(200).json({ success: true, count: conversations.length, data: conversations });
  } catch (err) {
    next(err);
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/conversations/:id/messages
exports.getMessages = async (req, res, next) => {
  try {
    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (!conversation.participants.includes(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const messages = await Message.find({ conversationId: conversation._id })
      .populate('senderId', 'name email')
      .sort({ createdAt: 1 });

    // Mark unread messages as read
    await Message.updateMany(
      { conversationId: conversation._id, receiverId: req.user._id, read: false },
      { read: true }
    );

    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (err) {
    next(err);
  }
};

// @desc    Send Message
// @route   POST /api/conversations/:id/messages
exports.sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty' });
    }

    const conversation = await Conversation.findById(req.params.id);
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found' });
    }

    if (!conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const receiverId = conversation.participants.find((p) => p.toString() !== req.user._id.toString());

    const newMsg = await Message.create({
      conversationId: conversation._id,
      senderId: req.user._id,
      receiverId,
      message: message.trim(),
    });

    conversation.lastMessageAt = new Date();
    await conversation.save();

    if (receiverId) {
      await Notification.create({
        userId: receiverId,
        type: 'NEW_MESSAGE',
        title: 'New Message Received',
        message: `${req.user.name}: "${message.length > 40 ? message.substring(0, 40) + '...' : message}"`,
        relatedId: conversation._id,
        relatedModel: 'Conversation',
      });
    }

    const populatedMsg = await Message.findById(newMsg._id).populate('senderId', 'name email');

    res.status(201).json({ success: true, data: populatedMsg });
  } catch (err) {
    next(err);
  }
};
