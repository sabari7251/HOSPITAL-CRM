/**
 * FHIR Validation Engine
 * Validates FHIR R4 resources for compliance with healthcare standards
 *
 * COMPLIANCE:
 * - HL7 FHIR R4 Standard
 * - ABDM gateway requirements
 * - HIPAA data integrity
 * - GDPR data quality
 */

/**
 * FHIR Resource Types (subset for healthcare app)
 */
export type FHIRResourceType = 
  | 'Patient'
  | 'Observation'
  | 'Condition'
  | 'Medication'
  | 'MedicationRequest'
  | 'Procedure'
  | 'DiagnosticReport'
  | 'AllergyIntolerance'
  | 'Immunization'
  | 'CarePlan';

/**
 * FHIR Resource validation errors
 */
export interface FHIRValidationError {
  field: string;
  message: string;
  value?: any;
  severity: 'error' | 'warning';
}

/**
 * FHIR Validation result
 */
export interface FHIRValidationResult {
  isValid: boolean;
  errors: FHIRValidationError[];
  warnings: FHIRValidationError[];
  resourceType: string;
  validatedAt: string;
}

/**
 * FHIR Resource structure definitions
 */
interface FHIRResourceSchema {
  resourceType: FHIRResourceType;
  requiredFields: string[];
  fieldTypes: Record<string, string>;
  metadata: {
    versionMin?: string;
    versionMax?: string;
  };
}

/**
 * FHIR R4 Resource Schemas
 */
const FHIR_SCHEMAS: Record<FHIRResourceType, FHIRResourceSchema> = {
  Patient: {
    resourceType: 'Patient',
    requiredFields: ['resourceType', 'id'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      identifier: 'array',
      name: 'array',
      telecom: 'array',
      birthDate: 'string',
      address: 'array',
      contact: 'array',
      communication: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  Observation: {
    resourceType: 'Observation',
    requiredFields: ['resourceType', 'id', 'status', 'code', 'subject'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      status: 'string',
      code: 'object',
      subject: 'object',
      effectiveDateTime: 'string',
      value: 'any',
      referenceRange: 'array',
      interpretation: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  Condition: {
    resourceType: 'Condition',
    requiredFields: ['resourceType', 'id', 'code', 'subject'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      code: 'object',
      subject: 'object',
      onsetDateTime: 'string',
      abatementDateTime: 'string',
      clinicalStatus: 'object',
      verificationStatus: 'object',
      severity: 'object',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  Medication: {
    resourceType: 'Medication',
    requiredFields: ['resourceType', 'id', 'code'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      code: 'object',
      status: 'string',
      form: 'object',
      ingredient: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  MedicationRequest: {
    resourceType: 'MedicationRequest',
    requiredFields: ['resourceType', 'id', 'status', 'intent', 'medication', 'subject'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      status: 'string',
      intent: 'string',
      medication: 'any',
      subject: 'object',
      authoredOn: 'string',
      requester: 'object',
      dosageInstruction: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  Procedure: {
    resourceType: 'Procedure',
    requiredFields: ['resourceType', 'id', 'status', 'code', 'subject'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      status: 'string',
      code: 'object',
      subject: 'object',
      performedDateTime: 'string',
      performer: 'array',
      location: 'object',
      reasonCode: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  DiagnosticReport: {
    resourceType: 'DiagnosticReport',
    requiredFields: ['resourceType', 'id', 'status', 'code', 'subject'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      status: 'string',
      code: 'object',
      subject: 'object',
      effectiveDateTime: 'string',
      issued: 'string',
      performer: 'array',
      result: 'array',
      conclusion: 'string',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  AllergyIntolerance: {
    resourceType: 'AllergyIntolerance',
    requiredFields: ['resourceType', 'id', 'code', 'patient'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      code: 'object',
      patient: 'object',
      onsetDateTime: 'string',
      recordedDate: 'string',
      clinicalStatus: 'object',
      verificationStatus: 'object',
      reaction: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  Immunization: {
    resourceType: 'Immunization',
    requiredFields: ['resourceType', 'id', 'status', 'vaccineCode', 'patient', 'occurrenceDateTime'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      status: 'string',
      vaccineCode: 'object',
      patient: 'object',
      occurrenceDateTime: 'string',
      performer: 'array',
      site: 'object',
      route: 'object',
      doseQuantity: 'object',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
  CarePlan: {
    resourceType: 'CarePlan',
    requiredFields: ['resourceType', 'id', 'status', 'intent', 'subject'],
    fieldTypes: {
      resourceType: 'string',
      id: 'string',
      status: 'string',
      intent: 'string',
      subject: 'object',
      period: 'object',
      activity: 'array',
      goal: 'array',
      meta: 'object',
    },
    metadata: {
      versionMin: '4.0.0',
    },
  },
};

/**
 * Coding systems and their valid codes
 */
const VALID_CODING_SYSTEMS = {
  'http://loinc.org': {
    name: 'LOINC',
    minLength: 4,
    maxLength: 10,
    pattern: /^\d{4,6}-\d$/,
  },
  'http://hl7.org/fhir/sid/icd-10-cm': {
    name: 'ICD-10-CM',
    minLength: 3,
    maxLength: 8,
    pattern: /^[A-Z]\d[A-Z0-9](\.\d{1,4})?$/,
  },
  'http://snomed.info/sct': {
    name: 'SNOMED CT',
    minLength: 1,
    maxLength: 20,
    pattern: /^\d+$/,
  },
  'http://hl7.org/fhir/v2/0203': {
    name: 'HL7 Identifier Types',
    minLength: 1,
    maxLength: 10,
  },
};

/**
 * FHIR Validator class
 */
export class FHIRValidator {
  /**
   * Validate FHIR resource
   */
  static validate(resource: any): FHIRValidationResult {
    const errors: FHIRValidationError[] = [];
    const warnings: FHIRValidationError[] = [];

    if (!resource) {
      return {
        isValid: false,
        errors: [{ field: 'resource', message: 'Resource is required', severity: 'error' }],
        warnings: [],
        resourceType: 'unknown',
        validatedAt: new Date().toISOString(),
      };
    }

    const resourceType = resource.resourceType as FHIRResourceType;

    // Validate resource type
    if (!resourceType) {
      errors.push({
        field: 'resourceType',
        message: 'Resource type is required',
        severity: 'error',
      });
      return {
        isValid: false,
        errors,
        warnings,
        resourceType: 'unknown',
        validatedAt: new Date().toISOString(),
      };
    }

    if (!this.isSupportedResourceType(resourceType)) {
      errors.push({
        field: 'resourceType',
        message: `Unsupported resource type: ${resourceType}`,
        severity: 'error',
        value: resourceType,
      });
    }

    const schema = FHIR_SCHEMAS[resourceType];
    if (schema) {
      // Validate required fields
      this.validateRequiredFields(resource, schema, errors);

      // Validate field types
      this.validateFieldTypes(resource, schema, errors, warnings);

      // Validate metadata
      this.validateMetadata(resource, schema, errors, warnings);

      // Validate codes
      this.validateCodes(resource, errors, warnings);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      resourceType,
      validatedAt: new Date().toISOString(),
    };
  }

  /**
   * Check if resource type is supported
   */
  private static isSupportedResourceType(type: string): boolean {
    return Object.keys(FHIR_SCHEMAS).includes(type);
  }

  /**
   * Validate required fields
   */
  private static validateRequiredFields(
    resource: any,
    schema: FHIRResourceSchema,
    errors: FHIRValidationError[]
  ): void {
    for (const field of schema.requiredFields) {
      if (resource[field] === undefined || resource[field] === null) {
        errors.push({
          field,
          message: `Required field '${field}' is missing`,
          severity: 'error',
        });
      }
    }
  }

  /**
   * Validate field types
   */
  private static validateFieldTypes(
    resource: any,
    schema: FHIRResourceSchema,
    errors: FHIRValidationError[],
    warnings: FHIRValidationError[]
  ): void {
    for (const [field, expectedType] of Object.entries(schema.fieldTypes)) {
      const value = resource[field];

      if (value === undefined || value === null) {
        continue; // Skip optional fields
      }

      const actualType = Array.isArray(value) ? 'array' : typeof value;

      if (expectedType !== 'any' && actualType !== expectedType) {
        errors.push({
          field,
          message: `Field '${field}' has invalid type. Expected ${expectedType}, got ${actualType}`,
          severity: 'error',
          value,
        });
      }
    }
  }

  /**
   * Validate metadata
   */
  private static validateMetadata(
    resource: any,
    schema: FHIRResourceSchema,
    errors: FHIRValidationError[],
    warnings: FHIRValidationError[]
  ): void {
    const meta = resource.meta;

    if (!meta) {
      warnings.push({
        field: 'meta',
        message: 'Resource metadata (meta) is recommended but not provided',
        severity: 'warning',
      });
      return;
    }

    // Validate version if specified
    if (schema.metadata.versionMin && meta.versionId) {
      if (meta.versionId < schema.metadata.versionMin) {
        errors.push({
          field: 'meta.versionId',
          message: `Version ${meta.versionId} is below minimum required ${schema.metadata.versionMin}`,
          severity: 'error',
          value: meta.versionId,
        });
      }
    }

    // Validate lastUpdated timestamp
    if (!meta.lastUpdated) {
      warnings.push({
        field: 'meta.lastUpdated',
        message: 'Resource should have lastUpdated timestamp',
        severity: 'warning',
      });
    } else if (!this.isValidISO8601Date(meta.lastUpdated)) {
      errors.push({
        field: 'meta.lastUpdated',
        message: 'lastUpdated must be a valid ISO8601 timestamp',
        severity: 'error',
        value: meta.lastUpdated,
      });
    }

    // Validate profile if specified
    if (meta.profile && Array.isArray(meta.profile)) {
      for (const profile of meta.profile) {
        if (!this.isValidProfileURI(profile)) {
          errors.push({
            field: 'meta.profile',
            message: `Invalid profile URI: ${profile}`,
            severity: 'error',
            value: profile,
          });
        }
      }
    }
  }

  /**
   * Validate codes in resource
   */
  private static validateCodes(
    resource: any,
    errors: FHIRValidationError[],
    warnings: FHIRValidationError[]
  ): void {
    // Check for code fields (recursive)
    this.validateCodesRecursive(resource, resource, '', errors, warnings);
  }

  /**
   * Recursively validate codes in nested structures
   */
  private static validateCodesRecursive(
    obj: any,
    root: any,
    path: string,
    errors: FHIRValidationError[],
    warnings: FHIRValidationError[]
  ): void {
    if (!obj || typeof obj !== 'object') {
      return;
    }

    if (Array.isArray(obj)) {
      obj.forEach((item, idx) => {
        this.validateCodesRecursive(item, root, `${path}[${idx}]`, errors, warnings);
      });
      return;
    }

    // Check for Coding structure
    if (obj.system && obj.code) {
      const fieldPath = path || 'code';
      this.validateCoding(obj, fieldPath, errors, warnings);
    }

    // Recurse into properties
    for (const [key, value] of Object.entries(obj)) {
      if (key !== 'resourceType' && key !== 'id') {
        const newPath = path ? `${path}.${key}` : key;
        this.validateCodesRecursive(value, root, newPath, errors, warnings);
      }
    }
  }

  /**
   * Validate individual coding
   */
  private static validateCoding(
    coding: any,
    path: string,
    errors: FHIRValidationError[],
    warnings: FHIRValidationError[]
  ): void {
    const system = coding.system as string;
    const code = coding.code as string;

    if (!system) {
      warnings.push({
        field: `${path}.system`,
        message: 'Coding system is recommended',
        severity: 'warning',
      });
      return;
    }

    const systemConfig = VALID_CODING_SYSTEMS[system];

    if (!systemConfig) {
      warnings.push({
        field: `${path}.system`,
        message: `Unknown coding system: ${system}`,
        severity: 'warning',
        value: system,
      });
      return;
    }

    // Validate code format
    if (code) {
      if (code.length < systemConfig.minLength || code.length > systemConfig.maxLength) {
        errors.push({
          field: `${path}.code`,
          message: `Code length must be between ${systemConfig.minLength} and ${systemConfig.maxLength}`,
          severity: 'error',
          value: code,
        });
      }

      if (systemConfig.pattern && !systemConfig.pattern.test(code)) {
        errors.push({
          field: `${path}.code`,
          message: `Code '${code}' does not match required format for ${systemConfig.name}`,
          severity: 'error',
          value: code,
        });
      }
    } else {
      errors.push({
        field: `${path}.code`,
        message: 'Code is required when system is specified',
        severity: 'error',
      });
    }
  }

  /**
   * Validate ISO8601 date format
   */
  private static isValidISO8601Date(dateString: string): boolean {
    const iso8601Regex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(.\d{3})?(Z|[+-]\d{2}:\d{2})?)?$/;
    return iso8601Regex.test(dateString);
  }

  /**
   * Validate profile URI
   */
  private static isValidProfileURI(uri: string): boolean {
    // Basic URI validation
    return uri.startsWith('http://') || uri.startsWith('https://');
  }

  /**
   * Get schema for resource type
   */
  static getSchema(resourceType: FHIRResourceType): FHIRResourceSchema | null {
    return FHIR_SCHEMAS[resourceType] || null;
  }

  /**
   * Get all supported resource types
   */
  static getSupportedResourceTypes(): FHIRResourceType[] {
    return Object.keys(FHIR_SCHEMAS) as FHIRResourceType[];
  }

  /**
   * Validate batch of resources
   */
  static validateBatch(resources: any[]): FHIRValidationResult[] {
    return resources.map((resource) => this.validate(resource));
  }

  /**
   * Get validation summary
   */
  static getSummary(results: FHIRValidationResult[]): {
    total: number;
    valid: number;
    invalid: number;
    errors: number;
    warnings: number;
  } {
    return {
      total: results.length,
      valid: results.filter((r) => r.isValid).length,
      invalid: results.filter((r) => !r.isValid).length,
      errors: results.reduce((sum, r) => sum + r.errors.length, 0),
      warnings: results.reduce((sum, r) => sum + r.warnings.length, 0),
    };
  }
}

export default FHIRValidator;
