/**
 * Authentication Type Definitions
 * Shared auth types for all MFEs
 */
/**
 * User roles in the system
 */
export var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "admin";
    UserRole["MANAGER"] = "manager";
    UserRole["DOCTOR"] = "doctor";
    UserRole["NURSE"] = "nurse";
    UserRole["STAFF"] = "staff";
    UserRole["PATIENT"] = "patient";
    UserRole["GUEST"] = "guest";
})(UserRole || (UserRole = {}));
/**
 * Permission types
 */
export var Permission;
(function (Permission) {
    // HIS Permissions
    Permission["VIEW_PATIENTS"] = "view_patients";
    Permission["CREATE_PATIENT"] = "create_patient";
    Permission["EDIT_PATIENT"] = "edit_patient";
    Permission["DELETE_PATIENT"] = "delete_patient";
    Permission["VIEW_APPOINTMENTS"] = "view_appointments";
    Permission["CREATE_APPOINTMENT"] = "create_appointment";
    // Billing Permissions
    Permission["VIEW_INVOICES"] = "view_invoices";
    Permission["CREATE_INVOICE"] = "create_invoice";
    Permission["EDIT_INVOICE"] = "edit_invoice";
    Permission["PROCESS_PAYMENT"] = "process_payment";
    // Admin Permissions
    Permission["MANAGE_USERS"] = "manage_users";
    Permission["MANAGE_ROLES"] = "manage_roles";
    Permission["MANAGE_MODULES"] = "manage_modules";
    Permission["SYSTEM_SETTINGS"] = "system_settings";
})(Permission || (Permission = {}));
//# sourceMappingURL=auth.types.js.map