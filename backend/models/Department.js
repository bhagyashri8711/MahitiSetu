const mongoose = require('mongoose');

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Department name is required'],
      unique: true,
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Department code is required (e.g., PWD, WRD, HFW)'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    ministry: {
      type: String,
      required: true,
      trim: true,
    },
    headOfficer: {
      name: String,
      designation: String,
      email: String,
      phone: String,
    },
    annualBudget: {
      type: Number,
      default: 0,
    },
    budgetSpent: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Department', departmentSchema);

