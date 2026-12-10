import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, CircularProgress, Drawer, Grid, IconButton, MenuItem, Select, Snackbar, TextField, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Plus, Briefcase, TrendingUp, DollarSign, Trophy, X, GripVertical } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dealApi, pipelineApi, type Deal, type Pipeline, type Stage } from '../api/crmClient';
import { KpiHeader, OwnerAvatar, StatusChip, crmTokens, toneColor, type Tone } from '../components/crm';

const HEALTH_TONE: Record<string, Tone> = { GREEN: 'success', AMBER: 'warning', RED: 'error' };

const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const emptyDeal = (pipelineId: string, stageId: string): Partial<Deal> => ({
  name: '', pipelineId, stageId, amount: undefined, currency: 'INR', expectedCloseDate: '',
});

/**
 * DealsBoard — accessible Kanban pipeline, upgraded to the world-class shell.
 * Preserves the full DnD + keyboard carry (Enter pick up, arrows move, Enter
 * drop, Esc cancel) + aria-live announcements + optimistic moveStage + default
 * pipeline seeding. Adds KPI header, stage totals, richer cards, create drawer.
 */
const DealsBoard: React.FC = () => {
  const theme = useTheme();
  const t = crmTokens(theme);
  const navigate = useNavigate();

  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [pipelineId, setPipelineId] = useState<string>('');
  const [stages, setStages] = useState<Stage[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [announce, setAnnounce] = useState('');

  const [carriedDealId, setCarriedDealId] = useState<string | null>(null);
  const draggedDealId = useRef<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [form, setForm] = useState<Partial<Deal>>({});
  const [saving, setSaving] = useState(false);

  const loadBoard = useCallback(async (pid: string) => {
    setLoading(true);
    setError(null);
    try {
      const [stg, dls] = await Promise.all([pipelineApi.getStages(pid), dealApi.byPipeline(pid)]);
      setStages([...stg].sort((a, b) => a.displayOrder - b.displayOrder));
      setDeals(dls);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load board');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        let pl = await pipelineApi.getAll();
        if (pl.length === 0) {
          await pipelineApi.seedDefault();
          pl = await pipelineApi.getAll();
        }
        if (!active) return;
        setPipelines(pl);
        const def = pl.find((p) => p.isDefault) || pl[0];
        if (def) {
          setPipelineId(def.id);
          await loadBoard(def.id);
        } else {
          setLoading(false);
        }
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : 'Failed to load pipelines');
          setLoading(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [loadBoard]);

  const dealsByStage = useMemo(() => {
    const map: Record<string, Deal[]> = {};
    stages.forEach((s) => (map[s.id] = []));
    deals.forEach((d) => {
      if (map[d.stageId]) map[d.stageId].push(d);
    });
    return map;
  }, [stages, deals]);

  const stageIndex = (stageId: string) => stages.findIndex((s) => s.id === stageId);
  const stageValue = (stageId: string) => (dealsByStage[stageId] || []).reduce((sum, d) => sum + (d.amount || 0), 0);

  const moveDeal = useCallback(
    async (dealId: string, toStageId: string) => {
      const deal = deals.find((d) => d.id === dealId);
      if (!deal || deal.stageId === toStageId) return;
      const fromStageId = deal.stageId;
      const toStage = stages.find((s) => s.id === toStageId);
      setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stageId: toStageId } : d)));
      setAnnounce(`Moved ${deal.name} to ${toStage?.name ?? 'stage'}`);
      try {
        const updated = await dealApi.moveStage(dealId, toStageId);
        setDeals((prev) => prev.map((d) => (d.id === dealId ? updated : d)));
      } catch (e) {
        setDeals((prev) => prev.map((d) => (d.id === dealId ? { ...d, stageId: fromStageId } : d)));
        setError(e instanceof Error ? e.message : 'Failed to move deal');
      }
    },
    [deals, stages],
  );

  const onCardKeyDown = (e: React.KeyboardEvent, deal: Deal) => {
    const idx = stageIndex(deal.stageId);
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (carriedDealId === deal.id) {
        setCarriedDealId(null);
        setAnnounce(`Dropped ${deal.name} in ${stages[idx]?.name}`);
      } else {
        setCarriedDealId(deal.id);
        setAnnounce(`Picked up ${deal.name}. Use left and right arrows to move between stages, Enter to drop, Escape to cancel.`);
      }
    } else if (e.key === 'Escape' && carriedDealId === deal.id) {
      setCarriedDealId(null);
      setAnnounce(`Cancelled moving ${deal.name}`);
    } else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && carriedDealId === deal.id) {
      e.preventDefault();
      const next = e.key === 'ArrowRight' ? idx + 1 : idx - 1;
      if (next >= 0 && next < stages.length) void moveDeal(deal.id, stages[next].id);
    }
  };

  const openCreate = () => {
    if (!stages.length) return;
    setForm(emptyDeal(pipelineId, stages[0].id));
    setDrawerOpen(true);
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const created = await dealApi.create(form);
      setDeals((prev) => [...prev, created]);
      setDrawerOpen(false);
      setToast('Deal created');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create deal');
    } finally {
      setSaving(false);
    }
  };

  const kpis = useMemo(() => {
    const open = deals.filter((d) => d.status === 'OPEN' || !d.status);
    const won = deals.filter((d) => d.status === 'WON');
    const openValue = open.reduce((s, d) => s + (d.amount || 0), 0);
    const wonValue = won.reduce((s, d) => s + (d.amount || 0), 0);
    return [
      { label: 'Open deals', value: open.length, tone: 'primary' as Tone, icon: <Briefcase size={15} /> },
      { label: 'Pipeline value', value: inr(openValue), tone: 'info' as Tone, icon: <TrendingUp size={15} /> },
      { label: 'Won', value: won.length, tone: 'success' as Tone, icon: <Trophy size={15} /> },
      { label: 'Won value', value: inr(wonValue), tone: 'warning' as Tone, icon: <DollarSign size={15} /> },
    ];
  }, [deals]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading pipeline" />
      </Box>
    );
  }

  return (
    <Box component="main" aria-label="Deals pipeline board" sx={{ p: 3 }}>
      <Box aria-live="polite" sx={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>
        {announce}
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader
        title="Deals"
        subtitle="Your sales pipeline at a glance"
        icon={<Briefcase size={22} />}
        kpis={kpis}
        primaryAction={{ label: 'New Deal', icon: <Plus size={16} />, onClick: openCreate }}
        secondaryActions={
          <Select
            size="small"
            value={pipelineId}
            onChange={(e) => {
              setPipelineId(e.target.value);
              void loadBoard(e.target.value);
            }}
            inputProps={{ 'aria-label': 'Select pipeline' }}
            sx={{ borderRadius: `${t.radius.sm}px`, minWidth: 160 }}
          >
            {pipelines.map((p) => (
              <MenuItem key={p.id} value={p.id}>{p.name}</MenuItem>
            ))}
          </Select>
        }
      />

      <Box
        role="list"
        aria-label="Pipeline stages"
        sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2, alignItems: 'flex-start' }}
      >
        {stages.map((stage) => {
          const columnDeals = dealsByStage[stage.id] || [];
          const accent = stage.color || theme.palette.primary.main;
          return (
            <Box
              key={stage.id}
              role="listitem"
              aria-label={`${stage.name} stage, ${columnDeals.length} deals`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (draggedDealId.current) {
                  void moveDeal(draggedDealId.current, stage.id);
                  draggedDealId.current = null;
                }
              }}
              sx={{
                minWidth: 300,
                width: 300,
                borderRadius: `${t.radius.lg}px`,
                border: `1px solid ${t.border}`,
                bgcolor: t.surface.sunken,
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '74vh',
              }}
            >
              <Box sx={{ p: 1.75, borderBottom: `1px solid ${t.border}` }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: 999, bgcolor: accent }} />
                    <Typography sx={{ fontWeight: 700, fontSize: 13.5 }}>{stage.name}</Typography>
                  </Box>
                  <Box sx={{ fontSize: 11.5, fontWeight: 700, px: 0.9, borderRadius: 999, bgcolor: t.surface.raised, border: `1px solid ${t.border}`, color: 'text.secondary' }}>
                    {columnDeals.length}
                  </Box>
                </Box>
                <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: 'text.primary', mt: 0.75 }}>
                  {inr(stageValue(stage.id))}
                </Typography>
                <Typography sx={{ fontSize: 11, color: 'text.secondary' }}>{stage.probability}% probability</Typography>
              </Box>

              <Box sx={{ p: 1.25, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 1 }}>
                {columnDeals.map((deal) => {
                  const carried = carriedDealId === deal.id;
                  return (
                    <Box
                      key={deal.id}
                      component="div"
                      role="button"
                      tabIndex={0}
                      draggable
                      onDragStart={() => (draggedDealId.current = deal.id)}
                      onDragEnd={() => (draggedDealId.current = null)}
                      onKeyDown={(e) => onCardKeyDown(e, deal)}
                      onClick={() => navigate(`../deals/${deal.id}`)}
                      aria-label={`Deal ${deal.name}, ${inr(deal.amount || 0)}, in ${stage.name}. Press Enter to pick up and move, or click to open.`}
                      aria-pressed={carried}
                      sx={{
                        p: 1.5,
                        borderRadius: `${t.radius.md}px`,
                        bgcolor: 'background.paper',
                        border: carried ? `2px solid ${theme.palette.primary.main}` : `1px solid ${t.border}`,
                        boxShadow: carried ? t.shadow.pop : t.shadow.card,
                        cursor: 'grab',
                        transition: `transform ${t.motion.fast}, box-shadow ${t.motion.fast}`,
                        outlineOffset: 2,
                        '&:hover': { transform: 'translateY(-1px)', boxShadow: t.shadow.hover },
                        '&:focus-visible': { outline: `2px solid ${theme.palette.primary.main}` },
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 1 }}>
                        <Typography sx={{ fontWeight: 600, fontSize: 13.5, minWidth: 0 }} noWrap>{deal.name}</Typography>
                        <GripVertical size={14} style={{ opacity: 0.35, flexShrink: 0 }} />
                      </Box>
                      <Typography sx={{ fontSize: 15, fontWeight: 800, letterSpacing: -0.4, mt: 0.25 }}>
                        {inr(deal.amount || 0)}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                          {deal.health && <StatusChip label={deal.health} tone={HEALTH_TONE[deal.health] || 'neutral'} dot />}
                          {deal.status && deal.status !== 'OPEN' && (
                            <StatusChip label={deal.status} tone={deal.status === 'WON' ? 'success' : 'error'} dot={false} />
                          )}
                        </Box>
                        <OwnerAvatar name={deal.ownerUserId} size={24} />
                      </Box>
                    </Box>
                  );
                })}
                {columnDeals.length === 0 && (
                  <Box sx={{ py: 3, textAlign: 'center', color: 'text.disabled', fontSize: 12.5 }}>Drop deals here</Box>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>

      {/* Create deal drawer */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 3 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3 }}>
          <Typography sx={{ fontWeight: 800, fontSize: 20 }}>New deal</Typography>
          <IconButton onClick={() => setDrawerOpen(false)}><X size={18} /></IconButton>
        </Box>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField fullWidth label="Deal name" value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </Grid>
          <Grid item xs={12}>
            <TextField select fullWidth label="Stage" value={form.stageId || ''}
              onChange={(e) => setForm({ ...form, stageId: e.target.value })}>
              {stages.map((s) => (<MenuItem key={s.id} value={s.id}>{s.name}</MenuItem>))}
            </TextField>
          </Grid>
          <Grid item xs={7}>
            <TextField fullWidth type="number" label="Amount" value={form.amount ?? ''}
              onChange={(e) => setForm({ ...form, amount: e.target.value ? Number(e.target.value) : undefined })} />
          </Grid>
          <Grid item xs={5}>
            <TextField fullWidth label="Currency" value={form.currency || 'INR'}
              onChange={(e) => setForm({ ...form, currency: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth type="date" label="Expected close" InputLabelProps={{ shrink: true }}
              value={form.expectedCloseDate || ''}
              onChange={(e) => setForm({ ...form, expectedCloseDate: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Company ID (optional)" value={form.companyId || ''}
              onChange={(e) => setForm({ ...form, companyId: e.target.value })} />
          </Grid>
          <Grid item xs={12}>
            <TextField fullWidth label="Contact ID (optional)" value={form.contactId || ''}
              onChange={(e) => setForm({ ...form, contactId: e.target.value })} />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'flex-end', mt: 4 }}>
          <Button variant="outlined" onClick={() => setDrawerOpen(false)} sx={{ textTransform: 'none' }}>Cancel</Button>
          <Button variant="contained" onClick={save} disabled={saving || !form.name || !form.stageId} sx={{ textTransform: 'none' }}>
            {saving ? 'Saving…' : 'Create deal'}
          </Button>
        </Box>
      </Drawer>

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
};

export default DealsBoard;
