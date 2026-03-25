const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// Register POST
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, offeredSkillName, requestedSkillName } = req.body;
        const exists = await User.findOne({ email });
        if (exists) {
            return res.status(400).send('Email already in use.');
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        let offeredSkills = [];
        if (offeredSkillName) {
            const levels = typeof req.body.offeredSkillLevel === 'string' ? [req.body.offeredSkillLevel] : req.body.offeredSkillLevel;
            const names = typeof offeredSkillName === 'string' ? [offeredSkillName] : offeredSkillName;
            
            for(let i=0; i<names.length; i++){
                if(names[i].trim() !== '') {
                    offeredSkills.push({ name: names[i], level: levels ? levels[i] || 'Beginner' : 'Beginner' });
                }
            }
        }

        let requestedSkills = [];
        if (requestedSkillName) {
            const levels = typeof req.body.requestedSkillLevel === 'string' ? [req.body.requestedSkillLevel] : req.body.requestedSkillLevel;
            const names = typeof requestedSkillName === 'string' ? [requestedSkillName] : requestedSkillName;
            
            for(let i=0; i<names.length; i++){
                if(names[i].trim() !== '') {
                    requestedSkills.push({ name: names[i], level: levels ? levels[i] || 'Beginner' : 'Beginner' });
                }
            }
        }

        const user = new User({
            name,
            email,
            password: hashedPassword,
            offeredSkills,
            requestedSkills
        });

        await user.save();
        req.session.user = { id: user._id, name: user.name, email: user.email };
        res.redirect('/dashboard');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
});

// Login POST
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user || !(await bcrypt.compare(password, user.password))) {
             return res.status(401).send('Invalid credentials');
        }

        req.session.user = { id: user._id, name: user.name, email: user.email };
        res.redirect('/dashboard');
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Logout GET
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/');
    });
});

module.exports = router;
