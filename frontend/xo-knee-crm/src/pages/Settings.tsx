import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Box, CircularProgress, Grid, IconButton, Snackbar, Tab, Tabs, TextField, Typography, useTheme,  } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Settings as SettingsIcon, Plus, Trash2, GitBranch, Tag as TagIcon, Bookmark } from 'lucide-react';
import { pipelineApi, tagApi, savedViewApi, type Pipeline, type Stage, type Tag, type SavedView } from '../api/crmClient';
import { KpiHeader, SectionCard, StatusChip, EmptyState, crmTokens } from '../components/crm';

/**
 * Settings — real CRM configuration wired to the backend: pipelines & stages,
 * tags, and saved views. Zoho-style tabbed config surface.
 */
export function Settings() {
  const theme = useTheme();
  const t = crmTokens(theme);

  const [tab, setTab] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [stagesByPipeline, setStagesByPipeline] = useState<Record<string, Stage[]>>({});
  const [tags, setTags] = useState<Tag[]>([]);
  const [views, setViews] = useState<SavedView[]>([]);
  const [loading, setLoading] = useState(true);

  const [newTag, setNewTag] = useState('');
  const [newPipeline, setNewPipeline] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pls, tgs, svs] = await Promise.all([
        pipelineApi.getAll().catch(() => []),
        tagApi.getAll().catch(() => []),
        savedViewApi.forEntity('LEAD').catch(() => []),
      ]);
      setPipelines(pls as Pipeline[]);
      setTags(tgs as Tag[]);
      setViews(svs as SavedView[]);
      const stageMap: Record<string, Stage[]> = {};
      await Promise.all(
        (pls as Pipeline[]).map(async (p) => {
          stageMap[p.id] = await pipelineApi.getStages(p.id).catch(() => []);
        }),
      );
      setStagesByPipeline(stageMap);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const addPipeline = async () => {
    if (!newPipeline.trim()) return;
    try {
      await pipelineApi.create({ name: newPipeline.trim(), active: true, displayOrder: pipelines.length });
      setNewPipeline('');
      setToast('Pipeline created');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create pipeline');
    }
  };

  const seedDefault = async () => {
    try {
      await pipelineApi.seedDefault();
      setToast('Default pipeline seeded');
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to seed pipeline');
    }
  };

  const addTag = async () => {
    if (!newTag.trim()) return;
    try {
      const created = await tagApi.create({ name: newTag.trim() });
      setTags((prev) => [...prev, created]);
      setNewTag('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to create tag');
    }
  };

  const removeTag = async (id: string) => {
    try {
      await tagApi.remove(id);
      setTags((prev) => prev.filter((x) => x.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete tag');
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 8 }}>
        <CircularProgress aria-label="Loading settings" />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

      <KpiHeader
        title="Settings"
        subtitle="Configure pipelines, tags, and views"
        icon={<SettingsIcon size={22} />}
        kpis={[
          { label: 'Pipelines', value: pipelines.length, tone: 'primary', icon: <GitBranch size={15} /> },
          { label: 'Tags', value: tags.length, tone: 'secondary', icon: <TagIcon size={15} /> },
          { label: 'Saved views', value: views.length, tone: 'info', icon: <Bookmark size={15} /> },
          { label: 'Stages', value: Object.values(stagesByPipeline).reduce((s, x) => s + x.length, 0), tone: 'success', icon: <GitBranch size={15} /> },
        ]}
      />

      <Box sx={{ borderBottom: `1px solid ${t.border}`, mb: 3 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ '& .MuiTab-root': { textTransform: 'none', fontWeight: 600 } }}>
          <Tab label="Pipelines & Stages" />
          <Tab label="Tags" />
          <Tab label="Saved Views" />
        </Tabs>
      </Box>

      {tab === 0 && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <SectionCard
            title="Pipelines"
            icon={<GitBranch size={16} />}
            action={
              <Button size="small" variant="text" onClick={seedDefault} sx={{ textTransform: 'none' }}>
                Seed default
              </Button>
            }
          >
            <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
              <TextField size="small" fullWidth placeholder="New pipeline name…" value={newPipeline}
                onChange={(e) => setNewPipeline(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPipeline()} />
              <Button variant="contained" startIcon={<Plus size={16} />} onClick={addPipeline} disabled={!newPipeline.trim()} sx={{ textTransform: 'none' }}>
                Add
              </Button>
            </Box>
            {pipelines.length === 0 ? (
              <EmptyState icon={<GitBranch size={22} />} title="No pipelines" description="Seed the default pipeline to get started." />
            ) : (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {pipelines.map((p) => (
                  <Box key={p.id} sx={{ p: 2, borderRadius: `${t.radius.md}px`, border: `1px solid ${t.border}` }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Typography sx={{ fontWeight: 700, fontSize: 14 }}>{p.name}</Typography>
                      {p.isDefault && <StatusChip label="Default" tone="primary" />}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                      {(stagesByPipeline[p.id] || []).sort((a, b) => a.displayOrder - b.displayOrder).map((s) => (
                        <Box key={s.id} sx={{ px: 1.25, py: 0.75, borderRadius: `${t.radius.sm}px`, border: `1px solid ${t.border}`, fontSize: 12.5, fontWeight: 600 }}>
                          {s.name} <span style={{ opacity: 0.6 }}>· {s.probability}%</span>
                        </Box>
                      ))}
                      {(stagesByPipeline[p.id] || []).length === 0 && (
                        <Typography sx={{ fontSize: 12.5, color: 'text.disabled' }}>No stages</Typography>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            )}
          </SectionCard>
        </Box>
      )}

      {tab === 1 && (
        <SectionCard title="Tags" icon={<TagIcon size={16} />}>
          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <TextField size="small" fullWidth placeholder="New tag…" value={newTag}
              onChange={(e) => setNewTag(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTag()} />
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={addTag} disabled={!newTag.trim()} sx={{ textTransform: 'none' }}>
              Add
            </Button>
          </Box>
          {tags.length === 0 ? (
            <EmptyState icon={<TagIcon size={22} />} title="No tags yet" description="Create tags to organize your records." />
          ) : (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {tags.map((tg) => (
                <Box key={tg.id} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, pl: 1.25, pr: 0.5, py: 0.5, borderRadius: 999, border: `1px solid ${t.border}` }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 600 }}>{tg.name}</Typography>
                  <IconButton size="small" onClick={() => removeTag(tg.id)} sx={{ color: 'text.secondary' }}>
                    <Trash2 size={13} />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </SectionCard>
      )}

      {tab === 2 && (
        <SectionCard title="Saved Views" icon={<Bookmark size={16} />}>
          {views.length === 0 ? (
            <EmptyState icon={<Bookmark size={22} />} title="No saved views" description="Saved views let you store filters and columns per module." />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {views.map((v) => (
                <Box key={v.id} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 1.5, borderRadius: `${t.radius.sm}px`, border: `1px solid ${t.border}` }}>
                  <Box>
                    <Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{v.name}</Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>{v.entityType}</Typography>
                  </Box>
                  {v.isDefault && <StatusChip label="Default" tone="primary" />}
                </Box>
              ))}
            </Box>
          )}
        </SectionCard>
      )}

      <Snackbar open={!!toast} autoHideDuration={3000} onClose={() => setToast(null)} message={toast || ''} />
    </Box>
  );
}

export default Settings;
