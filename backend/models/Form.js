const mongoose = require('mongoose');

const conditionalRuleSchema = new mongoose.Schema({
  fieldId: {
    type: String,
    required: true
  },
  operator: {
    type: String,
    enum: ['equals', 'not_equals', 'contains', 'not_contains', 'greater_than', 'less_than'],
    required: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  }
});

const formFieldSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  airtableFieldId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  label: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelect', 'attachment'],
    required: true
  },
  required: {
    type: Boolean,
    default: false
  },
  options: {
    type: [String],
    default: []
  },
  conditionalLogic: {
    enabled: {
      type: Boolean,
      default: false
    },
    showWhen: {
      type: String,
      enum: ['all', 'any'],
      default: 'all'
    },
    rules: [conditionalRuleSchema]
  },
  order: {
    type: Number,
    required: true
  }
});

const formSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    default: '',
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  airtableBaseId: {
    type: String,
    required: true
  },
  airtableTableId: {
    type: String,
    required: true
  },
  airtableBaseName: {
    type: String,
    required: true
  },
  airtableTableName: {
    type: String,
    required: true
  },
  fields: [formFieldSchema],
  isPublished: {
    type: Boolean,
    default: false
  },
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  responseCount: {
    type: Number,
    default: 0
  },
  settings: {
    allowMultipleSubmissions: {
      type: Boolean,
      default: true
    },
    requireAuth: {
      type: Boolean,
      default: false
    },
    submitButtonText: {
      type: String,
      default: 'Submit'
    },
    successMessage: {
      type: String,
      default: 'Thank you for your submission!'
    }
  }
}, {
  timestamps: true
});

// Index for faster queries
formSchema.index({ userId: 1 });
formSchema.index({ slug: 1 });
formSchema.index({ isPublished: 1 });

// Generate unique slug before saving
formSchema.pre('save', async function(next) {
  if (this.isNew && !this.slug) {
    const baseSlug = this.title.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-');
    
    let slug = baseSlug;
    let counter = 1;
    
    while (await this.constructor.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }
    
    this.slug = slug;
  }
  next();
});

// Virtual for form URL
formSchema.virtual('formUrl').get(function() {
  return `/form/${this.slug}`;
});

// Method to increment response count
formSchema.methods.incrementResponseCount = function() {
  this.responseCount += 1;
  return this.save();
};

module.exports = mongoose.model('Form', formSchema);
