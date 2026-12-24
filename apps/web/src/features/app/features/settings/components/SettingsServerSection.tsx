import DnsOutlinedIcon from '@mui/icons-material/DnsOutlined'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { getDisplayApiServerUrl, subscribeApiServerUrl } from '@/lib/api-server'

function getServerSnapshot(): string {
  return '/api'
}

/** Read-only display of the API server URL currently used by the web app. */
export function SettingsServerSection() {
  const { t } = useTranslation('settings')
  const apiServerUrl = useSyncExternalStore(
    subscribeApiServerUrl,
    getDisplayApiServerUrl,
    getServerSnapshot,
  )

  return (
    <>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2, pt: 2, display: 'block' }}
      >
        {t('server.heading')}
      </Typography>
      <List disablePadding>
        <ListItem>
          <ListItemIcon>
            <DnsOutlinedIcon />
          </ListItemIcon>
          <ListItemText
            primary={t('server.apiUrl')}
            secondary={apiServerUrl}
            slotProps={{
              secondary: { sx: { wordBreak: 'break-all' } },
            }}
          />
        </ListItem>
      </List>
      <Divider sx={{ mx: 2 }} />
    </>
  )
}
