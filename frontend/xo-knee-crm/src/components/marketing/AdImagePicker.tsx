import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import LinkIcon from '@mui/icons-material/Link';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { marketingCampaignsApi } from '../../api/marketingCampaignsApi';

export interface AdImageSelection {
  imageUrl?: string;
  imageHash?: string;
  resourceName?: string;
  previewUrl?: string;
}

interface AdImagePickerProps {
  provider: 'GOOGLE' | 'META';
  value: AdImageSelection;
  onChange: (next: AdImageSelection) => void;
}

export const AdImagePicker: React.FC<AdImagePickerProps> = ({ provider, value, onChange }) => {
  const [mode, setMode] = useState<'URL' | 'FILE'>('URL');
  const [urlInput, setUrlInput] = useState(value.imageUrl || '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUrlBlurOrApply = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setError(null);
    if (provider === 'META') {
      onChange({ imageUrl: trimmed, previewUrl: trimmed });
      return;
    }
    setUploading(true);
    try {
      const asset = await marketingCampaignsApi.uploadGoogleImageUrl(trimmed);
      onChange({
        imageUrl: trimmed,
        resourceName: asset.resourceName,
        previewUrl: trimmed,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import image URL to Google Ads');
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    const localPreview = URL.createObjectURL(file);
    try {
      if (provider === 'GOOGLE') {
        const asset = await marketingCampaignsApi.uploadGoogleImageFile(file);
        onChange({
          resourceName: asset.resourceName,
          previewUrl: localPreview,
        });
      } else {
        const res = await marketingCampaignsApi.uploadMetaAdImage(file);
        onChange({
          imageHash: res.hash,
          previewUrl: res.url || localPreview,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image file');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
        <Typography variant="subtitle2" fontWeight={600}>
          Ad Image ({provider === 'GOOGLE' ? 'Google Asset' : 'Meta Creative'})
        </Typography>
        <ToggleButtonGroup
          size="small"
          exclusive
          value={mode}
          onChange={(_, v) => v && setMode(v)}
        >
          <ToggleButton value="URL">
            <LinkIcon fontSize="small" sx={{ mr: 0.5 }} /> Public URL
          </ToggleButton>
          <ToggleButton value="FILE">
            <CloudUploadIcon fontSize="small" sx={{ mr: 0.5 }} /> Upload File
          </ToggleButton>
        </ToggleButtonGroup>
      </Stack>

      {error && (
        <Alert severity="error" onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {mode === 'URL' ? (
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <TextField
            size="small"
            fullWidth
            label="Public Image URL (HTTPS)"
            placeholder="https://images.pexels.com/photos/..."
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (provider === 'META') {
                onChange({ imageUrl: e.target.value.trim(), previewUrl: e.target.value.trim() });
              }
            }}
          />
          {provider === 'GOOGLE' && (
            <Button
              variant="outlined"
              onClick={handleUrlBlurOrApply}
              disabled={uploading || !urlInput.trim()}
              sx={{ whiteSpace: 'nowrap', height: 40 }}
            >
              {uploading ? <CircularProgress size={18} /> : 'Upload to Google'}
            </Button>
          )}
        </Stack>
      ) : (
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            component="label"
            variant="outlined"
            startIcon={uploading ? <CircularProgress size={16} /> : <CloudUploadIcon />}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Choose Image File'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              hidden
              onChange={handleFileChange}
            />
          </Button>
          <Typography variant="caption" color="text.secondary">
            PNG, JPG, or WEBP
          </Typography>
        </Stack>
      )}

      {(value.resourceName || value.imageHash || value.previewUrl) && (
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{
            p: 1.25,
            borderRadius: 1.5,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default',
          }}
        >
          {value.previewUrl && (
            <Box
              component="img"
              src={value.previewUrl}
              alt="Ad preview"
              sx={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 1 }}
            />
          )}
          <Stack spacing={0.25} sx={{ minWidth: 0 }}>
            {(value.resourceName || value.imageHash) && (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <CheckCircleOutlineIcon fontSize="small" color="success" />
                <Typography variant="caption" fontWeight={700} color="success.main">
                  Uploaded & Ready
                </Typography>
              </Stack>
            )}
            {value.resourceName && (
              <Typography variant="caption" color="text.secondary" noWrap>
                Asset: {value.resourceName}
              </Typography>
            )}
            {value.imageHash && (
              <Typography variant="caption" color="text.secondary" noWrap>
                Image Hash: {value.imageHash}
              </Typography>
            )}
            {!value.resourceName && !value.imageHash && value.imageUrl && (
              <Typography variant="caption" color="text.secondary" noWrap>
                URL: {value.imageUrl}
              </Typography>
            )}
          </Stack>
        </Stack>
      )}
    </Stack>
  );
};
