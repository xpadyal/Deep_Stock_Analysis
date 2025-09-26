import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'

  try {
    if (req.method === 'GET') {
      // Get all portfolios
      const response = await fetch(`${backendUrl}/portfolios`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Backend responded with status: ${response.status}`)
      }

      const data = await response.json()
      res.status(200).json(data)

    } else if (req.method === 'POST') {
      // Create new portfolio
      const response = await fetch(`${backendUrl}/portfolios`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req.body),
      })

      if (!response.ok) {
        throw new Error(`Backend responded with status: ${response.status}`)
      }

      const data = await response.json()
      res.status(201).json(data)

    } else {
      return res.status(405).json({ message: 'Method not allowed' })
    }

  } catch (error) {

    res.status(500).json({ 
      message: 'Failed to handle portfolios request',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
