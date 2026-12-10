/**
 * FHIR Validator Tests
 * Comprehensive test coverage for FHIR R4 validation
 */

import { FHIRValidator, FHIRValidationResult } from '../fhirValidator';

describe('FHIRValidator', () => {
  describe('Patient Resource Validation', () => {
    it('should validate correct Patient resource', () => {
      const patient = {
        resourceType: 'Patient',
        id: 'pat-123',
        identifier: [
          {
            system: 'http://example.com/patient-id',
            value: '12345',
          },
        ],
        name: [
          {
            given: ['John'],
            family: 'Doe',
          },
        ],
        birthDate: '1990-01-01',
        meta: {
          lastUpdated: '2024-01-01T00:00:00Z',
        },
      };

      const result = FHIRValidator.validate(patient);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
      expect(result.resourceType).toBe('Patient');
    });

    it('should reject Patient without required fields', () => {
      const patient = {
        resourceType: 'Patient',
        // Missing id (required)
      };

      const result = FHIRValidator.validate(patient);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
      expect(result.errors[0].field).toBe('id');
    });

    it('should warn if Patient lacks metadata', () => {
      const patient = {
        resourceType: 'Patient',
        id: 'pat-123',
      };

      const result = FHIRValidator.validate(patient);

      expect(result.warnings.length).toBeGreaterThan(0);
      expect(result.warnings.some((w) => w.field === 'meta')).toBe(true);
    });
  });

  describe('Observation Resource Validation', () => {
    it('should validate correct Observation resource', () => {
      const observation = {
        resourceType: 'Observation',
        id: 'obs-123',
        status: 'final',
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: '2345-7',
              display: 'Glucose',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
        effectiveDateTime: '2024-01-01T00:00:00Z',
        valueQuantity: {
          value: 100,
          unit: 'mg/dL',
        },
        meta: {
          lastUpdated: '2024-01-01T00:00:00Z',
        },
      };

      const result = FHIRValidator.validate(observation);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should validate Observation code against LOINC', () => {
      const observation = {
        resourceType: 'Observation',
        id: 'obs-123',
        status: 'final',
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: '2345-7', // Valid LOINC format
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(observation);

      expect(result.errors.filter((e) => e.field.includes('code'))).toHaveLength(0);
    });

    it('should reject invalid LOINC code', () => {
      const observation = {
        resourceType: 'Observation',
        id: 'obs-123',
        status: 'final',
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: 'INVALID', // Invalid LOINC format
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(observation);

      expect(result.errors.some((e) => e.field.includes('code'))).toBe(true);
    });
  });

  describe('Condition Resource Validation', () => {
    it('should validate correct Condition resource', () => {
      const condition = {
        resourceType: 'Condition',
        id: 'cond-123',
        code: {
          coding: [
            {
              system: 'http://hl7.org/fhir/sid/icd-10-cm',
              code: 'I10',
              display: 'Essential hypertension',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
        clinicalStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
              code: 'active',
            },
          ],
        },
      };

      const result = FHIRValidator.validate(condition);

      expect(result.isValid).toBe(true);
    });

    it('should validate ICD-10 code format', () => {
      const condition = {
        resourceType: 'Condition',
        id: 'cond-123',
        code: {
          coding: [
            {
              system: 'http://hl7.org/fhir/sid/icd-10-cm',
              code: 'I10', // Valid ICD-10 format
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(condition);

      expect(result.errors.filter((e) => e.field.includes('code'))).toHaveLength(0);
    });

    it('should reject invalid ICD-10 code', () => {
      const condition = {
        resourceType: 'Condition',
        id: 'cond-123',
        code: {
          coding: [
            {
              system: 'http://hl7.org/fhir/sid/icd-10-cm',
              code: 'invalid123', // Invalid ICD-10 format
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(condition);

      expect(result.errors.some((e) => e.field.includes('code'))).toBe(true);
    });
  });

  describe('Code Validation', () => {
    it('should validate SNOMED CT codes', () => {
      const observation = {
        resourceType: 'Observation',
        id: 'obs-123',
        status: 'final',
        code: {
          coding: [
            {
              system: 'http://snomed.info/sct',
              code: '15220000', // Valid SNOMED CT format
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(observation);

      expect(result.errors.filter((e) => e.field.includes('code'))).toHaveLength(0);
    });

    it('should handle unknown coding systems with warning', () => {
      const observation = {
        resourceType: 'Observation',
        id: 'obs-123',
        status: 'final',
        code: {
          coding: [
            {
              system: 'http://example.com/unknown-system',
              code: 'ABC123',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(observation);

      expect(result.warnings.some((w) => w.field.includes('system'))).toBe(true);
    });
  });

  describe('Metadata Validation', () => {
    it('should validate resource with complete metadata', () => {
      const patient = {
        resourceType: 'Patient',
        id: 'pat-123',
        meta: {
          versionId: '1',
          lastUpdated: '2024-01-01T00:00:00Z',
          profile: ['http://example.com/profile/patient'],
        },
      };

      const result = FHIRValidator.validate(patient);

      expect(result.errors.filter((e) => e.field.includes('meta'))).toHaveLength(0);
    });

    it('should reject invalid ISO8601 timestamp', () => {
      const patient = {
        resourceType: 'Patient',
        id: 'pat-123',
        meta: {
          lastUpdated: 'invalid-date', // Invalid ISO8601
        },
      };

      const result = FHIRValidator.validate(patient);

      expect(result.errors.some((e) => e.field === 'meta.lastUpdated')).toBe(true);
    });

    it('should reject invalid profile URI', () => {
      const patient = {
        resourceType: 'Patient',
        id: 'pat-123',
        meta: {
          lastUpdated: '2024-01-01T00:00:00Z',
          profile: ['not-a-uri'], // Invalid URI
        },
      };

      const result = FHIRValidator.validate(patient);

      expect(result.errors.some((e) => e.field === 'meta.profile')).toBe(true);
    });
  });

  describe('Batch Validation', () => {
    it('should validate batch of resources', () => {
      const resources = [
        {
          resourceType: 'Patient',
          id: 'pat-1',
        },
        {
          resourceType: 'Observation',
          id: 'obs-1',
          status: 'final',
          code: { coding: [{ system: 'http://loinc.org', code: '2345-7' }] },
          subject: { reference: 'Patient/pat-1' },
        },
      ];

      const results = FHIRValidator.validateBatch(resources);

      expect(results).toHaveLength(2);
      expect(results.every((r) => r.isValid || r.errors.length > 0)).toBe(true);
    });

    it('should provide batch summary', () => {
      const resources = [
        { resourceType: 'Patient', id: 'pat-1' },
        {
          resourceType: 'Observation',
          id: 'obs-1',
          status: 'final',
          code: { coding: [{ system: 'http://loinc.org', code: '2345-7' }] },
          subject: { reference: 'Patient/pat-1' },
        },
      ];

      const results = FHIRValidator.validateBatch(resources);
      const summary = FHIRValidator.getSummary(results);

      expect(summary.total).toBe(2);
      expect(summary.valid + summary.invalid).toBe(2);
      expect(summary.errors).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Resource Type Support', () => {
    it('should support all documented resource types', () => {
      const types = FHIRValidator.getSupportedResourceTypes();

      expect(types).toContain('Patient');
      expect(types).toContain('Observation');
      expect(types).toContain('Condition');
      expect(types).toContain('Medication');
      expect(types).toContain('MedicationRequest');
      expect(types).toContain('Procedure');
    });

    it('should reject unsupported resource types', () => {
      const resource = {
        resourceType: 'UnsupportedType',
        id: 'test-123',
      };

      const result = FHIRValidator.validate(resource);

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.field === 'resourceType')).toBe(true);
    });
  });

  describe('Field Type Validation', () => {
    it('should reject incorrect field types', () => {
      const patient = {
        resourceType: 'Patient',
        id: 'pat-123',
        name: 'John Doe', // Should be array
      };

      const result = FHIRValidator.validate(patient);

      expect(result.errors.some((e) => e.field === 'name')).toBe(true);
    });

    it('should validate nested objects', () => {
      const observation = {
        resourceType: 'Observation',
        id: 'obs-123',
        status: 'final',
        code: {
          coding: [
            {
              system: 'http://loinc.org',
              code: '2345-7',
            },
          ],
        },
        subject: {
          reference: 'Patient/pat-123',
        },
      };

      const result = FHIRValidator.validate(observation);

      expect(result.errors.filter((e) => e.field === 'code')).toHaveLength(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle null resource', () => {
      const result = FHIRValidator.validate(null);

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should handle resource without resourceType', () => {
      const resource = {
        id: 'test-123',
      };

      const result = FHIRValidator.validate(resource);

      expect(result.isValid).toBe(false);
      expect(result.errors.some((e) => e.field === 'resourceType')).toBe(true);
    });

    it('should handle deeply nested structures', () => {
      const resource = {
        resourceType: 'Patient',
        id: 'pat-123',
        contact: [
          {
            relationship: [
              {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/v2-0131',
                    code: 'C',
                  },
                ],
              },
            ],
            name: {
              use: 'usual',
              given: ['Emergency', 'Contact'],
            },
          },
        ],
      };

      const result = FHIRValidator.validate(resource);

      expect(result).toHaveProperty('isValid');
      expect(result).toHaveProperty('errors');
    });
  });

  describe('Performance', () => {
    it('should validate large batch quickly', () => {
      const resources = Array(100)
        .fill(null)
        .map((_, i) => ({
          resourceType: 'Patient',
          id: `pat-${i}`,
          name: [{ given: ['Patient'], family: String(i) }],
        }));

      const start = performance.now();
      FHIRValidator.validateBatch(resources);
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(1000); // Should complete in less than 1 second
    });
  });
});
