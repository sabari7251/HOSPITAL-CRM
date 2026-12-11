import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Switch,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import { useBoot } from '@xo-knee/core';
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Pencil,
  Plus,
  Settings2,
  ShieldCheck,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  adminApi,
  groupPermissionsByModule,
  type AdEngineConfigRequest,
  type AdEngineConfigResponse,
  type AdProvider,
  type AdminContextHeaders,
  type DepartmentType,
  type FailureQueryRequest,
  type FailureQueryResponse,
  type FailureSeverity,
  type FailureStatus,
  type PermissionDto,
  type RoleRequest,
  type RoleResponse,
  type UserRequest,
  type UserResponse,
  type UserStatus,
} from '../api/adminApi';
import { EmptyState, KpiHeader, SectionCard, StatusChip, crmTokens, type Tone } from '../components/crm';

const DEPARTMENTS: Array<{ value: DepartmentType; label: string }> = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'SERVICE_DESK', label: 'Service Desk' },
  { value: 'CONTENT_MANAGER', label: 'Content Manager & Marketing' },
];

const USER_STATUSES: UserStatus[] = ['ACTIVE', 'INACTIVE', 'INVITED'];
const SEVERITIES: FailureSeverity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const FAILURE_STATUSES: FailureStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED'];

function statusTone(status: string): Tone {
  switch (status) {
    case 'ACTIVE':
    case 'CONNECTED':
    case 'RESOLVED':
      return 'success';
    case 'IN_PROGRESS':
    case 'INVITED':
    case 'MEDIUM':
      return 'warning';
    case 'OPEN':
    case 'HIGH':
    case 'CRITICAL':
    case 'ERROR':
      return 'error';
    default:
      return 'neutral';
  }
}

export default function Admin() {
  const theme = useTheme();
  const t = crmTokens(theme);
  const { profile } = useBoot();

  const ctxHeaders: AdminContextHeaders = useMemo(() => {
    const p = profile as unknown as Record<string, unknown> | undefined;
    return {
      organizationId:
        (p?.organizationId as string) ||
        (p?.orgId as string) ||
        '550e8400-e29b-41d4-a716-446655440000',
    };
  }, [profile]);

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [adEngines, setAdEngines] = useState<AdEngineConfigResponse[]>([]);
  const [failureQueries, setFailureQueries] = useState<FailureQueryResponse[]>([]);
  const [users, setUsers] = useState<UserResponse[]>([]);
  const [roles, setRoles] = useState<RoleResponse[]>([]);
  const [permissions, setPermissions] = useState<PermissionDto[]>([]);

  // Ad Engine local drafts keyed by provider
  const [engineDrafts, setEngineDrafts] = useState<Record<AdProvider, AdEngineConfigRequest>>({
    GOOGLE: { enabled: false, accountId: '', businessOrManagerId: '', pixelOrConversionId: '', webhookUrl: '', syncIntervalMinutes: 240 },
    META: { enabled: false, accountId: '', businessOrManagerId: '', pixelOrConversionId: '', webhookUrl: '', syncIntervalMinutes: 240 },
  });
  const [savingEngine, setSavingEngine] = useState<AdProvider | null>(null);

  // Failure query filters & dialogs
  const [fqProviderFilter, setFqProviderFilter] = useState<string>('ALL');
  const [fqStatusFilter, setFqStatusFilter] = useState<string>('ALL');
  const [fqCreateOpen, setFqCreateOpen] = useState(false);
  const [fqDraft, setFqDraft] = useState<FailureQueryRequest>({
    provider: 'GOOGLE',
    title: '',
    errorCode: '',
    description: '',
    reportedByName: ((profile as unknown as Record<string, unknown> | undefined)?.name as string) || '',
    severity: 'MEDIUM',
  });
  const [fqResolveTarget, setFqResolveTarget] = useState<FailureQueryResponse | null>(null);
  const [fqResolveStatus, setFqResolveStatus] = useState<FailureStatus>('RESOLVED');
  const [fqResolveNotes, setFqResolveNotes] = useState('');

  // User dialog
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const [userDraft, setUserDraft] = useState<UserRequest>({
    fullName: '',
    email: '',
    phone: '',
    department: 'SERVICE_DESK',
    roleId: '',
    status: 'ACTIVE',
  });

  // Role dialog
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleResponse | null>(null);
  const [roleDraft, setRoleDraft] = useState<RoleRequest>({
    code: '',
    name: '',
    department: 'SERVICE_DESK',
    description: '',
    active: true,
    permissionCodes: [],
  });

  // Permissions tab state
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [selectedPermCodes, setSelectedPermCodes] = useState<Set<string>>(new Set());
  const [savingPerms, setSavingPerms] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [enginesRes, fqRes, usersRes, rolesRes, permsRes] = await Promise.all([
        adminApi.listAdEngines(ctxHeaders),
        adminApi.listFailureQueries(undefined, ctxHeaders),
        adminApi.listUsers(undefined, ctxHeaders),
        adminApi.listRoles(ctxHeaders),
        adminApi.listPermissions(ctxHeaders),
      ]);

      setAdEngines(enginesRes);
      setFailureQueries(fqRes);
      setUsers(usersRes);
      setRoles(rolesRes);
      setPermissions(permsRes);

      const nextDrafts: Record<AdProvider, AdEngineConfigRequest> = {
        GOOGLE: { enabled: false, accountId: '', businessOrManagerId: '', pixelOrConversionId: '', webhookUrl: '', syncIntervalMinutes: 240 },
        META: { enabled: false, accountId: '', businessOrManagerId: '', pixelOrConversionId: '', webhookUrl: '', syncIntervalMinutes: 240 },
      };
      for (const eng of enginesRes) {
        nextDrafts[eng.provider] = {
          enabled: eng.enabled,
          accountId: eng.accountId || '',
          businessOrManagerId: eng.businessOrManagerId || '',
          pixelOrConversionId: eng.pixelOrConversionId || '',
          webhookUrl: eng.webhookUrl || '',
          syncIntervalMinutes: eng.syncIntervalMinutes || 240,
        };
      }
      setEngineDrafts(nextDrafts);

      if (rolesRes.length > 0) {
        const activeRole = rolesRes.find((r) => r.id === selectedRoleId) || rolesRes[0];
        setSelectedRoleId(activeRole.id);
        setSelectedPermCodes(new Set(activeRole.permissions.map((p) => p.code)));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load Admin data');
    } finally {
      setLoading(false);
    }
  }, [ctxHeaders, selectedRoleId]);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pure derived data
  const groupedPermissions = useMemo(() => groupPermissionsByModule(permissions), [permissions]);

  const filteredFailureQueries = useMemo(
    () =>
      failureQueries.filter((q) => {
        if (fqProviderFilter !== 'ALL' && q.provider !== fqProviderFilter) return false;
        if (fqStatusFilter !== 'ALL' && q.status !== fqStatusFilter) return false;
        return true;
      }),
    [failureQueries, fqProviderFilter, fqStatusFilter]
  );

  const openFailureCount = useMemo(
    () => failureQueries.filter((q) => q.status !== 'RESOLVED').length,
    [failureQueries]
  );

  // Handlers: Ad Engines
  const handleSaveAdEngine = async (provider: AdProvider) => {
    setSavingEngine(provider);
    try {
      const updated = await adminApi.saveAdEngine(provider, engineDrafts[provider], ctxHeaders);
      setAdEngines((prev) => prev.map((e) => (e.provider === provider ? updated : e)));
      setToast(`${provider} Ad Engine configuration saved`);
    } catch (e) {
      setError(e instanceof Error ? e.message : `Failed to save ${provider} configuration`);
    } finally {
      setSavingEngine(null);
    }
  };

  const handleConnectOAuth = async (provider: AdProvider) => {
    try {
      const res = await adminApi.initiateOAuthConnect(provider, ctxHeaders);
      const authUrl = res.authorizationUrl || res.url;
      if (authUrl) {
        window.open(authUrl, '_blank', 'noopener,noreferrer');
      } else {
        setToast(`${provider} OAuth initiated`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : `Failed to connect ${provider}`);
    }
  };

  // Handlers: Failure Queries
  const handleCreateFailureQuery = async () => {
    if (!fqDraft.title.trim() || !fqDraft.description.trim()) return;
    try {
      const created = await adminApi.createFailureQuery(fqDraft, ctxHeaders);
      setFailureQueries((prev) => [created, ...prev]);
      setFqCreateOpen(false);
      setFqDraft({
        provider: 'GOOGLE',
        title: '',
        errorCode: '',
        description: '',
        reportedByName: ((profile as unknown as Record<string, unknown> | undefined)?.name as string) || '',
        severity: 'MEDIUM',
      });
      setToast('Failure query submitted to Admin');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit failure query');
    }
  };

  const handleUpdateFailureStatus = async () => {
    if (!fqResolveTarget) return;
    try {
      const updated = await adminApi.updateFailureQueryStatus(
        fqResolveTarget.id,
        fqResolveStatus,
        fqResolveNotes,
        ctxHeaders
      );
      setFailureQueries((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
      setFqResolveTarget(null);
      setFqResolveNotes('');
      setToast('Failure query status updated');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update failure query');
    }
  };

  // Handlers: Users
  const openCreateUser = () => {
    setEditingUser(null);
    setUserDraft({
      fullName: '',
      email: '',
      phone: '',
      department: 'SERVICE_DESK',
      roleId: roles[0]?.id || '',
      status: 'ACTIVE',
      password: '',
      shiftWindow: '',
      primaryChannel: '',
      departmentScope: '',
    });
    setUserDialogOpen(true);
  };

  const openEditUser = (u: UserResponse) => {
    setEditingUser(u);
    setUserDraft({
      fullName: u.fullName,
      email: u.email,
      phone: u.phone || '',
      department: u.department,
      roleId: u.roleId || '',
      status: u.status,
      password: '',
    });
    setUserDialogOpen(true);
  };

  const handleSaveUser = async () => {
    if (!userDraft.fullName.trim() || !userDraft.email.trim()) return;
    try {
      const payload: UserRequest = {
        ...userDraft,
        roleId: userDraft.roleId ? userDraft.roleId : null,
        password: userDraft.password?.trim() ? userDraft.password.trim() : undefined,
      };
      if (editingUser) {
        const updated = await adminApi.updateUser(editingUser.id, payload, ctxHeaders);
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        setToast('User updated');
      } else {
        const created = await adminApi.createUser(payload, ctxHeaders);
        setUsers((prev) => [created, ...prev]);
        setToast('User created');
      }
      setUserDialogOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save user');
    }
  };

  const handleQuickRoleAssign = async (userId: string, roleId: string) => {
    try {
      const updated = await adminApi.assignUserRole(userId, roleId, ctxHeaders);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setToast('Role assigned to user');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to assign role');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      await adminApi.deleteUser(userId, ctxHeaders);
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setToast('User deleted');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete user');
    }
  };

  // Handlers: Roles
  const openCreateRole = () => {
    setEditingRole(null);
    setRoleDraft({
      code: '',
      name: '',
      department: 'SERVICE_DESK',
      description: '',
      active: true,
      permissionCodes: [],
    });
    setRoleDialogOpen(true);
  };

  const openEditRole = (r: RoleResponse) => {
    setEditingRole(r);
    setRoleDraft({
      code: r.code,
      name: r.name,
      department: r.department,
      description: r.description || '',
      active: r.active,
      permissionCodes: r.permissions.map((p) => p.code),
    });
    setRoleDialogOpen(true);
  };

  const handleSaveRole = async () => {
    if (!roleDraft.code.trim() || !roleDraft.name.trim()) return;
    try {
      if (editingRole) {
        const updated = await adminApi.updateRole(editingRole.id, roleDraft, ctxHeaders);
        setRoles((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        setToast('Role updated');
      } else {
        const created = await adminApi.createRole(roleDraft, ctxHeaders);
        setRoles((prev) => [...prev, created]);
        setToast('Role created');
      }
      setRoleDialogOpen(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save role');
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      await adminApi.deleteRole(roleId, ctxHeaders);
      setRoles((prev) => prev.filter((r) => r.id !== roleId));
      setToast('Role deleted');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete role');
    }
  };

  // Handlers: Permissions
  const handleSelectRoleForPerms = (roleId: string) => {
    setSelectedRoleId(roleId);
    const role = roles.find((r) => r.id === roleId);
    setSelectedPermCodes(new Set(role ? role.permissions.map((p) => p.code) : []));
  };

  const togglePermission = (code: string) => {
    setSelectedPermCodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
  };

  const handleSavePermissions = async () => {
    if (!selectedRoleId) return;
    setSavingPerms(true);
    try {
      const updated = await adminApi.updateRolePermissions(
        selectedRoleId,
        Array.from(selectedPermCodes),
        ctxHeaders
      );
      setRoles((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setToast(`Permissions updated for ${updated.name}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save permissions');
    } finally {
      setSavingPerms(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading Admin" />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <KpiHeader
        title="CRM Admin"
        subtitle="Configure Google & Meta ad engines, manage failure queries, users, roles, and permissions"
        icon={<ShieldCheck size={22} />}
        kpis={[
          { label: 'Active Users', value: users.filter((u) => u.status === 'ACTIVE').length, tone: 'primary', icon: <Users size={15} /> },
          { label: 'CRM Roles', value: roles.length, tone: 'secondary', icon: <UserCheck size={15} /> },
          { label: 'Ad Engines Enabled', value: adEngines.filter((e) => e.enabled).length, tone: 'success', icon: <Settings2 size={15} /> },
          { label: 'Open Failure Queries', value: openFailureCount, tone: openFailureCount > 0 ? 'error' : 'info', icon: <AlertTriangle size={15} /> },
        ]}
      />

      <Box sx={{ borderBottom: `1px solid ${t.border}`, mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Configuration & Failure Queries" icon={<Settings2 size={15} />} iconPosition="start" />
          <Tab label="Users & Roles" icon={<Users size={15} />} iconPosition="start" />
          <Tab label="Permissions" icon={<KeyRound size={15} />} iconPosition="start" />
        </Tabs>
      </Box>

      {/* TAB 0: Configuration (Google & Meta) + Failure Queries */}
      {tab === 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Grid container spacing={2.5}>
            {(['GOOGLE', 'META'] as AdProvider[]).map((provider) => {
              const live = adEngines.find((e) => e.provider === provider);
              const draft = engineDrafts[provider];
              const isGoogle = provider === 'GOOGLE';
              return (
                <Grid item xs={12} md={6} key={provider}>
                  <SectionCard
                    title={isGoogle ? 'Google Ads Engine' : 'Meta (Facebook / Instagram) Ads Engine'}
                    action={
                      <StatusChip
                        label={live?.oauthStatus || 'DISCONNECTED'}
                        tone={statusTone(live?.oauthStatus || 'DISCONNECTED')}
                      />
                    }
                  >
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={Boolean(draft.enabled)}
                            onChange={(e) =>
                              setEngineDrafts((prev) => ({
                                ...prev,
                                [provider]: { ...prev[provider], enabled: e.target.checked },
                              }))
                            }
                          />
                        }
                        label={`Enable ${isGoogle ? 'Google Ads' : 'Meta Ads'} integration`}
                      />
                      <TextField
                        size="small"
                        label={isGoogle ? 'Google Ads Customer ID' : 'Meta Ad Account ID'}
                        value={draft.accountId || ''}
                        onChange={(e) =>
                          setEngineDrafts((prev) => ({
                            ...prev,
                            [provider]: { ...prev[provider], accountId: e.target.value },
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        size="small"
                        label={isGoogle ? 'Login Customer / Manager ID' : 'Meta Business Manager ID'}
                        value={draft.businessOrManagerId || ''}
                        onChange={(e) =>
                          setEngineDrafts((prev) => ({
                            ...prev,
                            [provider]: { ...prev[provider], businessOrManagerId: e.target.value },
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        size="small"
                        label={isGoogle ? 'Conversion Action ID' : 'Meta Pixel / Lead Form ID'}
                        value={draft.pixelOrConversionId || ''}
                        onChange={(e) =>
                          setEngineDrafts((prev) => ({
                            ...prev,
                            [provider]: { ...prev[provider], pixelOrConversionId: e.target.value },
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        size="small"
                        label="Lead Webhook Callback URL"
                        value={draft.webhookUrl || ''}
                        onChange={(e) =>
                          setEngineDrafts((prev) => ({
                            ...prev,
                            [provider]: { ...prev[provider], webhookUrl: e.target.value },
                          }))
                        }
                        fullWidth
                      />
                      <TextField
                        size="small"
                        type="number"
                        label="Sync Interval (minutes)"
                        value={draft.syncIntervalMinutes ?? 240}
                        onChange={(e) =>
                          setEngineDrafts((prev) => ({
                            ...prev,
                            [provider]: {
                              ...prev[provider],
                              syncIntervalMinutes: Number(e.target.value) || 240,
                            },
                          }))
                        }
                        fullWidth
                      />
                      {live?.connectedEmail && (
                        <Typography variant="caption" color="text.secondary">
                          Connected OAuth account: {live.connectedEmail}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                        <Button
                          variant="outlined"
                          onClick={() => handleConnectOAuth(provider)}
                        >
                          {live?.oauthStatus === 'CONNECTED'
                            ? `Reconnect ${provider}`
                            : `Connect ${provider}`}
                        </Button>
                        <Button
                          variant="contained"
                          onClick={() => handleSaveAdEngine(provider)}
                          disabled={savingEngine === provider}
                        >
                          {savingEngine === provider ? 'Saving...' : `Save ${provider} Config`}
                        </Button>
                      </Box>
                    </Box>
                  </SectionCard>
                </Grid>
              );
            })}
          </Grid>

          <SectionCard
            title="Google & Meta Failure Queries (Marketing Escalations)"
            action={
              <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Provider</InputLabel>
                  <Select
                    label="Provider"
                    value={fqProviderFilter}
                    onChange={(e) => setFqProviderFilter(e.target.value)}
                  >
                    <MenuItem value="ALL">All</MenuItem>
                    <MenuItem value="GOOGLE">Google</MenuItem>
                    <MenuItem value="META">Meta</MenuItem>
                  </Select>
                </FormControl>
                <FormControl size="small" sx={{ minWidth: 130 }}>
                  <InputLabel>Status</InputLabel>
                  <Select
                    label="Status"
                    value={fqStatusFilter}
                    onChange={(e) => setFqStatusFilter(e.target.value)}
                  >
                    <MenuItem value="ALL">All</MenuItem>
                    {FAILURE_STATUSES.map((s) => (
                      <MenuItem key={s} value={s}>
                        {s.replace('_', ' ')}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Button variant="outlined" onClick={() => setFqCreateOpen(true)}>
                  <Plus size={14} style={{ marginRight: 6 }} /> Report Issue
                </Button>
              </Box>
            }
          >
            {filteredFailureQueries.length === 0 ? (
              <EmptyState
                title="No failure queries"
                description="Google and Meta integration issues reported by the marketing team will appear here."
              />
            ) : (
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Provider</TableCell>
                    <TableCell>Title & Description</TableCell>
                    <TableCell>Error Code</TableCell>
                    <TableCell>Severity</TableCell>
                    <TableCell>Reported By</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell align="right">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredFailureQueries.map((q) => (
                    <TableRow key={q.id} hover>
                      <TableCell>
                        <StatusChip label={q.provider} tone={q.provider === 'GOOGLE' ? 'info' : 'secondary'} dot={false} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>{q.title}</Typography>
                        <Typography variant="caption" color="text.secondary">{q.description}</Typography>
                        {q.resolutionNotes && (
                          <Typography variant="caption" display="block" color="success.main">
                            Resolution: {q.resolutionNotes}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>{q.errorCode || '—'}</TableCell>
                      <TableCell>
                        <StatusChip label={q.severity} tone={statusTone(q.severity)} />
                      </TableCell>
                      <TableCell>{q.reportedByName || 'Marketing Team'}</TableCell>
                      <TableCell>
                        <StatusChip label={q.status} tone={statusTone(q.status)} />
                      </TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setFqResolveTarget(q);
                            setFqResolveStatus(q.status === 'OPEN' ? 'IN_PROGRESS' : 'RESOLVED');
                            setFqResolveNotes(q.resolutionNotes || '');
                          }}
                        >
                          <CheckCircle2 size={14} style={{ marginRight: 4 }} /> Update
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </SectionCard>
        </Box>
      )}

      {/* TAB 1: Users & Roles */}
      {tab === 1 && (
        <Grid container spacing={2.5}>
          <Grid item xs={12} lg={7}>
            <SectionCard
              title="CRM Users"
              action={
                <Button variant="contained" onClick={openCreateUser}>
                  <Plus size={14} style={{ marginRight: 6 }} /> Create User
                </Button>
              }
            >
              {users.length === 0 ? (
                <EmptyState
                  title="No users yet"
                  description="Create CRM users for Manager, Service Desk, Content Manager, or Admin departments."
                />
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name & Email</TableCell>
                      <TableCell>Department</TableCell>
                      <TableCell>Assigned Role</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell align="right">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id} hover>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>{u.fullName}</Typography>
                          <Typography variant="caption" color="text.secondary">{u.email}</Typography>
                        </TableCell>
                        <TableCell>
                          <StatusChip label={u.department} tone="info" dot={false} />
                        </TableCell>
                        <TableCell>
                          <Select
                            size="small"
                            value={u.roleId || ''}
                            displayEmpty
                            onChange={(e) => {
                              if (e.target.value) handleQuickRoleAssign(u.id, e.target.value);
                            }}
                            sx={{ minWidth: 160 }}
                          >
                            <MenuItem value="" disabled>
                              Select role
                            </MenuItem>
                            {roles.map((r) => (
                              <MenuItem key={r.id} value={r.id}>
                                {r.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </TableCell>
                        <TableCell>
                          <StatusChip label={u.status} tone={statusTone(u.status)} />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => openEditUser(u)} aria-label="Edit user">
                            <Pencil size={15} />
                          </IconButton>
                          <IconButton size="small" onClick={() => handleDeleteUser(u.id)} aria-label="Delete user">
                            <Trash2 size={15} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </SectionCard>
          </Grid>

          <Grid item xs={12} lg={5}>
            <SectionCard
              title="Roles"
              action={
                <Button variant="outlined" onClick={openCreateRole}>
                  <Plus size={14} style={{ marginRight: 6 }} /> Create Role
                </Button>
              }
            >
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {roles.map((r) => (
                  <Box
                    key={r.id}
                    sx={{
                      p: 1.5,
                      borderRadius: `${t.radius.md}px`,
                      border: `1px solid ${t.border}`,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="body2" fontWeight={600}>{r.name}</Typography>
                        <StatusChip label={r.department} tone="neutral" dot={false} />
                        {r.systemRole && <StatusChip label="SYSTEM" tone="info" dot={false} />}
                      </Box>
                      {r.description && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {r.description}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary">
                        {r.userCount} users · {r.permissions.length} permissions
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => openEditRole(r)} aria-label="Edit role">
                        <Pencil size={14} />
                      </IconButton>
                      {!r.systemRole && (
                        <IconButton size="small" onClick={() => handleDeleteRole(r.id)} aria-label="Delete role">
                          <Trash2 size={14} />
                        </IconButton>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            </SectionCard>
          </Grid>
        </Grid>
      )}

      {/* TAB 2: Permissions Matrix */}
      {tab === 2 && (
        <SectionCard
          title="Role Access Control & Permissions"
          action={
            <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel>Select Role</InputLabel>
                <Select
                  label="Select Role"
                  value={selectedRoleId}
                  onChange={(e) => handleSelectRoleForPerms(e.target.value)}
                >
                  {roles.map((r) => (
                    <MenuItem key={r.id} value={r.id}>
                      {r.name} ({r.code})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button variant="contained" onClick={handleSavePermissions} disabled={savingPerms || !selectedRoleId}>
                {savingPerms ? 'Saving...' : 'Save Permissions'}
              </Button>
            </Box>
          }
        >
          <Grid container spacing={2.5}>
            {Object.entries(groupedPermissions).map(([moduleName, perms]) => (
              <Grid item xs={12} md={6} key={moduleName}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: `${t.radius.md}px`,
                    border: `1px solid ${t.border}`,
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                    {moduleName.replace(/_/g, ' ')}
                  </Typography>
                  {perms.map((p) => (
                    <Box key={p.id} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
                      <Checkbox
                        size="small"
                        checked={selectedPermCodes.has(p.code)}
                        onChange={() => togglePermission(p.code)}
                        sx={{ pt: 0.25 }}
                      />
                      <Box>
                        <Typography variant="body2" fontWeight={500}>{p.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {p.description || p.code}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Grid>
            ))}
          </Grid>
        </SectionCard>
      )}

      {/* Dialog: Create/Edit User */}
      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingUser ? 'Edit User' : 'Create User'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
          <TextField
            label="Full Name"
            size="small"
            value={userDraft.fullName}
            onChange={(e) => setUserDraft((p) => ({ ...p, fullName: e.target.value }))}
            required
          />
          <TextField
            label="Email"
            type="email"
            size="small"
            value={userDraft.email}
            onChange={(e) => setUserDraft((p) => ({ ...p, email: e.target.value }))}
            required
          />
          <TextField
            label="Phone"
            size="small"
            value={userDraft.phone || ''}
            onChange={(e) => setUserDraft((p) => ({ ...p, phone: e.target.value }))}
          />
          <TextField
            label={editingUser ? 'New Password (optional)' : 'Password (min 6 chars)'}
            type="password"
            size="small"
            value={userDraft.password || ''}
            onChange={(e) => setUserDraft((p) => ({ ...p, password: e.target.value }))}
            required={!editingUser}
          />
          {userDraft.department === 'SERVICE_DESK' && (
            <TextField
              label="Shift Window (optional)"
              size="small"
              placeholder="e.g., 9:00 AM - 6:00 PM"
              value={userDraft.shiftWindow || ''}
              onChange={(e) => setUserDraft((p) => ({ ...p, shiftWindow: e.target.value }))}
            />
          )}
          {userDraft.department === 'CONTENT_MANAGER' && (
            <TextField
              label="Primary Channel (optional)"
              size="small"
              placeholder="e.g., GOOGLE, META, BLOGS"
              value={userDraft.primaryChannel || ''}
              onChange={(e) => setUserDraft((p) => ({ ...p, primaryChannel: e.target.value }))}
            />
          )}
          {userDraft.department === 'MANAGER' && (
            <TextField
              label="Department Scope (optional)"
              size="small"
              placeholder="e.g., ALL, ORTHOPEDICS"
              value={userDraft.departmentScope || ''}
              onChange={(e) => setUserDraft((p) => ({ ...p, departmentScope: e.target.value }))}
            />
          )}
          <FormControl size="small">
            <InputLabel>Department</InputLabel>
            <Select
              label="Department"
              value={userDraft.department}
              onChange={(e) => setUserDraft((p) => ({ ...p, department: e.target.value as DepartmentType }))}
            >
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small">
            <InputLabel>Role</InputLabel>
            <Select
              label="Role"
              value={userDraft.roleId || ''}
              onChange={(e) => setUserDraft((p) => ({ ...p, roleId: e.target.value }))}
            >
              <MenuItem value="">Unassigned</MenuItem>
              {roles.map((r) => (
                <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl size="small">
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={userDraft.status || 'ACTIVE'}
              onChange={(e) => setUserDraft((p) => ({ ...p, status: e.target.value as UserStatus }))}
            >
              {USER_STATUSES.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setUserDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveUser}>
            {editingUser ? 'Save Changes' : 'Create User'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Create/Edit Role */}
      <Dialog open={roleDialogOpen} onClose={() => setRoleDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingRole ? 'Edit Role' : 'Create Role'}</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
          <TextField
            label="Role Code"
            size="small"
            value={roleDraft.code}
            disabled={Boolean(editingRole?.systemRole)}
            onChange={(e) => setRoleDraft((p) => ({ ...p, code: e.target.value }))}
            helperText="Example: SENIOR_SERVICE_DESK"
            required
          />
          <TextField
            label="Role Name"
            size="small"
            value={roleDraft.name}
            onChange={(e) => setRoleDraft((p) => ({ ...p, name: e.target.value }))}
            required
          />
          <FormControl size="small">
            <InputLabel>Department</InputLabel>
            <Select
              label="Department"
              value={roleDraft.department}
              onChange={(e) => setRoleDraft((p) => ({ ...p, department: e.target.value as DepartmentType }))}
            >
              {DEPARTMENTS.map((d) => (
                <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Description"
            size="small"
            multiline
            rows={2}
            value={roleDraft.description || ''}
            onChange={(e) => setRoleDraft((p) => ({ ...p, description: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setRoleDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveRole}>
            {editingRole ? 'Save Role' : 'Create Role'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Report Failure Query */}
      <Dialog open={fqCreateOpen} onClose={() => setFqCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Report Google / Meta Failure Query</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
          <FormControl size="small">
            <InputLabel>Provider</InputLabel>
            <Select
              label="Provider"
              value={fqDraft.provider}
              onChange={(e) => setFqDraft((p) => ({ ...p, provider: e.target.value as AdProvider }))}
            >
              <MenuItem value="GOOGLE">Google</MenuItem>
              <MenuItem value="META">Meta</MenuItem>
            </Select>
          </FormControl>
          <TextField
            label="Issue Title"
            size="small"
            value={fqDraft.title}
            onChange={(e) => setFqDraft((p) => ({ ...p, title: e.target.value }))}
            required
          />
          <TextField
            label="Error Code (optional)"
            size="small"
            value={fqDraft.errorCode || ''}
            onChange={(e) => setFqDraft((p) => ({ ...p, errorCode: e.target.value }))}
          />
          <FormControl size="small">
            <InputLabel>Severity</InputLabel>
            <Select
              label="Severity"
              value={fqDraft.severity || 'MEDIUM'}
              onChange={(e) => setFqDraft((p) => ({ ...p, severity: e.target.value as FailureSeverity }))}
            >
              {SEVERITIES.map((s) => (
                <MenuItem key={s} value={s}>{s}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Description"
            size="small"
            multiline
            rows={3}
            value={fqDraft.description}
            onChange={(e) => setFqDraft((p) => ({ ...p, description: e.target.value }))}
            required
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setFqCreateOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreateFailureQuery}>Submit to Admin</Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Resolve Failure Query */}
      <Dialog open={Boolean(fqResolveTarget)} onClose={() => setFqResolveTarget(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Update Failure Query Status</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: '12px !important' }}>
          <FormControl size="small">
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={fqResolveStatus}
              onChange={(e) => setFqResolveStatus(e.target.value as FailureStatus)}
            >
              {FAILURE_STATUSES.map((s) => (
                <MenuItem key={s} value={s}>{s.replace('_', ' ')}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Resolution Notes"
            size="small"
            multiline
            rows={3}
            value={fqResolveNotes}
            onChange={(e) => setFqResolveNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setFqResolveTarget(null)}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateFailureStatus}>Save Status</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={Boolean(toast)} autoHideDuration={3000} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
