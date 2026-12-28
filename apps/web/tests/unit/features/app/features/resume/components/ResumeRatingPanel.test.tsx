import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ResumeRatingPanel } from '@/features/app/features/resume/components/ResumeRatingPanel'

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) => {
      if (key === 'rating.scoreDisplay') return `${params?.score} / 10`
      if (key === 'rating.scoreLabel')
        return `Resume rating: ${params?.score} out of 10`
      return key
    },
  }),
}))

describe('ResumeRatingPanel', () => {
  it('renders nothing when idle with no result or error', () => {
    const { container } = render(
      <ResumeRatingPanel
        isRating={false}
        ratingResult={null}
        ratingError={null}
        onCancel={jest.fn()}
        onDismiss={jest.fn()}
      />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('communicates progress politely and allows cancelling while rating', async () => {
    const user = userEvent.setup()
    const onCancel = jest.fn()

    render(
      <ResumeRatingPanel
        isRating={true}
        ratingResult={null}
        ratingError={null}
        onCancel={onCancel}
        onDismiss={jest.fn()}
      />,
    )

    const status = screen.getByRole('status')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(screen.getByText('rating.progressMessage')).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: 'rating.progressLabel' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'rating.cancel' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('displays the 1-decimal rating, renders markdown styling, and keeps raw HTML inert', async () => {
    const user = userEvent.setup()
    const onDismiss = jest.fn()
    const markdownFeedback = [
      '## Strengths',
      '- **Clear impact** using `TypeScript` and *NestJS*.',
      '1. Quantify more achievements.',
      '',
      '<img src=x onerror=alert(1)> Great impact metrics.',
    ].join('\n')

    render(
      <ResumeRatingPanel
        isRating={false}
        ratingResult={{ rating: 8, feedback: markdownFeedback }}
        ratingError={null}
        onCancel={jest.fn()}
        onDismiss={onDismiss}
      />,
    )

    expect(
      screen.getByRole('region', { name: 'rating.regionLabel' }),
    ).toBeInTheDocument()
    expect(screen.getByText('8.0 / 10')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Strengths' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Clear impact').tagName).toBe('STRONG')
    expect(screen.getByText('TypeScript').tagName).toBe('CODE')
    expect(screen.getByText('NestJS').tagName).toBe('EM')
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(
      screen.getByText('<img src=x onerror=alert(1)> Great impact metrics.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'rating.dismiss' }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('announces errors via an accessible alert', async () => {
    const user = userEvent.setup()
    const onDismiss = jest.fn()

    render(
      <ResumeRatingPanel
        isRating={false}
        ratingResult={null}
        ratingError="Service unavailable"
        onCancel={jest.fn()}
        onDismiss={onDismiss}
      />,
    )

    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent('Service unavailable')

    await user.click(screen.getByRole('button', { name: /close/i }))
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
