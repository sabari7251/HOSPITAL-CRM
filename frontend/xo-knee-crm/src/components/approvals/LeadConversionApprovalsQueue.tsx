import React, { useState } from 'react';
import {
  Alert,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { Button } from '@xo-knee/shared';
import { CheckCircle2, Eye, XCircle } from 'lucide-react';
import { approvalsApi, type LeadConversionApprovalItem } from '../../api/approvalsApi';
import { EmptyState, SectionCard, StatusChip } from '../crm';

interface LeadConversionApprovalsQueueProps {
  items: LeadConversionApprovalItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const LeadConversionApprovalsQueue: React.FC<LeadConversionApprovalsQueueProps> = ({
  items,
  onRefresh,
  onToast,
}) => {
  const [selected, setSelected] = useState<LeadConversionApprovalItem | null>(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApprove = async (item: LeadConversionApprovalItem) => {
    setBusy(true);
    setError(null);
    try {
      await approvalsApi.approveLeadConversion(item.id, 'Manager');
      setSelected(null);
      onToast(`Lead "${item.leadName}" approved and converted!`);
      await onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to approve conversion');
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!selected || !rejectReason.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await approvalsApi.rejectLeadConversion(selected.id, rejectReason.trim(), 'Manager');
      setSelected(null);
      setRejectMode(false);
      setRejectReason('');
      onToast(`Conversion request for "${selected.leadName}" rejected`);
      await onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to reject conversion');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SectionCard title="Lead Conversion Approvals">
        {items.length === 0 ? (
          <EmptyState
            title="No lead conversion requests"
            description="When Service Desk requests to convert a Qualified lead, the full lead cycle and all stage reasons appear here."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Lead</TableCell>
                <TableCell>Preferred Service</TableCell>
                <TableCell>Service Desk</TableCell>
                <TableCell>Conversion Reason</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Review</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {item.leadName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.mobileNumber || item.email || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>{item.preferredService || '—'}</TableCell>
                  <TableCell>{item.assignedToUserName || item.requestedBy || 'Service Desk'}</TableCell>
                  <TableCell sx={{ maxWidth: 260 }}>
                    <Typography variant="body2" noWrap>
                      {item.requestReason}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <StatusChip
                      label={item.status}
                      tone={item.status === 'APPROVED' ? 'success' : item.status === 'REJECTED' ? 'error' : 'warning'}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setSelected(item);
                        setRejectMode(false);
                        setRejectReason('');
                        setError(null);
                      }}
                    >
                      <Eye size={14} style={{ marginRight: 6 }} /> Review Lead Cycle
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        <DialogTitle>Lead Conversion Review — {selected?.leadName}</DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {selected && (
            <Stack spacing={2}>
              <Stack direction="row" spacing={3} flexWrap="wrap">
                <Typography variant="body2">
                  <strong>Mobile:</strong> {selected.mobileNumber || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Email:</strong> {selected.email || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Preferred Service:</strong> {selected.preferredService || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Service Desk:</strong> {selected.assignedToUserName || selected.requestedBy || 'Service Desk'}
                </Typography>
              </Stack>

              <Divider />

              <Box>
                <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                  Complete Lead Lifecycle & Stage Reasons
                </Typography>
                {selected.stageHistory.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No prior stage transitions recorded.
                  </Typography>
                ) : (
                  <Stack spacing={1.25}>
                    {selected.stageHistory.map((h) => (
                      <Box
                        key={h.id}
                        sx={{
                          p: 1.5,
                          borderRadius: 1.5,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'background.default',
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                          <Typography variant="body2" fontWeight={700}>
                            {h.fromStatus} → {h.toStatus}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(h.createdAt).toLocaleString()} {h.changedBy ? `· ${h.changedBy}` : ''}
                          </Typography>
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          <strong>Reason:</strong> {h.reason}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Box>

              <Alert severity="info">
                <strong>Requested Qualified → Converted Reason:</strong> {selected.requestReason}
              </Alert>

              {selected.reviewNote && (
                <Alert severity="error">
                  <strong>Manager Rejection Note:</strong> {selected.reviewNote}
                </Alert>
              )}

              {rejectMode && (
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  rows={2}
                  label="Rejection Reason *"
                  placeholder="Explain why conversion cannot be approved yet..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              )}
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setSelected(null)}>
            Close
          </Button>
          {selected?.status === 'PENDING' && (
            <>
              {rejectMode ? (
                <Button variant="contained" color="error" onClick={handleReject} disabled={busy || !rejectReason.trim()}>
                  Confirm Reject
                </Button>
              ) : (
                <>
                  <Button variant="outlined" color="error" onClick={() => setRejectMode(true)} disabled={busy}>
                    <XCircle size={15} style={{ marginRight: 6 }} /> Reject
                  </Button>
                  <Button variant="contained" onClick={() => handleApprove(selected)} disabled={busy}>
                    <CheckCircle2 size={15} style={{ marginRight: 6 }} /> {busy ? 'Approving...' : 'Approve Conversion'}
                  </Button>
                </>
              )}
            </>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};
