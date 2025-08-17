const express = require('express');
const { requireAuth } = require('../middleware/auth');
const AirtableService = require('../services/airtableService');

const router = express.Router();

// All routes require authentication
router.use(requireAuth);

// Get user's Airtable bases
router.get('/bases', async (req, res) => {
  try {
    const airtableService = new AirtableService(req.user.accessToken);
    const bases = await airtableService.getBases();
    
    res.json({
      success: true,
      bases: bases.map(base => ({
        id: base.id,
        name: base.name,
        permissionLevel: base.permissionLevel
      }))
    });
  } catch (error) {
    console.error('Error fetching bases:', error);
    res.status(500).json({
      error: 'Failed to fetch bases',
      message: error.message
    });
  }
});

// Get tables from a specific base
router.get('/bases/:baseId/tables', async (req, res) => {
  try {
    const { baseId } = req.params;
    const airtableService = new AirtableService(req.user.accessToken);
    const tables = await airtableService.getTables(baseId);
    
    res.json({
      success: true,
      tables: tables.map(table => ({
        id: table.id,
        name: table.name,
        description: table.description,
        primaryFieldId: table.primaryFieldId
      }))
    });
  } catch (error) {
    console.error('Error fetching tables:', error);
    res.status(500).json({
      error: 'Failed to fetch tables',
      message: error.message
    });
  }
});

// Get fields from a specific table
router.get('/bases/:baseId/tables/:tableId/fields', async (req, res) => {
  try {
    const { baseId, tableId } = req.params;
    const airtableService = new AirtableService(req.user.accessToken);
    const fields = await airtableService.getFields(baseId, tableId);
    
    res.json({
      success: true,
      fields: fields.map(field => ({
        id: field.id,
        name: field.name,
        type: field.type,
        options: field.options,
        description: field.description
      }))
    });
  } catch (error) {
    console.error('Error fetching fields:', error);
    res.status(500).json({
      error: 'Failed to fetch fields',
      message: error.message
    });
  }
});

// Create a record in Airtable
router.post('/bases/:baseId/tables/:tableId/records', async (req, res) => {
  try {
    const { baseId, tableId } = req.params;
    const { fields } = req.body;
    
    if (!fields || typeof fields !== 'object') {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'Fields object is required'
      });
    }
    
    const airtableService = new AirtableService(req.user.accessToken);
    const record = await airtableService.createRecord(baseId, tableId, fields);
    
    res.json({
      success: true,
      record: {
        id: record.id,
        fields: record.fields,
        createdTime: record.createdTime
      }
    });
  } catch (error) {
    console.error('Error creating record:', error);
    res.status(500).json({
      error: 'Failed to create record',
      message: error.message
    });
  }
});

// Get records from a table (for testing/validation)
router.get('/bases/:baseId/tables/:tableId/records', async (req, res) => {
  try {
    const { baseId, tableId } = req.params;
    const { maxRecords = 10, pageSize, sort, filterByFormula } = req.query;
    
    const options = {
      maxRecords: parseInt(maxRecords),
      pageSize: pageSize ? parseInt(pageSize) : undefined,
      filterByFormula
    };
    
    if (sort) {
      try {
        options.sort = JSON.parse(sort);
      } catch (e) {
        // Ignore invalid sort parameter
      }
    }
    
    const airtableService = new AirtableService(req.user.accessToken);
    const data = await airtableService.getRecords(baseId, tableId, options);
    
    res.json({
      success: true,
      records: data.records.map(record => ({
        id: record.id,
        fields: record.fields,
        createdTime: record.createdTime
      })),
      offset: data.offset
    });
  } catch (error) {
    console.error('Error fetching records:', error);
    res.status(500).json({
      error: 'Failed to fetch records',
      message: error.message
    });
  }
});

// Validate field values
router.post('/validate-fields', async (req, res) => {
  try {
    const { baseId, tableId, fieldValues } = req.body;
    
    if (!baseId || !tableId || !fieldValues) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'baseId, tableId, and fieldValues are required'
      });
    }
    
    const airtableService = new AirtableService(req.user.accessToken);
    const fields = await airtableService.getFields(baseId, tableId);
    
    const validation = {};
    const errors = [];
    
    Object.keys(fieldValues).forEach(fieldId => {
      const field = fields.find(f => f.id === fieldId);
      const value = fieldValues[fieldId];
      
      if (field) {
        const isValid = airtableService.validateFieldValue(field, value);
        validation[fieldId] = {
          isValid,
          fieldName: field.name,
          fieldType: field.type,
          value
        };
        
        if (!isValid) {
          errors.push(`Invalid value for field ${field.name}`);
        }
      } else {
        validation[fieldId] = {
          isValid: false,
          error: 'Field not found'
        };
        errors.push(`Field ${fieldId} not found`);
      }
    });
    
    res.json({
      success: errors.length === 0,
      validation,
      errors
    });
  } catch (error) {
    console.error('Error validating fields:', error);
    res.status(500).json({
      error: 'Failed to validate fields',
      message: error.message
    });
  }
});

module.exports = router;
