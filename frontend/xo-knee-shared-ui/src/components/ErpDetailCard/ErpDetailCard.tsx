import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  type SxProps,
  type Theme,
} from '@mui/material';

export interface ErpDetailSummaryItem {
  label: string;
  value: string | number;
  isTotal?: boolean;
  isDeduction?: boolean;
}

export interface ErpDetailLineItem {
  id?: string;
  name: string;
  qty: number | string;
  rate: number | string;
  amount: number | string;
}

export interface ErpDetailMetaItem {
  label: string;
  value: React.ReactNode;
}

export interface ErpDetailCardProps {
  /** Main reference code or title, e.g. "QUO-2026-0012" */
  title: string;
  /** Status badge chip or ReactNode */
  statusBadge?: React.ReactNode;
  /** Subheader metadata, e.g. "ABC Technologies • Valid till 19 Mar 2026" */
  subtitle?: React.ReactNode;
  /** Optional thumbnail or avatar on header left */
  thumbnail?: React.ReactNode;
  /** Optional tabs bar under header */
  tabs?: React.ReactNode;
  /** Action buttons toolbar */
  actions?: React.ReactNode;
  /** Summary box title, defaults to "Quotation Summary" or "Financial Summary" */
  summaryTitle?: string;
  /** Financial breakdown rows (Subtotal, GST, Net Total) */
  summary?: ErpDetailSummaryItem[];
  /** Line items table heading, defaults to "Items ({count})" */
  itemsTitle?: string;
  /** Itemized list rows */
  items?: ErpDetailLineItem[];
  /** Key-value metadata rows at bottom */
  meta?: ErpDetailMetaItem[];
  /** Optional custom content or tabs */
  children?: React.ReactNode;
  /** Container style overrides */
  sx?: SxProps<Theme>;
}

/**
 * ErpDetailCard - Canonical Master-Detail Preview/Inspector Card
 * Reusable across Quotations, Sales Orders, Invoices, Vendor Bills, and Receivables.
 */
export function ErpDetailCard({
  title,
  statusBadge,
  subtitle,
  thumbnail,
  tabs,
  actions,
  summaryTitle,
  summary,
  itemsTitle,
  items,
  meta,
  children,
  sx,
}: ErpDetailCardProps) {
  const lineItemsCount = items?.length || 0;
  const displayItemsTitle = itemsTitle || (lineItemsCount > 0 ? `Items (${lineItemsCount})` : 'Items');

  return (
    <Card
      sx={{
        borderRadius: '16px',
        border: '1px solid #E2E8F0',
        bgcolor: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        boxSizing: 'border-box',
        ...sx,
      }}
    >
      <CardContent sx={{ p: '24px !important', display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        {/* 1. Header: Reference/Title + Thumbnail + Status Badge */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {thumbnail ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {thumbnail}
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    color: '#0F172A',
                    fontSize: '1.05rem',
                    letterSpacing: '-0.01em',
                    lineHeight: 1.2,
                  }}
                >
                  {title}
                </Typography>
                {subtitle && (
                  <Typography
                    variant="body2"
                    sx={{
                      color: '#64748B',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      mt: 0.25,
                    }}
                  >
                    {subtitle}
                  </Typography>
                )}
              </Box>
            </Box>
          ) : (
            <Box>
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 700,
                  color: '#0F172A',
                  fontSize: '1.125rem',
                  letterSpacing: '-0.01em',
                }}
              >
                {title}
              </Typography>
              {subtitle && (
                <Typography
                  variant="body2"
                  sx={{
                    color: '#64748B',
                    fontSize: '0.8125rem',
                    fontWeight: 400,
                    mt: 0.5,
                  }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
          )}
          {statusBadge && <Box>{statusBadge}</Box>}
        </Box>

        {/* Optional Tabs Bar */}
        {tabs && <Box sx={{ borderBottom: '1px solid #F1F5F9', mt: -1 }}>{tabs}</Box>}

        {/* 3. Action Buttons Toolbar */}
        {actions && <Box sx={{ width: '100%' }}>{actions}</Box>}

        {/* 4. Financial Summary Box */}
        {summary && summary.length > 0 && (
          <Box
            sx={{
              p: 2,
              bgcolor: '#F8FAFC',
              border: '1px solid #F1F5F9',
              borderRadius: '12px',
            }}
          >
            {summaryTitle && (
              <Typography
                variant="caption"
                sx={{
                  color: '#475569',
                  fontWeight: 700,
                  fontSize: '0.75rem',
                  display: 'block',
                  mb: 1.5,
                  textTransform: 'none',
                }}
              >
                {summaryTitle}
              </Typography>
            )}
            <Stack spacing={1}>
              {summary.map((row, idx) => {
                if (row.isTotal) {
                  return (
                    <React.Fragment key={idx}>
                      <Divider sx={{ my: 0.5, borderColor: '#E2E8F0' }} />
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: '#0F172A', fontSize: '0.875rem' }}>
                          {row.label}
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 700,
                            color: '#2563EB',
                            fontSize: '1.05rem',
                          }}
                        >
                          {row.value}
                        </Typography>
                      </Box>
                    </React.Fragment>
                  );
                }

                return (
                  <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: row.isDeduction ? '#E11D48' : '#64748B',
                        fontSize: '0.8125rem',
                        fontWeight: 400,
                      }}
                    >
                      {row.label}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: row.isDeduction ? '#E11D48' : '#0F172A',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                      }}
                    >
                      {row.value}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        )}

        {/* 5. Itemized Line Items Mini-Table */}
        {items && items.length > 0 && (
          <Box>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 700,
                color: '#0F172A',
                fontSize: '0.875rem',
                mb: 1,
              }}
            >
              {displayItemsTitle}
            </Typography>
            <TableContainer sx={{ border: '1px solid #F1F5F9', borderRadius: '8px', overflow: 'hidden' }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: '#F8FAFC' }}>
                    <TableCell sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', py: 0.75, borderBottom: '1px solid #F1F5F9' }}>
                      Item
                    </TableCell>
                    <TableCell align="center" sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', py: 0.75, borderBottom: '1px solid #F1F5F9' }}>
                      Qty
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', py: 0.75, borderBottom: '1px solid #F1F5F9' }}>
                      Rate
                    </TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.7rem', fontWeight: 600, color: '#64748B', py: 0.75, borderBottom: '1px solid #F1F5F9' }}>
                      Amount
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {items.map((item, idx) => (
                    <TableRow key={item.id || idx} hover sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#1E293B', py: 0.75 }}>
                        {item.name}
                      </TableCell>
                      <TableCell align="center" sx={{ fontSize: '0.75rem', color: '#475569', py: 0.75 }}>
                        {item.qty}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.75rem', color: '#475569', py: 0.75 }}>
                        {item.rate}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 600, color: '#0F172A', py: 0.75 }}>
                        {item.amount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}

        {/* 6. Key-Value Metadata Block */}
        {meta && meta.length > 0 && (
          <Box
            sx={{
              p: 2,
              border: '1px solid #F1F5F9',
              borderRadius: '12px',
              bgcolor: '#FFFFFF',
            }}
          >
            <Stack spacing={1}>
              {meta.map((field, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8125rem',
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.8125rem' }}>
                    {field.label}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#0F172A', fontWeight: 600, fontSize: '0.8125rem' }}>
                    {field.value}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        {/* 7. Children Slot (Custom Tabs, Adjustments, etc.) */}
        {children}
      </CardContent>
    </Card>
  );
}

export default ErpDetailCard;
