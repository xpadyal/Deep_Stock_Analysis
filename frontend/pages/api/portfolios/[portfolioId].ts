import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { portfolioId } = req.query
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'

  if (!portfolioId || typeof portfolioId !== 'string') {
    return res.status(400).json({ message: 'Portfolio ID is required' })
  }

  try {
    if (req.method === 'GET') {
      // Get portfolio details
      const response = await fetch(`${backendUrl}/portfolios/${portfolioId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 404) {
          return res.status(404).json({ message: 'Portfolio not found' })
        }
        throw new Error(`Backend responded with status: ${response.status}`)
      }

      const data = await response.json()
      res.status(200).json(data)

    } else if (req.method === 'PUT') {
      // Update portfolio
      const response = await fetch(`${backendUrl}/portfolios/${portfolioId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req.body),
      })

      if (!response.ok) {
        if (response.status === 404) {
          return res.status(404).json({ message: 'Portfolio not found' })
        }
        throw new Error(`Backend responded with status: ${response.status}`)
      }

      const data = await response.json()
      res.status(200).json(data)

    } else if (req.method === 'DELETE') {
      // Delete portfolio
      const response = await fetch(`${backendUrl}/portfolios/${portfolioId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 404) {
          return res.status(404).json({ message: 'Portfolio not found' })
        }
        throw new Error(`Backend responded with status: ${response.status}`)
      }

      res.status(204).end()

    } else {
      return res.status(405).json({ message: 'Method not allowed' })
    }

  } catch (error) {

    res.status(500).json({ 
      message: 'Failed to handle portfolio request',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
