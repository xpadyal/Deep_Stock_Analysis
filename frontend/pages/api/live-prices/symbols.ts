import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const { symbols } = req.query

  if (!symbols || typeof symbols !== 'string') {
    return res.status(400).json({ message: 'Symbols parameter is required' })
  }

  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'
    const response = await fetch(`${backendUrl}/live-prices/symbols?symbols=${encodeURIComponent(symbols)}`, {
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
  } catch (error) {

    res.status(500).json({ 
      message: 'Failed to fetch stock prices',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
