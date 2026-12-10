/**
 * RecordDetail — the Zoho-style "Record 360" layout.
 *
 * Structure (matches the reference screenshots):
 *   ┌ top bar: back • title/subtitle • primary/secondary/overflow actions ┐
 *   ├ 3 columns:                                                          │
 *   │   left  = identity panel (avatar, status, contact fields, blocks)   │
 *   │   center= tabbed main (Overview / Timeline / Notes / Related)       │
 *   │   right = related-lists rail (history, tasks, deals…)               │
 *   └─────────────────────────────────────────────────────────────────────┘
 * On small screens it collapses to a single column. Theme-driven throughout.
 */
import React, { useState } from 'react';
import { Box, IconButton, Menu, MenuItem, Tab, Tabs, Tooltip, Typography, useTheme } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { ArrowLeft, MoreHorizontal } from 'lucide-react';
import { crmTokens } from './tokens';

export interface RecordTab {
  label: string;
  value: string;
  content: React.ReactNode;
  count?: number;
}

export interface OverflowAction {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  tone?: 'default' | 'danger';
}

export interface RecordDetailProps {
  title: string;
  subtitle?: React.ReactNode;
  onBack?: () => void;
  primaryAction?: { label: string; icon?: React.ReactNode; onClick: () => void };
  secondaryAction?: { label: string; icon?: React.ReactNode; onClick: () => void };
  overflowActions?: OverflowAction[];
  identityPanel: React.ReactNode;
  tabs: RecordTab[];
  rightRail?: React.ReactNode;
}

export const RecordDetail: React.FC<RecordDetailProps> = ({
  title,
  subtitle,
  onBack,
  primaryAction,
  secondaryAction,
  overflowActions,
  identityPanel,
  tabs,
  rightRail,
}) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  const [tab, setTab] = useState(tabs[0]?.value);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const active = tabs.find((x) => x.value === tab) || tabs[0];

  return (
    <Box>
      {/* Top bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          mb: 2.5,
          flexWrap: 'wrap',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
          {onBack && (
            <IconButton onClick={onBack} sx={{ border: `1px solid ${t.border}`, borderRadius: `${t.radius.sm}px` }}>
              <ArrowLeft size={18} />
            </IconButton>
          )}
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 22, lineHeight: 1.1, letterSpacing: -0.4 }} noWrap>
              {title}
            </Typography>
            {subtitle && (
              <Box sx={{ mt: 0.25, color: 'text.secondary', fontSize: 13.5 }}>{subtitle}</Box>
            )}
          </Box>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {secondaryAction && (
            <Button
              variant="outlined"
              startIcon={secondaryAction.icon}
              onClick={secondaryAction.onClick}
              sx={{ borderRadius: `${t.radius.sm}px`, textTransform: 'none', fontWeight: 600 }}
            >
              {secondaryAction.label}
            </Button>
          )}
          {primaryAction && (
            <Button
              variant="contained"
              startIcon={primaryAction.icon}
              onClick={primaryAction.onClick}
              sx={{ borderRadius: `${t.radius.sm}px`, textTransform: 'none', fontWeight: 600, boxShadow: 'none' }}
            >
              {primaryAction.label}
            </Button>
          )}
          {!!overflowActions?.length && (
            <>
              <Tooltip title="More">
                <IconButton
                  onClick={(e) => setMenuAnchor(e.currentTarget)}
                  sx={{ border: `1px solid ${t.border}`, borderRadius: `${t.radius.sm}px` }}
                >
                  <MoreHorizontal size={18} />
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={menuAnchor}
                open={!!menuAnchor}
                onClose={() => setMenuAnchor(null)}
                PaperProps={{ sx: { borderRadius: `${t.radius.md}px`, boxShadow: t.shadow.pop, minWidth: 180 } }}
              >
                {overflowActions.map((a) => (
                  <MenuItem
                    key={a.label}
                    onClick={() => {
                      a.onClick();
                      setMenuAnchor(null);
                    }}
                    sx={{ fontSize: 13.5, color: a.tone === 'danger' ? 'error.main' : 'text.primary', gap: 1 }}
                  >
                    {a.icon}
                    {a.label}
                  </MenuItem>
                ))}
              </Menu>
            </>
          )}
        </Box>
      </Box>

      {/* 3-column grid */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: rightRail ? '300px minmax(0, 1fr)' : '300px minmax(0, 1fr)',
            lg: rightRail ? '300px minmax(0, 1fr) 320px' : '300px minmax(0, 1fr)',
          },
          gap: 2.5,
          alignItems: 'start',
        }}
      >
        {/* Identity panel */}
        <Box sx={{ position: { lg: 'sticky' }, top: 16 }}>{identityPanel}</Box>

        {/* Center: tabbed main */}
        <Box
          sx={{
            borderRadius: `${t.radius.lg}px`,
            border: `1px solid ${t.border}`,
            bgcolor: 'background.paper',
            boxShadow: t.shadow.card,
            overflow: 'hidden',
          }}
        >
          <Box sx={{ borderBottom: `1px solid ${t.border}`, px: 1 }}>
            <Tabs
              value={tab}
              onChange={(_, v) => setTab(v)}
              variant="scrollable"
              scrollButtons={false}
              sx={{
                minHeight: 46,
                '& .MuiTab-root': { minHeight: 46, textTransform: 'none', fontWeight: 600, fontSize: 13.5 },
                '& .MuiTabs-indicator': { height: 2.5, borderRadius: 2 },
              }}
            >
              {tabs.map((tb) => (
                <Tab
                  key={tb.value}
                  value={tb.value}
                  label={
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                      {tb.label}
                      {tb.count !== undefined && (
                        <Box
                          sx={{
                            fontSize: 11,
                            fontWeight: 700,
                            px: 0.75,
                            borderRadius: 999,
                            bgcolor: t.surface.sunken,
                            color: 'text.secondary',
                            minWidth: 18,
                            textAlign: 'center',
                          }}
                        >
                          {tb.count}
                        </Box>
                      )}
                    </Box>
                  }
                />
              ))}
            </Tabs>
          </Box>
          <Box sx={{ p: 2.5 }}>{active?.content}</Box>
        </Box>

        {/* Right rail */}
        {rightRail && (
          <Box sx={{ display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', gap: 2 }}>{rightRail}</Box>
        )}
      </Box>
    </Box>
  );
};

export default RecordDetail;
