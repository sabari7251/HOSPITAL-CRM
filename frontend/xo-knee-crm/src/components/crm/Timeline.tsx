/**
 * Timeline + NotesFeed — activity/notes streams for the Record 360 view.
 * Vertical connector line with typed event icons; a notes composer + feed with
 * author avatars and relative timestamps. Theme-driven.
 */
import React, { useState } from 'react';
import { Box, IconButton, InputBase, Typography, useTheme } from '@mui/material';
import { Button } from '@xo-knee/shared';
import { Phone, Mail, MessageCircle, StickyNote, Calendar, CheckSquare, Send, Trash2 } from 'lucide-react';
import { crmTokens, toneColor, type Tone } from './tokens';
import { OwnerAvatar, EmptyState } from './primitives';

export const relativeTime = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString();
};

export type TimelineEventType = 'CALL' | 'EMAIL' | 'WHATSAPP' | 'SMS' | 'NOTE' | 'MEETING' | 'TASK' | 'POST' | 'VIDEO';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  title: React.ReactNode;
  description?: React.ReactNode;
  actor?: string;
  timestamp?: string;
  tone?: Tone;
}

const TYPE_META: Record<TimelineEventType, { icon: React.ReactNode; tone: Tone }> = {
  CALL: { icon: <Phone size={14} />, tone: 'info' },
  EMAIL: { icon: <Mail size={14} />, tone: 'primary' },
  WHATSAPP: { icon: <MessageCircle size={14} />, tone: 'success' },
  SMS: { icon: <MessageCircle size={14} />, tone: 'secondary' },
  NOTE: { icon: <StickyNote size={14} />, tone: 'warning' },
  MEETING: { icon: <Calendar size={14} />, tone: 'primary' },
  TASK: { icon: <CheckSquare size={14} />, tone: 'neutral' },
  POST: { icon: <MessageCircle size={14} />, tone: 'secondary' },
  VIDEO: { icon: <Calendar size={14} />, tone: 'info' },
};

export const Timeline: React.FC<{ events: TimelineEvent[]; emptyText?: string }> = ({ events, emptyText }) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  if (!events.length) {
    return <EmptyState icon={<Calendar size={22} />} title={emptyText || 'No activity yet'} />;
  }
  return (
    <Box sx={{ position: 'relative', pl: 1 }}>
      {events.map((e, i) => {
        const meta = TYPE_META[e.type] || TYPE_META.NOTE;
        const c = toneColor(theme, e.tone || meta.tone);
        const last = i === events.length - 1;
        return (
          <Box key={e.id} sx={{ display: 'flex', gap: 1.5, position: 'relative' }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  display: 'grid',
                  placeItems: 'center',
                  bgcolor: c.soft,
                  color: c.main,
                  flexShrink: 0,
                  zIndex: 1,
                }}
              >
                {meta.icon}
              </Box>
              {!last && <Box sx={{ width: 2, flex: 1, bgcolor: t.border, minHeight: 16 }} />}
            </Box>
            <Box sx={{ pb: last ? 0 : 2.5, flex: 1, minWidth: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 1 }}>
                <Typography sx={{ fontWeight: 600, fontSize: 13.5 }}>{e.title}</Typography>
                <Typography sx={{ fontSize: 11.5, color: 'text.secondary', whiteSpace: 'nowrap' }}>
                  {relativeTime(e.timestamp)}
                </Typography>
              </Box>
              {e.description && (
                <Typography sx={{ fontSize: 13, color: 'text.secondary', mt: 0.25 }}>{e.description}</Typography>
              )}
              {e.actor && (
                <Typography sx={{ fontSize: 11.5, color: 'text.disabled', mt: 0.25 }}>by {e.actor}</Typography>
              )}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export interface NoteItem {
  id: string;
  body: string;
  author?: string;
  timestamp?: string;
}

export interface NotesFeedProps {
  notes: NoteItem[];
  onAdd?: (body: string) => void | Promise<void>;
  onDelete?: (id: string) => void;
  busy?: boolean;
}

export const NotesFeed: React.FC<NotesFeedProps> = ({ notes, onAdd, onDelete, busy }) => {
  const theme = useTheme();
  const t = crmTokens(theme);
  const [draft, setDraft] = useState('');

  const submit = async () => {
    if (!draft.trim() || !onAdd) return;
    await onAdd(draft.trim());
    setDraft('');
  };

  return (
    <Box>
      {onAdd && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-end',
            gap: 1,
            p: 1.25,
            mb: 2,
            borderRadius: `${t.radius.md}px`,
            border: `1px solid ${t.border}`,
            bgcolor: t.surface.sunken,
            transition: `border-color ${t.motion.fast}`,
            '&:focus-within': { borderColor: theme.palette.primary.main },
          }}
        >
          <InputBase
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Add a note…"
            multiline
            maxRows={4}
            sx={{ flex: 1, fontSize: 13.5 }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
            }}
          />
          <Button
            variant="contained"
            size="small"
            disabled={!draft.trim() || busy}
            onClick={submit}
            startIcon={<Send size={14} />}
            sx={{ textTransform: 'none', borderRadius: `${t.radius.sm}px`, boxShadow: 'none' }}
          >
            Post
          </Button>
        </Box>
      )}

      {notes.length === 0 ? (
        <EmptyState icon={<StickyNote size={22} />} title="No notes yet" description="Add the first note above." />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          {notes.map((n) => (
            <Box
              key={n.id}
              sx={{
                display: 'flex',
                gap: 1.25,
                p: 1.5,
                borderRadius: `${t.radius.md}px`,
                border: `1px solid ${t.border}`,
                '&:hover .note-del': { opacity: 1 },
              }}
            >
              <OwnerAvatar name={n.author} size={30} />
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                  <Typography sx={{ fontWeight: 600, fontSize: 13 }}>{n.author || 'Unknown'}</Typography>
                  <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>{relativeTime(n.timestamp)}</Typography>
                </Box>
                <Typography sx={{ fontSize: 13.5, mt: 0.25, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {n.body}
                </Typography>
              </Box>
              {onDelete && (
                <IconButton
                  className="note-del"
                  size="small"
                  onClick={() => onDelete(n.id)}
                  sx={{ opacity: 0, transition: `opacity ${t.motion.fast}`, color: 'text.secondary' }}
                >
                  <Trash2 size={15} />
                </IconButton>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Timeline;
