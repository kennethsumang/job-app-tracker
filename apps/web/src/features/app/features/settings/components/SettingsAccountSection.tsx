import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined'
import PersonOutlinedIcon from '@mui/icons-material/PersonOutlined'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'

/** Props for {@link SettingsAccountSection}. */
interface SettingsAccountSectionProps {
  /** Display name of the signed-in user, shown read-only. */
  name: string
  /** Email of the signed-in user, shown read-only. */
  email: string
}

/** Read-only account summary (name and email address). */
export function SettingsAccountSection({
  name,
  email,
}: Readonly<SettingsAccountSectionProps>) {
  const { t } = useTranslation('settings')

  return (
    <>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2, pt: 2, display: 'block' }}
      >
        {t('account.heading')}
      </Typography>
      <List disablePadding>
        <ListItem>
          <ListItemIcon>
            <PersonOutlinedIcon />
          </ListItemIcon>
          <ListItemText primary={t('account.name')} secondary={name} />
        </ListItem>
        <ListItem>
          <ListItemIcon>
            <EmailOutlinedIcon />
          </ListItemIcon>
          <ListItemText primary={t('account.email')} secondary={email} />
        </ListItem>
      </List>
      <Divider sx={{ mx: 2 }} />
    </>
  )
}
