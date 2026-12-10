/**
 * FilterToolbar — the Zoho-style toolbar that sits above a CrmDataGrid.
 * Left: search box + optional view tabs (All / Qualified / ...). Right: Filter
 * and Sort chips + custom trailing actions. Sticky, framed, theme-driven.
 */
import React from 'react';
import { Box, InputBase, Tab, Tabs, useTheme } from '@mui/material';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { crmTokens } from './tokens';

export interface ToolbarTab {
  label: string;
  value: string;
  count?: number;
}

export interface FilterToolbarProps {
  search: string;
  onSearch: (v: string) => void;
  searchPlaceholder?: string;
  tabs?: ToolbarTab[];
  activeTab?: string;
  onTabChange?: (v: string) => void;
  onFilterClick?: () => void;
  onSortClick?: () => void;
  trailing?: React.ReactNode;
}

const ChipButton: React.FC<{ icon: React.ReactNode; label: string; onClick?: () => void }> = ({
  icon,
  label,
  onClick,
}) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.5,
        height: 36,
        borderRadius: `${t.radius.sm}px`,
        border: `1px solid ${t.border}`,
        color: 'text.secondary',
        fontSize: 13,
        fontWeight: 600,
        cursor: 'pointer',
        userSelect: 'none',
        transition: `all ${t.motion.fast}`,
        '&:hover': { borderColor: t.borderStrong, color: 'text.primary', bgcolor: t.surface.hover },
      }}
    >
      {icon}
      {label}
    </Box>
  );
};

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  search,
  onSearch,
  searchPlaceholder = 'Search…',
  tabs,
  activeTab,
  onTabChange,
  onFilterClick,
  onSortClick,
  trailing,
}) => {
  const theme = useTheme();
  const t = crmTokens(theme);

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.5,
        mb: 2,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
        {/* Search */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            height: 36,
            minWidth: 260,
            borderRadius: `${t.radius.sm}px`,
            border: `1px solid ${t.border}`,
            bgcolor: 'background.paper',
            transition: `border-color ${t.motion.fast}, box-shadow ${t.motion.fast}`,
            '&:focus-within': {
              borderColor: theme.palette.primary.main,
              boxShadow: `0 0 0 3px ${theme.palette.primary.main}22`,
            },
          }}
        >
          <Search size={16} color={theme.palette.text.secondary} />
          <InputBase
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={searchPlaceholder}
            sx={{ fontSize: 13.5, flex: 1 }}
          />
        </Box>

        {tabs?.length && onTabChange && (
          <Tabs
            value={activeTab}
            onChange={(_, v) => onTabChange(v)}
            variant="scrollable"
            scrollButtons={false}
            sx={{
              minHeight: 36,
              '& .MuiTab-root': {
                minHeight: 36,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: 13,
                px: 1.5,
                minWidth: 'auto',
              },
              '& .MuiTabs-indicator': { height: 2.5, borderRadius: 2 },
            }}
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                    {tab.label}
                    {tab.count !== undefined && (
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
                        {tab.count}
                      </Box>
                    )}
                  </Box>
                }
              />
            ))}
          </Tabs>
        )}
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {onFilterClick && <ChipButton icon={<SlidersHorizontal size={15} />} label="Filter" onClick={onFilterClick} />}
        {onSortClick && <ChipButton icon={<ArrowUpDown size={15} />} label="Sort" onClick={onSortClick} />}
        {trailing}
      </Box>
    </Box>
  );
};

export default FilterToolbar;
