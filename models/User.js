const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
    name: { type: String, required: true },
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' }
});

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    bio: { type: String, default: 'Hi there! I am using SkillSwap.' },
    contactInfo: { type: String, default: '' },
    offeredSkills: [skillSchema],
    requestedSkills: [skillSchema],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
