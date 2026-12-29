import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

afterEach(() => {
  cleanup()
})

describe('App', () => {
  it('renders the hero heading and pipeline stages', () => {
    render(<App />)

    expect(
      screen.getByRole('heading', { level: 1, name: /Code Step By Step/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('Interactive Workflow Pipeline')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /ESLint Check/i })).toBeInTheDocument()
  })

  it('toggles between dark and light themes', () => {
    render(<App />)

    const toggleButton = screen.getByRole('button', { name: /Toggle color theme/i })
    expect(toggleButton).toHaveTextContent('Light Mode')

    fireEvent.click(toggleButton)
    expect(toggleButton).toHaveTextContent('Dark Mode')
  })

  it('updates the stage inspector when a stage is clicked', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /Vitest Suite/i }))
    expect(screen.getByText('$ npm run test')).toBeInTheDocument()
  })

  it('toggles checklist items and updates completion count', () => {
    render(<App />)

    expect(screen.getByText('3/4 done')).toBeInTheDocument()
    fireEvent.click(
      screen.getByRole('button', { name: /GitHub Actions workflow verified on main/i }),
    )
    expect(screen.getByText('4/4 done')).toBeInTheDocument()
  })
})
