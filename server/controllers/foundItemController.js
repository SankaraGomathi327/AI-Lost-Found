const FoundItem = require('../models/FoundItem');
const { processUploadedFile } = require('../services/upload/uploadService');
const { runMatchingForFoundItem } = require('../services/matching/matchingEngine');
const Notification = require('../models/Notification');
const AuditLog = require('../models/AuditLog');

// @desc    Report Found Item
// @route   POST /api/found-items
exports.createFoundItem = async (req, res, next) => {
  try {
    const {
      title,
      category,
      description,
      dateFound,
      timeFound,
      location,
      latitude,
      longitude,
      locationDescription,
      color,
      brand,
      model,
      identifyingFeatures,
      condition,
      currentLocation,
      sensitiveQuestion,
      sensitiveAnswer,
    } = req.body;

    const images = [];
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const imgData = await processUploadedFile(file, req);
        images.push(imgData);
      }
    }

    const foundItem = await FoundItem.create({
      finderId: req.user._id,
      title,
      category,
      description,
      dateFound: new Date(dateFound),
      timeFound: timeFound || '',
      location,
      latitude: parseFloat(latitude || 0),
      longitude: parseFloat(longitude || 0),
      locationDescription: locationDescription || '',
      color: color || '',
      brand: brand || '',
      model: model || '',
      identifyingFeatures: identifyingFeatures || '',
      condition: condition || 'Good',
      currentLocation: currentLocation || 'With Finder',
      sensitiveDetails: {
        question: sensitiveQuestion || 'What unique identifying detail is on this item?',
        answer: sensitiveAnswer || '',
      },
      images,
      status: 'active',
    });

    await Notification.create({
      userId: req.user._id,
      type: 'ITEM_REPORTED',
      title: 'Found Item Report Created',
      message: `Your found report for "${foundItem.title}" has been created. AI engine is looking for potential owners...`,
      relatedId: foundItem._id,
      relatedModel: 'FoundItem',
    });

    const matches = await runMatchingForFoundItem(foundItem._id);

    res.status(201).json({
      success: true,
      message: 'Found item report created successfully',
      data: {
        item: foundItem,
        matchesFoundCount: matches.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Found Items
// @route   GET /api/found-items
exports.getFoundItems = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '12', 10);
    const skip = (page - 1) * limit;

    const query = {};
    query.status = req.query.status ? req.query.status : 'active';

    if (req.query.category && req.query.category !== 'All') {
      query.category = req.query.category;
    }

    if (req.query.color) {
      query.color = { $regex: req.query.color, $options: 'i' };
    }

    if (req.query.finderId) {
      query.finderId = req.query.finderId;
    }

    if (req.query.search) {
      query.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
        { location: { $regex: req.query.search, $options: 'i' } },
        { brand: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    let sort = { createdAt: -1 };
    if (req.query.sort === 'oldest') sort = { createdAt: 1 };

    const total = await FoundItem.countDocuments(query);
    const items = await FoundItem.find(query)
      .populate('finderId', 'name email phone')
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

// @desc    Get single Found Item by ID
// @route   GET /api/found-items/:id
exports.getFoundItemById = async (req, res, next) => {
  try {
    const item = await FoundItem.findById(req.params.id).populate('finderId', 'name email phone');
    if (!item) {
      return res.status(404).json({ success: false, message: 'Found item not found' });
    }
    res.status(200).json({ success: true, data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Update Found Item
// @route   PUT /api/found-items/:id
exports.updateFoundItem = async (req, res, next) => {
  try {
    let item = await FoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Found item not found' });
    }

    if (item.finderId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this item' });
    }

    item = await FoundItem.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });

    await runMatchingForFoundItem(item._id);

    res.status(200).json({ success: true, message: 'Found item updated successfully', data: item });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete Found Item
// @route   DELETE /api/found-items/:id
exports.deleteFoundItem = async (req, res, next) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Found item not found' });
    }

    if (item.finderId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    item.status = 'removed';
    await item.save();

    await AuditLog.create({
      actorId: req.user._id,
      action: 'DELETE_FOUND_ITEM',
      entityType: 'FoundItem',
      entityId: item._id,
    });

    res.status(200).json({ success: true, message: 'Found item deleted/removed' });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark Found Item Recovered
// @route   PUT /api/found-items/:id/recovered
exports.markRecovered = async (req, res, next) => {
  try {
    const item = await FoundItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Found item not found' });
    }

    if (item.finderId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    item.status = 'recovered';
    await item.save();

    res.status(200).json({ success: true, message: 'Item marked as recovered', data: item });
  } catch (err) {
    next(err);
  }
};
