const mongoose = require('mongoose');

const fundAllocationSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true,
    },
    financialYear: {
      type: String,
      required: [true, 'Financial Year is required (e.g. 2025-2026)'],
      trim: true,
    },
    installmentNumber: {
      type: Number,
      default: 1,
    },
    sanctionedAmount: {
      type: Number,
      required: true,
    },
    releasedAmount: {
      type: Number,
      required: true,
    },
    releaseDate: {
      type: Date,
      default: Date.now,
    },
    referenceOrderNo: {
      type: String,
      required: true,
    },
    utilizationCertificateSubmitted: {
      type: Boolean,
      default: false,
    },
    utilizationCertificateUrl: {
      type: String,
      default: '',
    },
    remarks: String,
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('FundAllocation', fundAllocationSchema);

