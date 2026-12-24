import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { PROGRESS_STORAGE_KEY } from './lib/progress'

describe('App UI', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
  })

  it('renders the home map with 9 modules', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Jenkins Practice' })).toBeInTheDocument()
    expect(screen.getAllByText('Controller & Agents').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Migración CI/CD').length).toBeGreaterThan(0)
  })

  it('opens a module with summary, playground and challenges', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByText('Declarative Jenkinsfile')[0])
    expect(
      await screen.findByRole('heading', { name: /Declarative Jenkinsfile al grano/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('Resumen en 30 s')).toBeInTheDocument()
    expect(screen.getByText('Playground de Jenkinsfile')).toBeInTheDocument()
    expect(screen.getByText('Mini-retos')).toBeInTheDocument()
  })

  it('filters search results for a directive', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: 'Abrir búsqueda rápida' }))
    const input = await screen.findByLabelText('Buscar en el currículo')
    await user.type(input, 'cleanWs')
    expect(await screen.findByRole('button', { name: /cleanWs/ })).toBeInTheDocument()
  })

  it('gives a hint on a wrong pick, keeps the answer hidden and lets you retry', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByText('Controller & Agents')[0])
    await user.click(await screen.findByRole('button', { name: /Subir los executors/ }))
    expect(screen.getByRole('status')).toHaveTextContent(/Aún no.*Prueba otra/)
    const right = screen.getByRole('button', { name: /Poner el controller a 0/ })
    expect(right).not.toHaveClass('border-ok')
    await user.click(right)
    expect(screen.getByRole('status')).toHaveTextContent(/Correcto/)
    expect(right).toHaveClass('border-ok')
  })

  it('persists checklist progress in localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getAllByText('Controller & Agents')[0])
    const box = await screen.findByLabelText(
      'Puedo explicar controller vs agent vs executor',
    )
    await user.click(box)
    const stored = localStorage.getItem(PROGRESS_STORAGE_KEY)
    expect(stored).toContain('m1-k1')
  })

  it('plays a case: wrong line, right line, wrong fix, right fix, and saves it', async () => {
    const user = userEvent.setup()
    window.location.hash = '#/rompe-y-arregla/credencial'
    render(<App />)
    await user.click(await screen.findByRole('button', { name: 'Finished: FAILURE' }))
    expect(screen.getByRole('status')).toHaveTextContent(/Aún no.*no la causa/)
    expect(screen.queryByText('2. Elige el arreglo')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Could not find credentials/ }))
    expect(screen.getByRole('status')).toHaveTextContent(/Esa es/)

    await user.click(screen.getByRole('button', { name: "variable: 'registry-token'" }))
    expect(screen.getByText(/Prueba otro/)).toBeInTheDocument()
    expect(screen.getByText('FAILURE')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: "credentialsId: 'registry-token'" }))
    expect(await screen.findByText('SUCCESS', {}, { timeout: 4000 })).toBeInTheDocument()
    expect(screen.getByText('Build en verde.')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY)!).cases).toEqual({
      credencial: true,
    })
  })
})
