/**
 * Healthcare-Specific Hooks
 * 
 * Domain-specific hooks for healthcare operations built on:
 * - @xo-knee/api-client (HealthcareApiClient)
 * - @xo-knee/types (IPatient, IAppointment, etc.)
 * - React Query (caching, synchronization)
 * - Phase 1 hooks (useProfile, useRole, useNetwork, useDepartment)
 * 
 * Hooks:
 * - usePatients: Fetch/cache patient list with RBAC filtering
 * - usePatientDetail: Fetch single patient with medical history
 * - useDepartments: Fetch department list for current network
 * - useAppointments: Fetch/filter appointments by staff/patient
 * - useNetworks: Fetch accessible networks
 * - useScheduling: Manage schedule slots and availability
 * - usePermissions: Check healthcare-specific permissions
 * - useAuditLog: Fetch audit trail for compliance
 * - useMedicalRecords: Fetch patient medical records
 * - useImaging: Fetch imaging studies (PACS integration)
 */

import { useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  IPatient,
  IAppointment,
  IDepartment,
  INetwork,
  IMedicalRecord,
  IPaginatedResponse,
  IPermission,
} from '@xo-knee/types';
// These domain types are not yet defined in @xo-knee/types — alias locally so
// the healthcare hooks compile. Replace with real types when added upstream.
type IImagingStudy = any;
type IAuditLog = any;
type IScheduleSlot = any;
import { HealthcareApiClient } from '@xo-knee/api-client';
import { getEnvConfig, getConfigValue } from '../config';
import { useProfile, useRole, useNetwork, useDepartment } from './index';

/**
 * Query key factory for consistent cache keys
 */
const queryKeys = {
  patients: () => ['healthcare', 'patients'],
  patientList: (network?: string, department?: string) => [
    ...queryKeys.patients(),
    'list',
    { network, department },
  ],
  patientDetail: (id: string) => [...queryKeys.patients(), id],
  appointments: () => ['healthcare', 'appointments'],
  appointmentList: (staffId?: string, patientId?: string) => [
    ...queryKeys.appointments(),
    'list',
    { staffId, patientId },
  ],
  departments: () => ['healthcare', 'departments'],
  departmentList: (networkId?: string) => [
    ...queryKeys.departments(),
    'list',
    networkId,
  ],
  networks: () => ['healthcare', 'networks'],
  scheduling: () => ['healthcare', 'scheduling'],
  scheduleSlots: (staffId: string, date: string) => [
    ...queryKeys.scheduling(),
    'slots',
    { staffId, date },
  ],
  permissions: () => ['healthcare', 'permissions'],
  auditLog: () => ['healthcare', 'audit'],
  auditLogList: (resourceId?: string, action?: string) => [
    ...queryKeys.auditLog(),
    'list',
    { resourceId, action },
  ],
  medicalRecords: () => ['healthcare', 'medical-records'],
  medicalRecordsList: (patientId: string) => [
    ...queryKeys.medicalRecords(),
    patientId,
  ],
  imaging: () => ['healthcare', 'imaging'],
  imagingStudies: (patientId: string) => [
    ...queryKeys.imaging(),
    'studies',
    patientId,
  ],
};

/**
 * Get API client instance
 */
function getApiClient(): HealthcareApiClient {
  return HealthcareApiClient.getInstance({
    baseUrl: getConfigValue('ENDPOINT_GATEWAY') as string,
    timeout: getConfigValue('API_TIMEOUT_MS') as number,
  });
}

// ============================================================================
// PATIENT HOOKS
// ============================================================================

/**
 * Fetch patients list with RBAC filtering
 * 
 * @param networkId - Filter by network (optional)
 * @param departmentId - Filter by department (optional)
 * @param page - Page number (default: 1)
 * @param limit - Records per page (default: 20)
 */
export function usePatients(
  networkId?: string,
  departmentId?: string,
  page = 1,
  limit = 20
) {
  const { profile } = useProfile();
  const { role } = useRole();
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.patientList(networkId, departmentId),
    queryFn: async () => {
      const response = await api.patients.list({
        networkId: networkId || profile?.networkId,
        departmentId,
        page,
        limit,
      });
      return response;
    },
    enabled: !!profile?.networkId,
    staleTime: getConfigValue('CACHE_TTL_MS') as number,
    gcTime: (getConfigValue('CACHE_TTL_MS') as number) * 2,
  });

  return {
    patients: (data?.data || []) as IPatient[],
    totalCount: data?.totalCount || 0,
    currentPage: data?.page || 1,
    totalPages: data?.totalPages || 1,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Fetch single patient with full details
 * 
 * @param patientId - Patient ID
 */
export function usePatientDetail(patientId?: string) {
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.patientDetail(patientId || ''),
    queryFn: async () => {
      if (!patientId) return null;
      return await api.patients.get(patientId);
    },
    enabled: !!patientId,
    staleTime: getConfigValue('CACHE_TTL_MS') as number,
  });

  return {
    patient: data as IPatient | null,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Create or update patient
 */
export function useUpsertPatient() {
  const queryClient = useQueryClient();
  const api = getApiClient();

  const mutation = useMutation({
    mutationFn: async (patient: Partial<IPatient> & { id?: string }) => {
      if (patient.id) {
        return await api.patients.update(patient.id, patient);
      } else {
        return await api.patients.create(patient);
      }
    },
    onSuccess: (data) => {
      // Invalidate patient lists
      queryClient.invalidateQueries({ queryKey: queryKeys.patients() });
      // Update specific patient cache
      queryClient.setQueryData(queryKeys.patientDetail(data.id), data);
    },
  });

  return mutation;
}

// ============================================================================
// APPOINTMENT HOOKS
// ============================================================================

/**
 * Fetch appointments with optional filtering
 * 
 * @param staffId - Filter by staff (optional)
 * @param patientId - Filter by patient (optional)
 * @param status - Filter by status (optional)
 * @param dateFrom - Start date (optional)
 * @param dateTo - End date (optional)
 */
export function useAppointments(
  staffId?: string,
  patientId?: string,
  status?: string,
  dateFrom?: string,
  dateTo?: string
) {
  const api = getApiClient();
  const { profile } = useProfile();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.appointmentList(staffId, patientId),
    queryFn: async () => {
      return await api.appointments.list({
        staffId: staffId || profile?.staffId,
        patientId,
        status,
        dateFrom,
        dateTo,
      });
    },
    enabled: !!(staffId || profile?.staffId || patientId),
    staleTime: 5 * 60 * 1000, // 5 min (shorter than patient list)
  });

  return {
    appointments: (data?.data || []) as IAppointment[],
    totalCount: data?.totalCount || 0,
    isLoading,
    error,
    refetch,
  };
}

/**
 * Create or update appointment
 */
export function useUpsertAppointment() {
  const queryClient = useQueryClient();
  const api = getApiClient();

  const mutation = useMutation({
    mutationFn: async (
      appointment: Partial<IAppointment> & { id?: string }
    ) => {
      if (appointment.id) {
        return await api.appointments.update(appointment.id, appointment);
      } else {
        return await api.appointments.create(appointment);
      }
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.appointments() });
    },
  });

  return mutation;
}

/**
 * Cancel appointment
 */
export function useCancelAppointment() {
  const queryClient = useQueryClient();
  const api = getApiClient();

  const mutation = useMutation({
    mutationFn: async (appointmentId: string) => {
      return await api.appointments.cancel(appointmentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.appointments() });
    },
  });

  return mutation;
}

// ============================================================================
// DEPARTMENT HOOKS
// ============================================================================

/**
 * Fetch departments for current network
 */
export function useDepartments(networkId?: string) {
  const { networkContext } = useNetwork();
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.departmentList(networkId),
    queryFn: async () => {
      return await api.departments.list({
        networkId: networkId || networkContext?.id,
      });
    },
    enabled: !!(networkId || networkContext?.id),
    staleTime: 30 * 60 * 1000, // 30 min (relatively stable)
  });

  return {
    departments: (data?.data || []) as IDepartment[],
    isLoading,
    error,
    refetch,
  };
}

// ============================================================================
// NETWORK HOOKS
// ============================================================================

/**
 * Fetch accessible networks for user
 */
export function useAccessibleNetworks() {
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.networks(),
    queryFn: async () => {
      return await api.networks.list();
    },
    staleTime: 60 * 60 * 1000, // 1 hour (very stable)
  });

  return {
    networks: (data?.data || []) as INetwork[],
    isLoading,
    error,
    refetch,
  };
}

// ============================================================================
// SCHEDULING HOOKS
// ============================================================================

/**
 * Fetch available schedule slots for staff
 * 
 * @param staffId - Staff member ID
 * @param date - Date to fetch slots for (YYYY-MM-DD)
 */
export function useScheduleSlots(staffId: string, date: string) {
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.scheduleSlots(staffId, date),
    queryFn: async () => {
      return await api.scheduling.getSlots(staffId, date);
    },
    enabled: !!(staffId && date),
    staleTime: 5 * 60 * 1000, // 5 min (frequently updated)
  });

  return {
    slots: (data?.slots || []) as IScheduleSlot[],
    isLoading,
    error,
    refetch,
  };
}

/**
 * Block/unblock schedule slots
 */
export function useBlockScheduleSlots() {
  const queryClient = useQueryClient();
  const api = getApiClient();

  const mutation = useMutation({
    mutationFn: async (params: {
      staffId: string;
      date: string;
      slots: string[];
      reason?: string;
    }) => {
      return await api.scheduling.blockSlots(params);
    },
    onSuccess: (_, { staffId, date }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.scheduleSlots(staffId, date),
      });
    },
  });

  return mutation;
}

// ============================================================================
// PERMISSION HOOKS
// ============================================================================

/**
 * Check if user has healthcare-specific permission
 * 
 * @param permission - Permission to check
 */
export function useHasPermission(permission: string): boolean {
  const { profile } = useProfile();

  return useMemo(() => {
    if (!profile?.permissions) return false;
    return profile.permissions.includes(permission as IPermission['name']);
  }, [profile?.permissions, permission]);
}

/**
 * Check multiple permissions (ANY)
 */
export function useHasAnyPermission(permissions: string[]): boolean {
  const { profile } = useProfile();

  return useMemo(() => {
    if (!profile?.permissions) return false;
    return permissions.some((p) =>
      profile.permissions.includes(p as IPermission['name'])
    );
  }, [profile?.permissions, permissions]);
}

/**
 * Check multiple permissions (ALL)
 */
export function useHasAllPermissions(permissions: string[]): boolean {
  const { profile } = useProfile();

  return useMemo(() => {
    if (!profile?.permissions) return false;
    return permissions.every((p) =>
      profile.permissions.includes(p as IPermission['name'])
    );
  }, [profile?.permissions, permissions]);
}

// ============================================================================
// AUDIT LOG HOOKS
// ============================================================================

/**
 * Fetch audit logs with optional filtering
 * 
 * @param resourceId - Filter by resource (optional)
 * @param action - Filter by action (optional)
 * @param userId - Filter by user (optional)
 * @param page - Page number (optional)
 */
export function useAuditLogs(
  resourceId?: string,
  action?: string,
  userId?: string,
  page = 1
) {
  const api = getApiClient();
  const hasPermission = useHasPermission('view_audit_logs');

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.auditLogList(resourceId, action),
    queryFn: async () => {
      return await api.auditLog.list({
        resourceId,
        action,
        userId,
        page,
        limit: 50,
      });
    },
    enabled: hasPermission,
    staleTime: 30 * 60 * 1000, // 30 min
  });

  return {
    logs: (data?.data || []) as IAuditLog[],
    totalCount: data?.totalCount || 0,
    isLoading,
    error,
    refetch,
    hasPermission,
  };
}

// ============================================================================
// MEDICAL RECORDS HOOKS
// ============================================================================

/**
 * Fetch medical records for patient
 * 
 * @param patientId - Patient ID
 * @param recordType - Filter by record type (optional)
 */
export function useMedicalRecords(patientId?: string, recordType?: string) {
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.medicalRecordsList(patientId || ''),
    queryFn: async () => {
      if (!patientId) return null;
      return await api.medicalRecords.list(patientId, { type: recordType });
    },
    enabled: !!patientId,
    staleTime: 15 * 60 * 1000, // 15 min
  });

  return {
    records: (data?.data || []) as IMedicalRecord[],
    isLoading,
    error,
    refetch,
  };
}

/**
 * Upload medical record
 */
export function useUploadMedicalRecord() {
  const queryClient = useQueryClient();
  const api = getApiClient();

  const mutation = useMutation({
    mutationFn: async (params: {
      patientId: string;
      file: File;
      recordType: string;
      description?: string;
    }) => {
      return await api.medicalRecords.upload(params);
    },
    onSuccess: (_, { patientId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.medicalRecordsList(patientId),
      });
    },
  });

  return mutation;
}

// ============================================================================
// IMAGING HOOKS
// ============================================================================

/**
 * Fetch imaging studies for patient
 * 
 * @param patientId - Patient ID
 * @param studyType - Filter by study type (optional)
 */
export function useImagingStudies(patientId?: string, studyType?: string) {
  const api = getApiClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: queryKeys.imagingStudies(patientId || ''),
    queryFn: async () => {
      if (!patientId) return null;
      return await api.imaging.listStudies(patientId, { type: studyType });
    },
    enabled: !!patientId,
    staleTime: 30 * 60 * 1000, // 30 min
  });

  return {
    studies: (data?.data || []) as IImagingStudy[],
    isLoading,
    error,
    refetch,
  };
}

/**
 * Get imaging study detail with viewer URL
 */
export function useImagingStudyDetail(studyId?: string) {
  const api = getApiClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['healthcare', 'imaging', 'study', studyId],
    queryFn: async () => {
      if (!studyId) return null;
      return await api.imaging.getStudy(studyId);
    },
    enabled: !!studyId,
    staleTime: 60 * 60 * 1000, // 1 hour
  });

  return {
    study: data as IImagingStudy | null,
    viewerUrl: data?.viewerUrl || null,
    isLoading,
    error,
  };
}

// ============================================================================
// BATCH INVALIDATION
// ============================================================================

/**
 * Invalidate all healthcare queries
 * Useful after significant state changes (patient transferred, dept changed, etc.)
 */
export function useInvalidateHealthcareQueries() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['healthcare'] });
  }, [queryClient]);
}

/**
 * Invalidate patient-related queries
 */
export function useInvalidatePatients() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.patients() });
  }, [queryClient]);
}

/**
 * Invalidate appointment-related queries
 */
export function useInvalidateAppointments() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: queryKeys.appointments() });
  }, [queryClient]);
}

export {
  queryKeys,
  getApiClient,
};
