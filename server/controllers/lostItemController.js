const LostItem = require('../models/LostItem');
const { processUploadedFile } = require('../services/upload/uploadService');
const { runMatchingForLostItem } = require('../services/matching/matchingEngine');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Report Lost Item
// @route   POST /api/lost-items
exports.createLostItem = async (req, res, next) => {
  try {
    const {
      title,
      category,
      description,
      dateLost,
      timeLost,
      location,
      latitude,
      longitude,
      locationDescription,
      color,
      brand,
      model,
      identifyingFeatures,
      condition,
      reward,
    } = req.body;

    // Process image uploads if files exist
    const images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const imgData = await processUploadedFile(file, req);
        images.push(imgData);
      }
    }

    const lostItem = await LostItem.create({
      ownerId: req.user._id,
      title,
      category,
      description,
      dateLost: new Date(dateLost),
      timeLost: timeLost || '',
      location,
      latitude: parseFloat(latitude || 0),
      longitude: parseFloat(longitude || 0),
      locationDescription: locationDescription || '',
      color: color || '',
      brand: brand || '',
      model: model || '',
      identifyingFeatures: identifyingFeatures || '',
      condition: condition || 'Used',
      reward: parseFloat(reward || 0),
      images,
      status: 'active',
    });

    await Notification.create({
      userId: req.user._id,
      type: 'ITEM_REPORTED',
      title: 'Lost Item Report Created',
      message: `Your lost report for "${lostItem.title}" has been submitted. AI matching engine is analyzing candidate found items...`,
      relatedId: lostItem._id,
      relatedModel: 'LostItem',
    });

    // Run multi-signal AI matching engine asynchronously or synchronously
    const matches = await runMatchingForLostItem(lostItem._id);

    res.status(201).json({
      success: true,
      message: 'Lost item report created successfully',
      data: {
        item: lostItem,
        matchesFoundCount: matches.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Lost Items (with search, filter, sort, pagination)
// @route   GET /api/lost-items
exports.getLostItems = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '12', 10);
    const skip = (page - 1) * limit;

    const query = {};

    // Filter by status (default active for public)
    if (req.query.status) {
      query.status = req.query.status;
    } else {
      query.status = 'active';
    }

    // Category filter
    if (req.query.category && req.query.category !== 'All') {
      query.category = req.query.category;
    }

    // Color filter
    if (req.query.color) {
      query.color = { $regex: req.query.color, $options: 'i' };
    }

    // Brand filter
    if (req.query.brand) {
      query.brand = { $regex: req.query.brand, $options: 'i' };
    }

    // User filter (My Lost Items)
    if (req.query.ownerId) {
      query.ownerId = req.query.ownerId;
    }

    // Text search query
    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { location: { $regex: req.query.search, $options: 'i' } },
        { brand: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (req.query.sort === 'oldest') sort = { createdAt: 1 };
    if (req.query.sort === 'reward') sort = { reward: -1 };

    const total = await LostItem.countDocuments(query);
    const items = await LostItem.find(query)
      .populate('ownerId', 'name email phone')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      data: {
        items,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single Lost Item by ID
// @route   GET /api/lost-items/:id
exports.getLostItemById = async (req, res, next) => {
  try {
    const item = await LostItem.findById(req.params.id).populate('ownerId', 'name email phone');
    if (!item) {
      return res.status(404).json({ success: false, message: 'Lost item not found' });
    }
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Lost Item
// @route   PUT /api/lost-items/:id
exports.updateLostItem = async (req, res, next) => {
  try {
    let item = await LostItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Lost item not found' });
    }

    if (item.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this report' });
    }

    item = await LostItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    // Re-trigger matching engine after update
    await runMatchingForLostItem(item._id);

    res.status(200).json({ success: true, message: 'Lost item updated successfully', data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete Lost Item
// @route   DELETE /api/lost-items/:id
exports.deleteLostItem = async (req, res, next) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Lost item not found' });
    }

    if (item.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this report' });
    }

    item.status = 'removed';
    await item.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'DELETE_LOST_ITEM',
      entityType: 'LostItem',
      entityId: item._id,
    });

    res.status(200).json({ success: true, message: 'Lost item deleted/removed successfully' });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark Lost Item as Recovered
// @route   PUT /api/lost-items/:id/recovered
exports.markRecovered = async (req, res, next) => {
  try {
    const item = await LostItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Lost item not found' });
    }

    if (item.ownerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    item.status = 'recovered';
    await item.save();

    await Notification.create({
      userId: req.user._id,
      type: 'ITEM_RECOVERED',
      title: 'Item Recovered!',
      message: `Item "${item.title}" marked as successfully recovered. Congratulations!`,
      relatedId: item._id,
      relatedModel: 'LostItem',
    });

    res.status(200).json({ success: true, message: 'Item marked as recovered', data: item });
  } catch (err) {
    next(err);
  }
};
