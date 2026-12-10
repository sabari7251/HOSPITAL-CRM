import React, { useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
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
import { approvalsApi, type AdApprovalItem } from '../../api/approvalsApi';
import { EmptyState, SectionCard, StatusChip } from '../crm';

interface AdApprovalsQueueProps {
  items: AdApprovalItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}

export const AdApprovalsQueue: React.FC<AdApprovalsQueueProps> = ({ items, onRefresh, onToast }) => {
  const [selected, setSelected] = useState<AdApprovalItem | null>(null);
  const [rejectMode, setRejectMode] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApprove = async (item: AdApprovalItem) => {
    setBusy(true);
    setError(null);
    try {
      await approvalsApi.approveAd(item.id, 'Manager');
      setSelected(null);
      onToast(`Ad "${item.adName}" approved and published to ${item.provider}!`);
      await onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to approve & publish ad');
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!selected || !rejectReason.trim()) return;
    setBusy(true);
    setError(null);
    try {
      await approvalsApi.rejectAd(selected.id, rejectReason.trim(), 'Manager');
      setSelected(null);
      setRejectMode(false);
      setRejectReason('');
      onToast(`Ad "${selected.adName}" rejected`);
      await onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to reject ad');
    } finally {
      setBusy(false);
    }
  };

  const payload = selected?.payload || {};
  const headlines: string[] = Array.isArray(payload.headlines)
    ? (payload.headlines as string[])
    : typeof payload.headline === 'string'
      ? [payload.headline]
      : [];
  const descriptions: string[] = Array.isArray(payload.descriptions)
    ? (payload.descriptions as string[])
    : typeof payload.primaryText === 'string'
      ? [payload.primaryText]
      : [];
  const finalUrls: string[] = Array.isArray(payload.finalUrls)
    ? (payload.finalUrls as string[])
    : typeof payload.linkUrl === 'string'
      ? [payload.linkUrl]
      : [];

  return (
    <>
      <SectionCard title="Digital Marketing Ad Approvals">
        {items.length === 0 ? (
          <EmptyState
            title="No ad approval requests"
            description="Ads submitted by Content Managers will appear here with full creative details for Manager approval."
          />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Ad Name</TableCell>
                <TableCell>Platform</TableCell>
                <TableCell>Campaign / Group</TableCell>
                <TableCell>Requested By</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Review</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{item.adName}</TableCell>
                  <TableCell>
                    <Chip label={`${item.provider} · ${item.requestType.replace(/_/g, ' ')}`} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{item.campaignName || 'New Campaign'}</Typography>
                    {item.groupName && (
                      <Typography variant="caption" color="text.secondary">
                        {item.groupName}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>{item.requestedBy || 'Content Manager'}</TableCell>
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
                      <Eye size={14} style={{ marginRight: 6 }} /> Review Full Ad
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <Dialog open={!!selected} onClose={() => setSelected(null)} maxWidth="md" fullWidth>
        <DialogTitle>
          Review Ad Submission — {selected?.adName}
        </DialogTitle>
        <DialogContent dividers>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}
          {selected && (
            <Grid container spacing={2.5}>
              {(selected.previewImageUrl || typeof payload.imageUrl === 'string') && (
                <Grid item xs={12} md={5}>
                  <Box
                    component="img"
                    src={selected.previewImageUrl || (payload.imageUrl as string)}
                    alt={selected.adName}
                    sx={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
                  />
                </Grid>
              )}
              <Grid item xs={12} md={selected.previewImageUrl || typeof payload.imageUrl === 'string' ? 7 : 12}>
                <Stack spacing={1.25}>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip label={selected.provider} size="small" color="primary" />
                    <Chip label={selected.requestType.replace(/_/g, ' ')} size="small" variant="outlined" />
                    <StatusChip
                      label={selected.status}
                      tone={selected.status === 'APPROVED' ? 'success' : selected.status === 'REJECTED' ? 'error' : 'warning'}
                    />
                  </Stack>

                  <Typography variant="body2">
                    <strong>Campaign:</strong> {selected.campaignName || (payload.campaignName as string) || '—'}
                    {selected.groupName ? ` · Group/Ad Set: ${selected.groupName}` : ''}
                  </Typography>

                  {typeof payload.businessName === 'string' && (
                    <Typography variant="body2">
                      <strong>Business Name:</strong> {payload.businessName}
                    </Typography>
                  )}

                  {typeof payload.longHeadline === 'string' && (
                    <Typography variant="body2">
                      <strong>Long Headline:</strong> {payload.longHeadline}
                    </Typography>
                  )}

                  {headlines.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        HEADLINES
                      </Typography>
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" sx={{ mt: 0.5 }}>
                        {headlines.map((h, i) => (
                          <Chip key={i} label={h} size="small" />
                        ))}
                      </Stack>
                    </Box>
                  )}

                  {descriptions.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        PRIMARY TEXT / DESCRIPTIONS
                      </Typography>
                      {descriptions.map((d, i) => (
                        <Typography key={i} variant="body2" sx={{ mt: 0.5 }}>
                          • {d}
                        </Typography>
                      ))}
                    </Box>
                  )}

                  {finalUrls.length > 0 && (
                    <Typography variant="body2">
                      <strong>Destination URL:</strong> {finalUrls.join(', ')}
                    </Typography>
                  )}

                  {typeof payload.callToActionType === 'string' && (
                    <Typography variant="body2">
                      <strong>Call to Action:</strong> {payload.callToActionType}
                    </Typography>
                  )}

                  {typeof payload.leadFormId === 'string' && payload.leadFormId && (
                    <Typography variant="body2">
                      <strong>Linked Lead Form ID:</strong> {payload.leadFormId}
                    </Typography>
                  )}

                  {typeof payload.dailyBudget !== 'undefined' && (
                    <Typography variant="body2">
                      <strong>Daily Budget:</strong> {String(payload.dailyBudget)} · <strong>Goal:</strong> {String(payload.optimizationGoal || '—')}
                    </Typography>
                  )}

                  {selected.rejectionReason && (
                    <Alert severity="error">
                      <strong>Rejection Reason:</strong> {selected.rejectionReason}
                    </Alert>
                  )}
                </Stack>
              </Grid>
            </Grid>
          )}

          {rejectMode && (
            <>
              <Divider sx={{ my: 2 }} />
              <TextField
                fullWidth
                size="small"
                multiline
                rows={2}
                label="Rejection Reason *"
                placeholder="Explain what the Content Manager should change..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setSelected(null)}>
            Close
          </Button>
          {selected?.status === 'PENDING_APPROVAL' && (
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
                    <CheckCircle2 size={15} style={{ marginRight: 6 }} /> {busy ? 'Publishing...' : 'Approve & Publish'}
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
