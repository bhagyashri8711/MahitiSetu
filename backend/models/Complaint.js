const mongoose = require('mongoose');

const evidenceMediaSchema = new mongoose.Schema({
  fileUrl: {
    type: String,
    required: true,
  },
  fileType: {
    type: String,
    enum: ['image', 'video', 'document'],
    default: 'image',
  },
  publicId: String,
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const statusUpdateLogSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true,
  },
  comment: {
    type: String,
    required: true,
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const complaintSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Associated project is required'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null, // Null if submitted as guest or anonymous
    },
    citizenContact: {
      name: { type: String, default: 'Anonymous Citizen' },
      email: String,
      phone: String,
      isAnonymous: { type: Boolean, default: false },
    },
    category: {
      type: String,
      enum: [
        'Ghost Work (Work Only on Paper)',
        'Substandard Material Used',
        'Severe Delay in Execution',
        'Fund Misappropriation Discrepancy',
        'Abandoned or Incomplete Work',
        'Deviation from Approved Sanction',
        'Public Safety Hazard',
        'Other',
      ],
      required: [true, 'Grievance category is required'],
    },
    subject: {
      type: String,
      required: [true, 'Complaint subject is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Detailed description of the discrepancy is required'],
    },
    locationGeo: {
      latitude: Number,
      longitude: Number,
      landmark: String,
      state: { type: String, default: 'Karnataka' },
      district: String,
    },
    evidence: [evidenceMediaSchema],
    status: {
      type: String,
      enum: [
        'Submitted',
        'Under Review',
        'Site Inspection Scheduled',
        'Under Investigation',
        'Clarification Requested',
        'Action Taken',
        'Resolved',
        'Rejected',
      ],
      default: 'Submitted',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    assignedOfficer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    investigationReport: {
      findings: String,
      actionTaken: String,
      reportDocumentUrl: String,
      resolutionDate: Date,
    },
    statusHistory: [statusUpdateLogSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Complaint', complaintSchema);

