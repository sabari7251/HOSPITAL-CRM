import React from 'react';

const createStubPage = (name: string): React.FC<Record<string, unknown>> => {
  const StubComponent: React.FC<Record<string, unknown>> = () => (
    <div style={{ padding: 24 }}>
      <h2>{name}</h2>
      <p>
        The <code>@xo-knee/enterprise-admin</code> package is not present in this workspace.
      </p>
    </div>
  );
  StubComponent.displayName = name;
  return StubComponent;
};

export const TenantAdminDashboard = createStubPage('TenantAdminDashboard');
export const TenantAdminHome = createStubPage('TenantAdminHome');
export const AddClient = createStubPage('AddClient');
export const ViewClient = createStubPage('ViewClient');
export const EditClient = createStubPage('EditClient');
export const ClientsSettings = createStubPage('ClientsSettings');
export const AdminListPage = createStubPage('AdminListPage');
export const AdminFormPage = createStubPage('AdminFormPage');
export const AdminDetailsPage = createStubPage('AdminDetailsPage');
export const ModuleUsersPage = createStubPage('ModuleUsersPage');
export const ModuleUserFormPage = createStubPage('ModuleUserFormPage');
export const RequestsInboxPage = createStubPage('RequestsInboxPage');
export const RequestDetailPage = createStubPage('RequestDetailPage');
export const RequestAccessPage = createStubPage('RequestAccessPage');
export const MyRequestsPage = createStubPage('MyRequestsPage');
export const Profile = createStubPage('Profile');
export const ProfileSettings = createStubPage('ProfileSettings');
export const HealthcareDashboard = createStubPage('HealthcareDashboard');
