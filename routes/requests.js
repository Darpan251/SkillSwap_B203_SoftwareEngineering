const express = require('express');
const router = express.Router();
const Request = require('../models/Request');
const User = require('../models/User');

function ensureAuth(req, res, next) {
    if (req.session.user) return next();
    res.redirect('/login');
}

// Get all requests for user
router.get('/', ensureAuth, async (req, res) => {
    try {
        const incoming = await Request.find({ receiver: req.session.user.id })
            .populate('sender', 'name email contactInfo').sort({createdAt: -1});
        const outgoing = await Request.find({ sender: req.session.user.id })
            .populate('receiver', 'name email contactInfo').sort({createdAt: -1});

        res.render('requests', { title: 'Skill Requests', incoming, outgoing, user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Create new request
router.post('/new', ensureAuth, async (req, res) => {
    try {
        const { receiverId, skillRequested, skillOffered, message } = req.body;
        
        // Prevent self requests
        if(receiverId === req.session.user.id) {
            return res.status(400).send('Cannot send request to yourself');
        }

        const newReq = new Request({
            sender: req.session.user.id,
            receiver: receiverId,
            skillRequested,
            skillOffered,
            message
        });

        await newReq.save();
        res.redirect('/requests');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Update request status (Accept/Decline/Cancel)
router.post('/update/:id', ensureAuth, async (req, res) => {
    try {
        const { status } = req.body;
        const request = await Request.findById(req.params.id);

        if (!request) return res.status(404).send('Request not found');

        // Verify permission: Receiver can Accept/Decline. Sender can Cancel.
        if (['Accepted', 'Declined'].includes(status) && request.receiver.toString() !== req.session.user.id) {
            return res.status(403).send('Unauthorized');
        }
        if (status === 'Cancelled' && request.sender.toString() !== req.session.user.id) {
            return res.status(403).send('Unauthorized');
        }

        request.status = status;
        request.updatedAt = Date.now();
        await request.save();

        res.redirect('/requests');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
