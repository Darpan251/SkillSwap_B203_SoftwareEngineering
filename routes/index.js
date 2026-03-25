const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Need User model for dashboard

router.get('/', (req, res) => {
    if (req.session.user) {
        return res.redirect('/dashboard');
    }
    res.render('index', { title: 'SkillSwap - Swap Skills. Grow Together.' });
});

router.get('/dashboard', async (req, res) => {
    if (!req.session.user) return res.redirect('/login');
    try {
        const recommendedUsers = await User.find({ _id: { $ne: req.session.user.id } }).limit(2);
        res.render('dashboard', { title: 'Dashboard', user: req.session.user, recommendedUsers });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

router.get('/login', (req, res) => {
    if (req.session.user) return res.redirect('/dashboard');
    res.render('login', { title: 'Login' });
});

router.get('/register', (req, res) => {
    if (req.session.user) return res.redirect('/dashboard');
    res.render('register', { title: 'Register' });
});

module.exports = router;
