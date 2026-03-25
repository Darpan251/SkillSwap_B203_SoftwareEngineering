const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Middleware to ensure authentication
function ensureAuth(req, res, next) {
    if (req.session.user) {
        return next();
    }
    res.redirect('/login');
}

// Browse/Search Page
router.get('/browse', ensureAuth, async (req, res) => {
    try {
        const query = req.query.skill || '';
        let filter = { _id: { $ne: req.session.user.id } };
        if (query) {
            filter = {
                ...filter,
                'offeredSkills.name': { $regex: query, $options: 'i' }
            };
        }
        
        const users = await User.find(filter);
        res.render('browse', { title: 'Browse Users', users, query, user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// User Profile Page (Public View)
router.get('/profile/:id', ensureAuth, async (req, res) => {
    try {
        const profileUser = await User.findById(req.params.id);
        if (!profileUser) return res.status(404).send('User not found');
        
        res.render('profile', { title: profileUser.name + ' - Profile', profileUser, user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Settings Page (Own User)
router.get('/settings', ensureAuth, async (req, res) => {
    try {
        const fullUser = await User.findById(req.session.user.id);
        res.render('settings', { title: 'Settings', fullUser, user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.post('/settings/update', ensureAuth, async (req, res) => {
    try {
        const { bio, contactInfo, name } = req.body;
        await User.findByIdAndUpdate(req.session.user.id, { bio, contactInfo, name });
        // Update session name if changed
        if(name) req.session.user.name = name;
        res.redirect('/users/settings');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Add/Edit Skills Page
router.get('/skills', ensureAuth, async (req, res) => {
    try {
        const fullUser = await User.findById(req.session.user.id);
        res.render('skills', { title: 'Manage Skills', fullUser, user: req.session.user });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.post('/skills/update', ensureAuth, async (req, res) => {
    try {
        const fullUser = await User.findById(req.session.user.id);

        let offeredSkills = [];
        if (req.body.offeredSkillName) {
            const levels = typeof req.body.offeredSkillLevel === 'string' ? [req.body.offeredSkillLevel] : req.body.offeredSkillLevel;
            const names = typeof req.body.offeredSkillName === 'string' ? [req.body.offeredSkillName] : req.body.offeredSkillName;
            for(let i=0; i<names.length; i++){
                if(names[i].trim() !== '') {
                    offeredSkills.push({ name: names[i], level: levels ? levels[i] || 'Beginner' : 'Beginner' });
                }
            }
        }

        let requestedSkills = [];
        if (req.body.requestedSkillName) {
            const levels = typeof req.body.requestedSkillLevel === 'string' ? [req.body.requestedSkillLevel] : req.body.requestedSkillLevel;
            const names = typeof req.body.requestedSkillName === 'string' ? [req.body.requestedSkillName] : req.body.requestedSkillName;
            for(let i=0; i<names.length; i++){
                if(names[i].trim() !== '') {
                    requestedSkills.push({ name: names[i], level: levels ? levels[i] || 'Beginner' : 'Beginner' });
                }
            }
        }

        fullUser.offeredSkills = offeredSkills;
        fullUser.requestedSkills = requestedSkills;
        await fullUser.save();
        
        res.redirect('/users/skills');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
