const express = require('express');
const mongoose = require('mongoose');
const Poll = require('../models/Poll');
const auth = require('../middleware/authMiddleware');

const router = express.Router();
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create poll
router.post('/create', auth, async (req, res) => {
  try {
    const { question, options, expiryDate } = req.body;
    const normalizedQuestion = typeof question === 'string' ? question.trim() : '';
    if (!normalizedQuestion || !Array.isArray(options) || options.length < 2) {
      return res.status(400).json({ message: 'question and at least 2 options are required' });
    }

    const normalizedOptions = options
      .map((opt) => (typeof opt === 'string' ? { text: opt } : opt))
      .filter((opt) => opt && typeof opt.text === 'string' && opt.text.trim().length > 0);

    if (normalizedOptions.length < 2) {
      return res.status(400).json({ message: 'at least 2 valid options are required' });
    }

    let parsedExpiryDate;
    if (expiryDate !== undefined && expiryDate !== null && expiryDate !== '') {
      parsedExpiryDate = new Date(expiryDate);
      if (Number.isNaN(parsedExpiryDate.getTime()) || parsedExpiryDate <= new Date()) {
        return res.status(400).json({ message: 'expiryDate must be a valid future date' });
      }
    }

    const poll = new Poll({
      question: normalizedQuestion,
      options: normalizedOptions.map((opt) => ({ text: opt.text.trim() })),
      createdBy: req.user.id,
      ...(parsedExpiryDate ? { expiryDate: parsedExpiryDate } : {}),
    });

    await poll.save();
    res.status(201).json(poll);
  } catch (err) {
    console.error('Create poll error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all polls
router.get('/', async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 });
    res.json(polls);
  } catch (err) {
    console.error('Get polls error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single poll
router.get('/:id', async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid poll id' });
    }

    const poll = await Poll.findById(req.params.id);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }
    res.json(poll);
  } catch (err) {
    console.error('Get poll error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Vote
router.post('/vote/:id', auth, async (req, res) => {
  try {
    const { id: pollId } = req.params;
    const { optionId } = req.body;
    const userId = req.user.id;

    if (!isValidObjectId(pollId)) {
      return res.status(400).json({ message: 'Invalid poll id' });
    }

    if (!optionId || !isValidObjectId(optionId)) {
      return res.status(400).json({ message: 'optionId must be a valid id' });
    }

    const now = new Date();
    const updatedPoll = await Poll.findOneAndUpdate(
      {
        _id: pollId,
        expiryDate: { $gt: now },
        voters: { $ne: userId },
        'options._id': optionId,
      },
      {
        $inc: { 'options.$.votes': 1 },
        $addToSet: { voters: userId },
      },
      { new: true }
    );

    if (updatedPoll) {
      const io = req.app.get('io');
      if (io) {
        io.to(`poll:${pollId}`).emit('poll_updated', updatedPoll);
      }
      return res.json(updatedPoll);
    }

    const poll = await Poll.findById(pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }
    if (poll.expiryDate <= new Date()) {
      return res.status(400).json({ message: 'Poll has expired' });
    }

    const option = poll.options.id(optionId);
    if (!option) {
      return res.status(404).json({ message: 'Option not found' });
    }

    const hasVoted = poll.voters.some((voterId) => voterId.toString() === userId);
    if (hasVoted) {
      return res.status(409).json({ message: 'You have already voted on this poll' });
    }

    return res.status(500).json({ message: 'Unable to register vote' });
  } catch (err) {
    console.error('Vote error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});
module.exports = router;
