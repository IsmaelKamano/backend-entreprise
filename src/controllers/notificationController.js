const Notification = require('../models/notificationModel');
const Subscription = require('../models/subscriptionModel');
const webpush = require('web-push');
const asyncHandler = require('express-async-handler');

// Configure web-push
if (process.env.PUBLIC_VAPID_KEY && process.env.PRIVATE_VAPID_KEY) {
    webpush.setVapidDetails(
        'mailto:test@example.com',
        process.env.PUBLIC_VAPID_KEY,
        process.env.PRIVATE_VAPID_KEY
    );
}

// @desc    Subscribe to push notifications
// @route   POST /api/notifications/subscribe
// @access  Private
exports.subscribe = asyncHandler(async (req, res) => {
    const subscription = req.body;
    const userId = req.user.id; // Assumes auth middleware adds user to req

    if (!subscription || !subscription.endpoint) {
        res.status(400);
        throw new Error('Subscription object is missing or invalid');
    }

    // Check if subscription already exists
    const existing = await Subscription.findOne({ endpoint: subscription.endpoint });
    if (existing) {
        // Update userId if changed (e.g. different user logged in on same browser)
        if (existing.userId.toString() !== userId) {
            existing.userId = userId;
            await existing.save();
        }
        return res.status(200).json({ status: 'success', message: 'Subscription updated' });
    }

    await Subscription.create({
        userId,
        endpoint: subscription.endpoint,
        keys: subscription.keys
    });

    res.status(201).json({ status: 'success', message: 'Subscribed successfully' });
});

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
exports.getNotifications = asyncHandler(async (req, res) => {
    const notifications = await Notification.find({ userId: req.user.id })
        .sort({ createdAt: -1 })
        .limit(20); // Limit to last 20 notifications

    const unreadCount = await Notification.countDocuments({ userId: req.user.id, read: false });

    res.status(200).json({
        status: 'success',
        data: {
            notifications,
            unreadCount
        }
    });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
exports.markAsRead = asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
        res.status(404);
        throw new Error('Notification not found');
    }

    if (notification.userId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Not authorized');
    }

    notification.read = true;
    await notification.save();

    res.status(200).json({ status: 'success', data: notification });
});

// Helper to send notification (Socket + Push)
exports.sendNotification = async (userId, title, message, type = 'info', link = null, io) => {
    try {
        // 1. Save to DB
        const notification = await Notification.create({
            userId,
            title,
            message,
            type,
            link
        });

        // 2. Send via Socket.io
        if (io) {
            io.to(userId.toString()).emit('notification', notification);
        }

        // 3. Send via Web Push
        const subscriptions = await Subscription.find({ userId });
        const payload = JSON.stringify({ title, body: message, url: link });

        subscriptions.forEach(sub => {
            webpush.sendNotification({
                endpoint: sub.endpoint,
                keys: sub.keys
            }, payload).catch(err => {
                console.error('Error sending push notification', err);
                if (err.statusCode === 410 || err.statusCode === 404) {
                    // Subscription is invalid, delete it
                    Subscription.findByIdAndDelete(sub._id).exec();
                }
            });
        });

        return notification;
    } catch (error) {
        console.error('Error in sendNotification:', error);
    }
};
