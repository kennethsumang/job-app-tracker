import type { EventApi } from '@fullcalendar/core'
import EventIcon from '@mui/icons-material/Event'
import WorkIcon from '@mui/icons-material/Work'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { applicationsPaths } from '@/features/app/features/applications'
import dayjs from '@/lib/dayjs'
import { getDeviceTimezone } from '@/lib/device-settings'
import type { CalendarEventExtendedProps } from '../types'
import { APPLIED_EVENT_COLOR, INTERVIEW_EVENT_COLOR } from '../types'

interface CalendarEventDetailDialogProps {
  open: boolean
  date: Date | null
  events: EventApi[]
  onClose: () => void
}

function buildSecondaryLines(
  props: CalendarEventExtendedProps,
  isInterview: boolean,
  deviceTimezone: string,
): string[] {
  const lines = [`${props.companyName} — ${props.positionTitle}`]
  if (!isInterview) return lines

  if (props.scheduledAt) {
    lines.push(dayjs.utc(props.scheduledAt).tz(deviceTimezone).format('h:mm A'))
  }
  if (props.location) {
    lines.push(props.location)
  }
  return lines
}

interface CalendarEventRowProps {
  event: EventApi
  showDivider: boolean
  deviceTimezone: string
  onSelect: (applicationId: string) => void
}

function CalendarEventRow({
  event,
  showDivider,
  deviceTimezone,
  onSelect,
}: Readonly<CalendarEventRowProps>) {
  const { t } = useTranslation('calendar')
  const props = event.extendedProps as CalendarEventExtendedProps
  const isInterview = props.kind === 'interview'

  const primaryText = isInterview
    ? t('dialog.interviewPrimary', {
        type: t(`types.${props.interviewType ?? 'OTHER'}`),
      })
    : t('eventTypes.applied')

  const secondaryLines = buildSecondaryLines(props, isInterview, deviceTimezone)
  const eventColor = isInterview ? INTERVIEW_EVENT_COLOR : APPLIED_EVENT_COLOR
  const chipLabel = isInterview
    ? t('eventTypes.interview')
    : t('eventTypes.applied')
  const interviewNotes = isInterview ? props.interviewNotes : undefined

  return (
    <Box>
      {showDivider && <Divider component="li" />}
      <ListItemButton
        alignItems="flex-start"
        sx={{ py: 1.5 }}
        onClick={() => onSelect(props.applicationId)}
      >
        <ListItemIcon sx={{ minWidth: 40, mt: 0.5 }}>
          {isInterview ? (
            <EventIcon sx={{ color: eventColor }} fontSize="small" />
          ) : (
            <WorkIcon sx={{ color: eventColor }} fontSize="small" />
          )}
        </ListItemIcon>
        <ListItemText
          primary={
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {primaryText}
              </Typography>
              <Chip
                label={chipLabel}
                size="small"
                sx={{
                  bgcolor: eventColor,
                  color: 'white',
                  fontSize: '0.7rem',
                  height: 20,
                }}
              />
            </Box>
          }
          secondary={
            <Box component="span" sx={{ display: 'block' }}>
              {secondaryLines.map((line) => (
                <Typography
                  key={line}
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  sx={{ display: 'block' }}
                >
                  {line}
                </Typography>
              ))}
              {interviewNotes && (
                <Typography
                  component="span"
                  variant="body2"
                  color="text.secondary"
                  sx={{
                    display: 'block',
                    mt: 0.5,
                    fontStyle: 'italic',
                  }}
                >
                  {interviewNotes}
                </Typography>
              )}
            </Box>
          }
        />
      </ListItemButton>
    </Box>
  )
}

/**
 * Dialog listing every calendar event on the selected day.
 *
 * Each row links to the application the event belongs to.
 */
export function CalendarEventDetailDialog({
  open,
  date,
  events,
  onClose,
}: Readonly<CalendarEventDetailDialogProps>) {
  const { t } = useTranslation('calendar')
  const navigate = useNavigate()
  const deviceTimezone = getDeviceTimezone()

  const dateLabel = date
    ? dayjs(date).tz(deviceTimezone).format('dddd, MMMM D, YYYY')
    : ''

  function handleSelectEvent(applicationId: string) {
    onClose()
    void navigate(applicationsPaths.detail(applicationId))
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{dateLabel}</DialogTitle>
      <Divider />
      <DialogContent sx={{ p: 0 }}>
        {events.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">{t('dialog.empty')}</Typography>
          </Box>
        ) : (
          <List disablePadding>
            {events.map((event, index) => (
              <CalendarEventRow
                key={event.id}
                event={event}
                showDivider={index > 0}
                deviceTimezone={deviceTimezone}
                onSelect={handleSelectEvent}
              />
            ))}
          </List>
        )}
      </DialogContent>
    </Dialog>
  )
}
