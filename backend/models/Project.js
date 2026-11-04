const mongoose = require('mongoose');

const milestoneSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: String,
  targetDate: Date,
  actualCompletionDate: Date,
  progressPercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: 0,
  },
  fundDisbursed: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed', 'Delayed'],
    default: 'Pending',
  },
});

const documentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  documentType: {
    type: String,
    enum: ['Sanction Order', 'Tender Document', 'Audit Report', 'Utilization Certificate', 'Other'],
    default: 'Other',
  },
  fileUrl: {
    type: String,
    required: true,
  },
  publicId: String,
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const photoUpdateSchema = new mongoose.Schema({
  caption: String,
  imageUrl: {
    type: String,
    required: true,
  },
  publicId: String,
  takenAt: Date,
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  stage: String,
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const projectSchema = new mongoose.Schema(
  {
    projectCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    schemeName: {
      type: String,
      default: 'State Development Fund',
    },
    sanctionOrderNo: {
      type: String,
      required: true,
    },
    sanctionDate: {
      type: Date,
      required: true,
    },
    sanctionedBudget: {
      type: Number,
      required: true,
      min: 0,
    },
    allocatedBudget: {
      type: Number,
      default: 0,
    },
    spentBudget: {
      type: Number,
      default: 0,
    },
    startDate: {
      type: Date,
      required: true,
    },
    expectedCompletionDate: {
      type: Date,
      required: true,
    },
    actualCompletionDate: Date,
    status: {
      type: String,
      enum: ['Proposed', 'Approved', 'Tendering', 'In Progress', 'Delayed', 'Completed', 'Halted'],
      default: 'Approved',
    },
    overallProgress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    location: {
      state: { type: String, default: 'Maharashtra' },
      district: { type: String, required: true },
      taluka: String,
      villageOrCity: String,
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
      address: String,
    },
    contractor: {
      name: String,
      company: String,
      licenseNo: String,
      contactPhone: String,
      awardedAmount: Number,
    },
    nodalOfficer: {
      name: String,
      designation: String,
      email: String,
      phone: String,
    },
    milestones: [milestoneSchema],
    documents: [documentSchema],
    photoUpdates: [photoUpdateSchema],
  },
  {
    timestamps: true,
  }
);

// Search indexing for fast citizen querying
projectSchema.index({ title: 'text', description: 'text', projectCode: 'text', 'location.district': 1 });

module.exports = mongoose.model('Project', projectSchema);

