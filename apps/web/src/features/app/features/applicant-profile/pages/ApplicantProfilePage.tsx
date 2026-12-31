import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined'
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined'
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined'
import WorkOutlineRoundedIcon from '@mui/icons-material/WorkOutlineRounded'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Snackbar from '@mui/material/Snackbar'
import Tab from '@mui/material/Tab'
import Tabs from '@mui/material/Tabs'
import Typography from '@mui/material/Typography'
import { type SyntheticEvent, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'
import { CredentialsTabPanel } from '@/features/app/features/applicant-profile/components/CredentialsTabPanel'
import { EducationsTabPanel } from '@/features/app/features/applicant-profile/components/EducationsTabPanel'
import { ProfileTabPanel } from '@/features/app/features/applicant-profile/components/ProfileTabPanel'
import { SkillsTabPanel } from '@/features/app/features/applicant-profile/components/SkillsTabPanel'
import { UnsavedChangesDialog } from '@/features/app/features/applicant-profile/components/UnsavedChangesDialog'
import { WorkExperiencesTabPanel } from '@/features/app/features/applicant-profile/components/WorkExperiencesTabPanel'
import type { ApplicantProfileTab } from '@/features/app/features/applicant-profile/types'

interface SnackbarState {
  open: boolean
  message: string
  error: boolean
}

const DEFAULT_TAB: ApplicantProfileTab = 'profile'
const VALID_TABS = new Set<string>([
  'profile',
  'work-experiences',
  'educations',
  'credentials',
  'skills',
])

function parseTabParam(raw: string | null): ApplicantProfileTab {
  if (raw && VALID_TABS.has(raw)) {
    return raw as ApplicantProfileTab
  }
  return DEFAULT_TAB
}

/**
 * Tabbed Applicant Profile page (`/app/profile`).
 *
 * Hosts the core applicant profile (`?tab=profile` / default) and work
 * experience (`?tab=work-experiences`) panels, synchronizing the active tab
 * with the URL and guarding against accidental loss of unsaved edits on tab
 * switch.
 */
export function ApplicantProfilePage() {
  const { t } = useTranslation('applicantProfile')
  const [searchParams, setSearchParams] = useSearchParams()

  const activeTab = parseTabParam(searchParams.get('tab'))
  const [isActiveTabDirty, setIsActiveTabDirty] = useState(false)
  const [pendingTab, setPendingTab] = useState<ApplicantProfileTab | null>(null)
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    error: false,
  })

  const handleDirtyChange = useCallback((dirty: boolean) => {
    setIsActiveTabDirty(dirty)
  }, [])

  const handleFeedback = useCallback((message: string, error = false) => {
    setSnackbar({ open: true, message, error })
  }, [])

  function commitTabChange(nextTab: ApplicantProfileTab) {
    const nextParams = new URLSearchParams(searchParams)
    if (nextTab === DEFAULT_TAB) {
      nextParams.delete('tab')
    } else {
      nextParams.set('tab', nextTab)
    }
    setSearchParams(nextParams)
  }

  function handleTabChange(
    _event: SyntheticEvent,
    nextTab: ApplicantProfileTab,
  ) {
    if (nextTab === activeTab) return
    if (isActiveTabDirty) {
      setPendingTab(nextTab)
      return
    }
    commitTabChange(nextTab)
  }

  function handleConfirmDiscardAndSwitch() {
    if (!pendingTab) return
    const target = pendingTab
    setPendingTab(null)
    setIsActiveTabDirty(false)
    commitTabChange(target)
  }

  return (
    <Box sx={{ maxWidth: 820, mx: 'auto', px: { xs: 2, sm: 3 }, py: 3 }}>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h5" component="h1" sx={{ fontWeight: 700 }}>
          {t('title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t('subtitle')}
        </Typography>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          aria-label={t('tabs.ariaLabel')}
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab
            id="applicant-tab-profile"
            value="profile"
            label={t('tabs.profile')}
            icon={<PersonOutlineOutlinedIcon fontSize="small" />}
            iconPosition="start"
            aria-controls="applicant-tabpanel-profile"
          />
          <Tab
            id="applicant-tab-work-experiences"
            value="work-experiences"
            label={t('tabs.workExperiences')}
            icon={<WorkOutlineRoundedIcon fontSize="small" />}
            iconPosition="start"
            aria-controls="applicant-tabpanel-work-experiences"
          />
          <Tab
            id="applicant-tab-educations"
            value="educations"
            label={t('tabs.educations')}
            icon={<SchoolOutlinedIcon fontSize="small" />}
            iconPosition="start"
            aria-controls="applicant-tabpanel-educations"
          />
          <Tab
            id="applicant-tab-credentials"
            value="credentials"
            label={t('tabs.credentials')}
            icon={<VerifiedOutlinedIcon fontSize="small" />}
            iconPosition="start"
            aria-controls="applicant-tabpanel-credentials"
          />
          <Tab
            id="applicant-tab-skills"
            value="skills"
            label={t('tabs.skills')}
            icon={<PsychologyOutlinedIcon fontSize="small" />}
            iconPosition="start"
            aria-controls="applicant-tabpanel-skills"
          />
        </Tabs>
      </Box>

      <Box
        role="tabpanel"
        id="applicant-tabpanel-profile"
        aria-labelledby="applicant-tab-profile"
        hidden={activeTab !== 'profile'}
      >
        {activeTab === 'profile' ? (
          <ProfileTabPanel
            onDirtyChange={handleDirtyChange}
            onFeedback={handleFeedback}
          />
        ) : null}
      </Box>

      <Box
        role="tabpanel"
        id="applicant-tabpanel-work-experiences"
        aria-labelledby="applicant-tab-work-experiences"
        hidden={activeTab !== 'work-experiences'}
      >
        {activeTab === 'work-experiences' ? (
          <WorkExperiencesTabPanel
            onDirtyChange={handleDirtyChange}
            onFeedback={handleFeedback}
          />
        ) : null}
      </Box>

      <Box
        role="tabpanel"
        id="applicant-tabpanel-educations"
        aria-labelledby="applicant-tab-educations"
        hidden={activeTab !== 'educations'}
      >
        {activeTab === 'educations' ? (
          <EducationsTabPanel
            onDirtyChange={handleDirtyChange}
            onFeedback={handleFeedback}
          />
        ) : null}
      </Box>

      <Box
        role="tabpanel"
        id="applicant-tabpanel-credentials"
        aria-labelledby="applicant-tab-credentials"
        hidden={activeTab !== 'credentials'}
      >
        {activeTab === 'credentials' ? (
          <CredentialsTabPanel
            onDirtyChange={handleDirtyChange}
            onFeedback={handleFeedback}
          />
        ) : null}
      </Box>

      <Box
        role="tabpanel"
        id="applicant-tabpanel-skills"
        aria-labelledby="applicant-tab-skills"
        hidden={activeTab !== 'skills'}
      >
        {activeTab === 'skills' ? (
          <SkillsTabPanel
            onDirtyChange={handleDirtyChange}
            onFeedback={handleFeedback}
          />
        ) : null}
      </Box>

      <UnsavedChangesDialog
        open={pendingTab !== null}
        onStay={() => setPendingTab(null)}
        onDiscard={handleConfirmDiscardAndSwitch}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.error ? 'error' : 'success'}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}
