import mongoose from 'mongoose';

export const JOB_TYPES = ['Internship', 'Full-Time', 'Contract'];
export const LOCATION_TYPES = ['Remote', 'Hybrid', 'On-Site'];
export const APPLICATION_SOURCES = [
  'LinkedIn',
  'Company Portal',
  'Referral',
  'Cold Email',
  'Campus',
  'Other',
];
export const APPLICATION_STATUSES = [
  'Saved',
  'Applied',
  'OA / Assignment',
  'Interview',
  'Offer',
  'Rejected',
  'Ghosted',
];

const stageHistorySchema = new mongoose.Schema(
  {
    stage: {
      type: String,
      enum: APPLICATION_STATUSES,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required.'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters.'],
    },
    roleTitle: {
      type: String,
      required: [true, 'Role title is required.'],
      trim: true,
      maxlength: [140, 'Role title cannot exceed 140 characters.'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: 'Job type must be Internship, Full-Time, or Contract.',
      },
      required: [true, 'Job type is required.'],
    },
    locationType: {
      type: String,
      enum: {
        values: LOCATION_TYPES,
        message: 'Location type must be Remote, Hybrid, or On-Site.',
      },
      required: [true, 'Location type is required.'],
    },
    compensation: {
      type: String,
      trim: true,
      default: '',
    },
    source: {
      type: String,
      enum: {
        values: APPLICATION_SOURCES,
        message: 'Invalid application source.',
      },
      required: [true, 'Application source is required.'],
    },
    referralContact: {
      name: { type: String, trim: true, default: '' },
      emailOrHandle: { type: String, trim: true, default: '' },
      referred: { type: Boolean, default: false },
      notes: { type: String, trim: true, default: '' },
    },
    status: {
      type: String,
      enum: {
        values: APPLICATION_STATUSES,
        message: 'Invalid application status.',
      },
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    followUpDate: {
      type: Date,
      index: true,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
    stageHistory: {
      type: [stageHistorySchema],
      default: undefined,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

applicationSchema.index({ userId: 1, appliedDate: -1 });
applicationSchema.index({ userId: 1, status: 1 });
applicationSchema.index({ userId: 1, followUpDate: 1 });

// Ensure stageHistory always starts with the initial status if omitted.
applicationSchema.pre('save', function initializeStageHistory(next) {
  if (this.isNew && (!this.stageHistory || this.stageHistory.length === 0)) {
    this.stageHistory = [
      {
        stage: this.status || 'Applied',
        changedAt: this.appliedDate || new Date(),
      },
    ];
  }
  next();
});

const Application = mongoose.model('Application', applicationSchema);

export default Application;
