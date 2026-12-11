import React, { useMemo, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Stethoscope, Search, Clock, Building2 } from 'lucide-react';
import servicesData from '../data/services.json';
import { KpiHeader, EmptyState } from '../components/crm';

export interface HospitalService {
  id: string;
  name: string;
  category: string;
  department: string;
  price: number;
  duration: string;
  description: string;
}

const ALL_SERVICES = servicesData as HospitalService[];

const Services: React.FC = () => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(ALL_SERVICES.map((s) => s.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_SERVICES.filter((s) => {
      if (category !== 'ALL' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <KpiHeader
        title="Hospital Services"
        subtitle="Available consultations, diagnostics, procedures, and packages"
        icon={<Stethoscope size={22} />}
      />

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mb: 3 }}>
        <TextField
          size="small"
          placeholder="Search services, departments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: { sm: 280 } }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search size={16} />
              </InputAdornment>
            ),
          }}
        />
        <TextField
          select
          size="small"
          label="Category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          sx={{ minWidth: 180 }}
        >
          {categories.map((c) => (
            <MenuItem key={c} value={c}>
              {c === 'ALL' ? 'All Categories' : c}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Stethoscope size={28} />}
          title="No matching services"
          description="Try clearing the search or selecting a different category."
        />
      ) : (
        <Grid container spacing={2.5}>
          {filtered.map((svc) => (
            <Grid item xs={12} sm={6} md={4} key={svc.id}>
              <Card
                variant="outlined"
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  borderRadius: 2,
                  transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
                  '&:hover': {
                    boxShadow: '0 6px 20px rgba(15, 23, 42, 0.08)',
                    borderColor: 'primary.main',
                  },
                }}
              >
                <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1}>
                    <Chip label={svc.category} size="small" color="primary" variant="outlined" />
                    <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                      ₹{svc.price.toLocaleString('en-IN')}
                    </Typography>
                  </Stack>

                  <Box>
                    <Typography variant="subtitle1" fontWeight={700} sx={{ lineHeight: 1.3 }}>
                      {svc.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: 'monospace' }}>
                      {svc.id}
                    </Typography>
                  </Box>

                  <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>
                    {svc.description}
                  </Typography>

                  <Stack direction="row" spacing={2} alignItems="center" sx={{ pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Building2 size={14} />
                      <Typography variant="caption" color="text.secondary">
                        {svc.department}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Clock size={14} />
                      <Typography variant="caption" color="text.secondary">
                        {svc.duration}
                      </Typography>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default Services;
