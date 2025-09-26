// Direct API route to bypass Next.js proxy issues
import type { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {

    const backendUrl = 'http://localhost:8000/research'

    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    })

    if (!response.ok) {
      const errorText = await response.text()

      return res.status(response.status).json({ error: errorText })
    }

    const data = await response.json()
    
    // Set proper headers
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-cache')
    
    return res.status(200).json(data)

  } catch (error) {

    return res.status(500).json({
      error: 'Direct API request failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    })
  }
}

// Increase API timeout for this endpoint
export const config = {
  api: {
    responseLimit: false,
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
}
