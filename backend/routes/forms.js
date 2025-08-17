const express = require('express');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const Form = require('../models/Form');
const FormResponse = require('../models/FormResponse');
const AirtableService = require('../services/airtableService');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

// Get all forms for authenticated user
router.get('/', requireAuth, async (req, res) => {
  try {
    const forms = await Form.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .select('-fields.conditionalLogic -userId');
    
    res.json({
      success: true,
      forms: forms.map(form => ({
        id: form._id,
        title: form.title,
        description: form.description,
        slug: form.slug,
        isPublished: form.isPublished,
        responseCount: form.responseCount,
        airtableBaseName: form.airtableBaseName,
        airtableTableName: form.airtableTableName,
        createdAt: form.createdAt,
        updatedAt: form.updatedAt,
        formUrl: form.formUrl
      }))
    });
  } catch (error) {
    console.error('Error fetching forms:', error);
    res.status(500).json({
      error: 'Failed to fetch forms',
      message: error.message
    });
  }
});

// Create new form
router.post('/', requireAuth, async (req, res) => {
  try {
    const {
      title,
      description,
      airtableBaseId,
      airtableTableId,
      airtableBaseName,
      airtableTableName,
      fields,
      settings
    } = req.body;

    // Validation
    if (!title || !airtableBaseId || !airtableTableId || !fields || !Array.isArray(fields)) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'title, airtableBaseId, airtableTableId, and fields array are required'
      });
    }

    // Validate fields structure
    for (let i = 0; i < fields.length; i++) {
      const field = fields[i];
      if (!field.id || !field.airtableFieldId || !field.name || !field.type) {
        return res.status(400).json({
          error: 'Invalid field structure',
          message: `Field at index ${i} is missing required properties`
        });
      }
    }

    // Create form
    const form = new Form({
      title,
      description: description || '',
      userId: req.user._id,
      airtableBaseId,
      airtableTableId,
      airtableBaseName: airtableBaseName || 'Unknown Base',
      airtableTableName: airtableTableName || 'Unknown Table',
      fields: fields.map((field, index) => ({
        id: field.id || uuidv4(),
        airtableFieldId: field.airtableFieldId,
        name: field.name,
        label: field.label || field.name,
        type: field.type,
        required: field.required || false,
        options: field.options || [],
        conditionalLogic: field.conditionalLogic || {
          enabled: false,
          showWhen: 'all',
          rules: []
        },
        order: field.order !== undefined ? field.order : index
      })),
      settings: {
        allowMultipleSubmissions: settings?.allowMultipleSubmissions !== false,
        requireAuth: settings?.requireAuth || false,
        submitButtonText: settings?.submitButtonText || 'Submit',
        successMessage: settings?.successMessage || 'Thank you for your submission!'
      }
    });

    await form.save();

    res.status(201).json({
      success: true,
      form: {
        id: form._id,
        title: form.title,
        description: form.description,
        slug: form.slug,
        isPublished: form.isPublished,
        formUrl: form.formUrl,
        createdAt: form.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating form:', error);
    res.status(500).json({
      error: 'Failed to create form',
      message: error.message
    });
  }
});

// Get specific form by ID (for editing)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({
        error: 'Form not found',
        message: 'Form does not exist or you do not have permission to view it'
      });
    }

    res.json({
      success: true,
      form
    });

  } catch (error) {
    console.error('Error fetching form:', error);
    res.status(500).json({
      error: 'Failed to fetch form',
      message: error.message
    });
  }
});

// Get public form by slug (for form filling)
router.get('/public/:slug', optionalAuth, async (req, res) => {
  try {
    const form = await Form.findOne({
      slug: req.params.slug,
      isPublished: true
    });

    if (!form) {
      return res.status(404).json({
        error: 'Form not found',
        message: 'Form does not exist or is not published'
      });
    }

    // Remove sensitive information
    const publicForm = {
      id: form._id,
      title: form.title,
      description: form.description,
      fields: form.fields.map(field => ({
        id: field.id,
        name: field.name,
        label: field.label,
        type: field.type,
        required: field.required,
        options: field.options,
        conditionalLogic: field.conditionalLogic,
        order: field.order
      })),
      settings: form.settings
    };

    res.json({
      success: true,
      form: publicForm
    });

  } catch (error) {
    console.error('Error fetching public form:', error);
    res.status(500).json({
      error: 'Failed to fetch form',
      message: error.message
    });
  }
});

// Update form
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({
        error: 'Form not found',
        message: 'Form does not exist or you do not have permission to edit it'
      });
    }

    const updates = req.body;
    const allowedUpdates = ['title', 'description', 'fields', 'isPublished', 'settings'];
    
    allowedUpdates.forEach(update => {
      if (updates[update] !== undefined) {
        form[update] = updates[update];
      }
    });

    await form.save();

    res.json({
      success: true,
      form: {
        id: form._id,
        title: form.title,
        description: form.description,
        slug: form.slug,
        isPublished: form.isPublished,
        formUrl: form.formUrl,
        updatedAt: form.updatedAt
      }
    });

  } catch (error) {
    console.error('Error updating form:', error);
    res.status(500).json({
      error: 'Failed to update form',
      message: error.message
    });
  }
});

// Delete form
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({
        error: 'Form not found',
        message: 'Form does not exist or you do not have permission to delete it'
      });
    }

    // Delete associated form responses
    await FormResponse.deleteMany({ formId: form._id });
    
    // Delete the form
    await Form.deleteOne({ _id: form._id });

    res.json({
      success: true,
      message: 'Form deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting form:', error);
    res.status(500).json({
      error: 'Failed to delete form',
      message: error.message
    });
  }
});

// Submit form response
router.post('/:slug/submit', optionalAuth, async (req, res) => {
  try {
    const { responses } = req.body;
    
    if (!responses || typeof responses !== 'object') {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'responses object is required'
      });
    }

    // Find the form
    const form = await Form.findOne({
      slug: req.params.slug,
      isPublished: true
    });

    if (!form) {
      return res.status(404).json({
        error: 'Form not found',
        message: 'Form does not exist or is not published'
      });
    }

    // Check if authentication is required
    if (form.settings.requireAuth && !req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: 'You must be logged in to submit this form'
      });
    }

    // Get form owner to access their Airtable token
    const formOwner = await require('../models/User').findById(form.userId);
    if (!formOwner) {
      return res.status(500).json({
        error: 'Form configuration error',
        message: 'Unable to process form submission'
      });
    }

    // Validate and transform responses
    const airtableFields = {};
    const validationErrors = [];

    form.fields.forEach(field => {
      const response = responses[field.id];
      
      // Check required fields
      if (field.required && (!response || (Array.isArray(response) && response.length === 0))) {
        validationErrors.push(`${field.label} is required`);
        return;
      }

      // Transform response to Airtable format
      if (response !== undefined && response !== null && response !== '') {
        airtableFields[field.airtableFieldId] = response;
      }
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        message: 'Please correct the following errors',
        errors: validationErrors
      });
    }

    // Create record in Airtable
    try {
      const airtableService = new AirtableService(formOwner.accessToken);
      const record = await airtableService.createRecord(
        form.airtableBaseId,
        form.airtableTableId,
        airtableFields
      );

      // Save form response to database
      const formResponse = new FormResponse({
        formId: form._id,
        airtableRecordId: record.id,
        responses,
        submitterInfo: {
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          submittedAt: new Date()
        },
        status: 'success'
      });

      await formResponse.save();

      // Increment form response count
      await form.incrementResponseCount();

      res.json({
        success: true,
        message: form.settings.successMessage,
        recordId: record.id,
        submissionId: formResponse._id
      });

    } catch (airtableError) {
      console.error('Airtable submission error:', airtableError);
      
      // Save failed response to database
      const formResponse = new FormResponse({
        formId: form._id,
        airtableRecordId: null,
        responses,
        submitterInfo: {
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          submittedAt: new Date()
        },
        status: 'failed',
        errorMessage: airtableError.message
      });

      await formResponse.save();

      res.status(500).json({
        error: 'Submission failed',
        message: 'Unable to save your response. Please try again.',
        submissionId: formResponse._id
      });
    }

  } catch (error) {
    console.error('Error submitting form:', error);
    res.status(500).json({
      error: 'Failed to submit form',
      message: error.message
    });
  }
});

// Get form responses (for form owner)
router.get('/:id/responses', requireAuth, async (req, res) => {
  try {
    const form = await Form.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!form) {
      return res.status(404).json({
        error: 'Form not found',
        message: 'Form does not exist or you do not have permission to view it'
      });
    }

    const { page = 1, limit = 20, status = 'all' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const filter = { formId: form._id };
    if (status !== 'all') {
      filter.status = status;
    }

    const responses = await FormResponse.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FormResponse.countDocuments(filter);

    res.json({
      success: true,
      responses,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });

  } catch (error) {
    console.error('Error fetching form responses:', error);
    res.status(500).json({
      error: 'Failed to fetch form responses',
      message: error.message
    });
  }
});

module.exports = router;
