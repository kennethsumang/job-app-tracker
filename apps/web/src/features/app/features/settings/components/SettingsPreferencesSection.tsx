import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined'
import Divider from '@mui/material/Divider'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { SalaryPeriod } from '@/features/app/features/applications/services/applications.service'
import {
  useUpdateUserSettings,
  useUserSettings,
} from '../hooks/use-user-settings'
import { COMMON_CURRENCIES, SALARY_PERIOD_OPTIONS } from '../types'
import { PickerDialog } from './PickerDialog'

/** Props for {@link SettingsPreferencesSection}. */
interface SettingsPreferencesSectionProps {
  /** Shows a result snackbar (message, optional error). */
  onSnackbar: (message: string, error?: boolean) => void
}

/** Editable preferences (default currency and default salary period). */
export function SettingsPreferencesSection({
  onSnackbar,
}: Readonly<SettingsPreferencesSectionProps>) {
  const { t } = useTranslation('settings')
  const { data: settings } = useUserSettings()
  const updateMutation = useUpdateUserSettings()

  const [currencyOpen, setCurrencyOpen] = useState(false)
  const [salaryPeriodOpen, setSalaryPeriodOpen] = useState(false)

  async function handleCurrencySelect(currency: string) {
    if (currency === settings?.defaultCurrency) return
    try {
      await updateMutation.mutateAsync({ defaultCurrency: currency })
      onSnackbar(t('preferences.currencyUpdated'))
    } catch {
      onSnackbar(t('preferences.currencyUpdateFailed'), true)
    }
  }

  async function handleSalaryPeriodSelect(period: string) {
    const typedPeriod = period as SalaryPeriod
    if (typedPeriod === settings?.defaultSalaryPeriod) return
    try {
      await updateMutation.mutateAsync({ defaultSalaryPeriod: typedPeriod })
      onSnackbar(t('preferences.salaryPeriodUpdated'))
    } catch {
      onSnackbar(t('preferences.salaryPeriodUpdateFailed'), true)
    }
  }

  const salaryPeriodLabel = settings?.defaultSalaryPeriod
    ? t(`preferences.salaryPeriods.${settings.defaultSalaryPeriod}`)
    : '—'

  return (
    <>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ px: 2, pt: 2, display: 'block' }}
      >
        {t('preferences.heading')}
      </Typography>
      <List disablePadding>
        <ListItemButton
          onClick={() => setCurrencyOpen(true)}
          disabled={updateMutation.isPending}
        >
          <ListItemIcon>
            <AttachMoneyOutlinedIcon aria-hidden="true" />
          </ListItemIcon>
          <ListItemText
            primary={t('preferences.currency')}
            secondary={settings?.defaultCurrency ?? '—'}
          />
          <ChevronRightIcon color="action" aria-hidden="true" />
        </ListItemButton>
        <ListItemButton
          onClick={() => setSalaryPeriodOpen(true)}
          disabled={updateMutation.isPending}
        >
          <ListItemIcon>
            <ScheduleOutlinedIcon aria-hidden="true" />
          </ListItemIcon>
          <ListItemText
            primary={t('preferences.salaryPeriod')}
            secondary={salaryPeriodLabel}
          />
          <ChevronRightIcon color="action" aria-hidden="true" />
        </ListItemButton>
      </List>
      <Divider sx={{ mx: 2 }} />

      <PickerDialog
        open={currencyOpen}
        title={t('preferences.selectCurrency')}
        options={COMMON_CURRENCIES}
        selected={settings?.defaultCurrency ?? ''}
        onClose={() => setCurrencyOpen(false)}
        onSelect={handleCurrencySelect}
      />

      <PickerDialog
        open={salaryPeriodOpen}
        title={t('preferences.selectSalaryPeriod')}
        options={SALARY_PERIOD_OPTIONS}
        selected={settings?.defaultSalaryPeriod ?? ''}
        onClose={() => setSalaryPeriodOpen(false)}
        onSelect={handleSalaryPeriodSelect}
        getOptionLabel={(period) => t(`preferences.salaryPeriods.${period}`)}
        searchable={false}
      />
    </>
  )
}
