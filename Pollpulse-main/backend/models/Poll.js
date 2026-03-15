const mongoose = require('mongoose');

const pollOptionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, 'Option text is required'],
      trim: true,
      minlength: [1, 'Option text cannot be empty'],
      maxlength: [200, 'Option text must be at most 200 characters'],
    },
    votes: {
      type: Number,
      default: 0,
      min: [0, 'Votes cannot be negative'],
    },
  },
  { _id: true }
);

const pollSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, 'Question is required'],
      trim: true,
      minlength: [5, 'Question must be at least 5 characters'],
      maxlength: [300, 'Question must be at most 300 characters'],
    },
    options: {
      type: [pollOptionSchema],
      required: true,
      validate: [
        {
          validator: (options) => Array.isArray(options) && options.length >= 2,
          message: 'At least 2 options are required',
        },
      ],
    },
    voters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'createdBy is required'],
      index: true,
    },
    expiryDate: {
      type: Date,
      required: [true, 'expiryDate is required'],
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000),
      validate: {
        validator(value) {
          return value instanceof Date && value.getTime() > Date.now();
        },
        message: 'expiryDate must be a future date',
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

pollSchema.index({ expiryDate: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Poll', pollSchema);
