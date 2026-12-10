import React, { useState } from 'react';
import { Box, Snackbar, Tab, Tabs, useTheme } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { ArrowLeft, Rocket } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { KpiHeader, SectionCard, crmTokens } from '../../components/crm';
import { GoogleWizardStepper } from '../../components/marketing/GoogleWizardStepper';
import { MetaWizardStepper } from '../../components/marketing/MetaWizardStepper';

export default function CreateAdFlow() {
  const theme = useTheme();
  const t = crmTokens(theme);
  const navigate = useNavigate();

  const [platformTab, setPlatformTab] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  return (
    <Box sx={{ p: 3 }}>
      <KpiHeader
        title="Create Ad Campaign"
        subtitle="Guided setup for Google Ads (Budget → Campaign → Ad Group → Ad) and Meta Ads (Campaign → Ad Set → Creative)"
        icon={<Rocket size={22} />}
        secondaryActions={
          <Button variant="outlined" onClick={() => navigate('../campaigns')}>
            <ArrowLeft size={15} style={{ marginRight: 6 }} /> Back to Campaigns
          </Button>
        }
      />

      <Box sx={{ borderBottom: `1px solid ${t.border}`, mb: 3 }}>
        <Tabs value={platformTab} onChange={(_, v) => setPlatformTab(v)}>
          <Tab label="Google Ads Flow" />
          <Tab label="Meta (Facebook / Instagram) Ads Flow" />
        </Tabs>
      </Box>

      <SectionCard
        title={platformTab === 0 ? 'Google Ads Campaign Wizard' : 'Meta Ads Campaign Wizard'}
      >
        {platformTab === 0 ? (
          <GoogleWizardStepper onSuccess={(msg) => setToast(msg)} />
        ) : (
          <MetaWizardStepper onSuccess={(msg) => setToast(msg)} />
        )}
      </SectionCard>

      <Snackbar open={Boolean(toast)} autoHideDuration={3500} onClose={() => setToast(null)} message={toast} />
    </Box>
  );
}
