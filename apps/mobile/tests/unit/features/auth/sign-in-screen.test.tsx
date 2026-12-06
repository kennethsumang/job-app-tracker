import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native'
import { PaperProvider } from 'react-native-paper'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { SignInScreen } from '@/features/auth/screens/SignInScreen'
import { lightPaperTheme } from '@/theme/colors'

const mockSignIn = jest.fn()
let mockIsPending = false
let mockParams: { error?: string } = {}

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
}))

jest.mock('@/features/auth/hooks/use-auth', () => ({
  useGoogleSignIn: () => ({
    signIn: mockSignIn,
    isPending: mockIsPending,
  }),
}))

function renderSignInScreen() {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 44, left: 0, right: 0, bottom: 34 },
      }}
    >
      <PaperProvider theme={lightPaperTheme}>
        <SignInScreen />
      </PaperProvider>
    </SafeAreaProvider>,
  )
}

describe('<SignInScreen />', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockIsPending = false
    mockParams = {}
  })

  it('renders title, subtitle, Google sign-in button, and helper hint', async () => {
    await renderSignInScreen()

    expect(screen.getByText('Job App Tracker')).toBeTruthy()
    expect(
      screen.getByText('Sign in to manage your job applications'),
    ).toBeTruthy()
    expect(screen.getByText('Continue with Google')).toBeTruthy()
    expect(
      screen.getByText(
        'Sign in or create an account automatically with Google.',
      ),
    ).toBeTruthy()
  })

  it('invokes Google sign-in when the button is pressed', async () => {
    mockSignIn.mockResolvedValueOnce('authenticated')
    await renderSignInScreen()

    await fireEvent.press(screen.getByTestId('google-sign-in-button'))

    await waitFor(() => {
      expect(mockSignIn).toHaveBeenCalledTimes(1)
    })
  })

  it('displays submitting copy while OAuth is in flight', async () => {
    mockIsPending = true
    await renderSignInScreen()

    expect(screen.getByText('Redirecting to Google…')).toBeTruthy()
  })

  it('renders a humanised ErrorBanner when ?error=access_denied is present', async () => {
    mockParams = { error: 'access_denied' }
    await renderSignInScreen()

    expect(
      screen.getByText('Google sign-in was cancelled. Please try again.'),
    ).toBeTruthy()
  })

  it('renders a humanised ErrorBanner when Google sign-in throws', async () => {
    mockSignIn.mockRejectedValueOnce(new Error('Network request failed'))
    await renderSignInScreen()

    await fireEvent.press(screen.getByTestId('google-sign-in-button'))

    expect(
      await screen.findByText(
        'Unable to reach the server. Check your internet connection and try again.',
      ),
    ).toBeTruthy()
  })
})
