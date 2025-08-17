const axios = require('axios');

class AirtableService {
  constructor(accessToken) {
    this.accessToken = accessToken;
    this.baseURL = 'https://api.airtable.com/v0';
    this.metaURL = 'https://api.airtable.com/v0/meta';
  }

  // Get user's bases
  async getBases() {
    try {
      const response = await axios.get(`${this.metaURL}/bases`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data.bases;
    } catch (error) {
      console.error('Error fetching bases:', error.response?.data || error.message);
      throw new Error(`Failed to fetch bases: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Get tables from a specific base
  async getTables(baseId) {
    try {
      const response = await axios.get(`${this.metaURL}/bases/${baseId}/tables`, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data.tables;
    } catch (error) {
      console.error('Error fetching tables:', error.response?.data || error.message);
      throw new Error(`Failed to fetch tables: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Get fields from a specific table
  async getFields(baseId, tableId) {
    try {
      const tables = await this.getTables(baseId);
      const table = tables.find(t => t.id === tableId);
      
      if (!table) {
        throw new Error('Table not found');
      }

      // Filter only supported field types
      const supportedTypes = ['singleLineText', 'multilineText', 'singleSelect', 'multipleSelect', 'attachment'];
      const supportedFields = table.fields.filter(field => supportedTypes.includes(field.type));

      return supportedFields.map(field => ({
        id: field.id,
        name: field.name,
        type: field.type,
        options: field.options || {}
      }));
    } catch (error) {
      console.error('Error fetching fields:', error.response?.data || error.message);
      throw new Error(`Failed to fetch fields: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Create a record in Airtable
  async createRecord(baseId, tableId, fields) {
    try {
      // Transform fields to match Airtable format
      const transformedFields = {};
      
      Object.keys(fields).forEach(fieldId => {
        const value = fields[fieldId];
        
        // Handle different field types
        if (Array.isArray(value)) {
          // For multiple select or attachment fields
          transformedFields[fieldId] = value;
        } else if (typeof value === 'object' && value !== null) {
          // For attachment fields with file objects
          transformedFields[fieldId] = value;
        } else {
          // For text and single select fields
          transformedFields[fieldId] = value;
        }
      });

      const payload = {
        fields: transformedFields
      };

      const response = await axios.post(`${this.baseURL}/${baseId}/${tableId}`, payload, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error creating record:', error.response?.data || error.message);
      throw new Error(`Failed to create record: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Get records from a table (for testing/validation)
  async getRecords(baseId, tableId, options = {}) {
    try {
      const params = new URLSearchParams();
      
      if (options.maxRecords) params.append('maxRecords', options.maxRecords);
      if (options.pageSize) params.append('pageSize', options.pageSize);
      if (options.sort) {
        options.sort.forEach(sort => {
          params.append('sort[0][field]', sort.field);
          params.append('sort[0][direction]', sort.direction);
        });
      }
      if (options.filterByFormula) params.append('filterByFormula', options.filterByFormula);

      const url = `${this.baseURL}/${baseId}/${tableId}${params.toString() ? '?' + params.toString() : ''}`;
      
      const response = await axios.get(url, {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error fetching records:', error.response?.data || error.message);
      throw new Error(`Failed to fetch records: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  // Upload attachment to Airtable
  async uploadAttachment(file) {
    try {
      // Note: Airtable doesn't have a direct file upload API
      // Files need to be uploaded to a third-party service first (like AWS S3, Cloudinary, etc.)
      // and then the URL is stored in Airtable
      // For this implementation, we'll assume files are already uploaded elsewhere
      
      return {
        url: file.url,
        filename: file.filename,
        type: file.type,
        size: file.size
      };
    } catch (error) {
      console.error('Error uploading attachment:', error);
      throw new Error(`Failed to upload attachment: ${error.message}`);
    }
  }

  // Validate field value based on field type
  validateFieldValue(field, value) {
    switch (field.type) {
      case 'singleLineText':
      case 'multilineText':
        return typeof value === 'string';
      
      case 'singleSelect':
        return typeof value === 'string' && 
               field.options?.choices?.some(choice => choice.name === value);
      
      case 'multipleSelect':
        return Array.isArray(value) && 
               value.every(v => field.options?.choices?.some(choice => choice.name === v));
      
      case 'attachment':
        return Array.isArray(value) && 
               value.every(v => v.url && v.filename);
      
      default:
        return true;
    }
  }

  // Get field mapping for form submission
  getFieldMapping(formFields, airtableFields) {
    const mapping = {};
    
    formFields.forEach(formField => {
      const airtableField = airtableFields.find(af => af.id === formField.airtableFieldId);
      if (airtableField) {
        mapping[formField.id] = {
          airtableFieldId: formField.airtableFieldId,
          airtableFieldName: airtableField.name,
          type: airtableField.type,
          formFieldName: formField.name
        };
      }
    });

    return mapping;
  }
}

module.exports = AirtableService;
