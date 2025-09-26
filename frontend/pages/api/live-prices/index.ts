import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  try {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'
    
    // Pass along query parameters
    const queryString = new URLSearchParams(req.query as Record<string, string>).toString()
    const url = `${backendUrl}/live-prices${queryString ? `?${queryString}` : ''}`
    
    const response = await fetch(url, {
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
      message: 'Failed to fetch live prices',
      error: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}
