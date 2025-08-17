const mongoose = require('mongoose');

const formResponseSchema = new mongoose.Schema({
  formId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Form',
    required: true
  },
  airtableRecordId: {
    type: String,
    required: true
  },
  responses: {
    type: Object,
    required: true
  },
  submitterInfo: {
    ip: String,
    userAgent: String,
    submittedAt: {
      type: Date,
      default: Date.now
    }
  },
  status: {
    type: String,
    enum: ['success', 'failed', 'pending'],
    default: 'success'
  },
  errorMessage: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
formResponseSchema.index({ formId: 1 });
formResponseSchema.index({ airtableRecordId: 1 });
formResponseSchema.index({ 'submitterInfo.submittedAt': -1 });

module.exports = mongoose.model('FormResponse', formResponseSchema);
