const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    action: {
      type: String,
      required: true,
      enum: [
        'CREATE_PROJECT',
        'UPDATE_PROJECT_BUDGET',
        'UPDATE_MILESTONE',
        'DISBURSE_FUND',
        'SUBMIT_COMPLAINT',
        'UPDATE_COMPLAINT_STATUS',
        'RESOLVE_COMPLAINT',
        'UPLOAD_DOCUMENT',
      ],
    },
    entityType: {
      type: String,
      required: true,
      enum: ['Project', 'Complaint', 'FundAllocation', 'Department', 'User'],
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    changes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ipAddress: {
      type: String,
      default: '',
    },
    userAgent: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);

