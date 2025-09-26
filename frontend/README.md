# Stock Research Agent Frontend

A modern Next.js React frontend for the AI-powered Stock Research Agent.

## Features

- 🚀 **Modern UI**: Built with Next.js 14, React 18, and Tailwind CSS
- 📱 **Responsive Design**: Works perfectly on desktop and mobile
- ⚡ **Real-time Updates**: Live streaming of research progress
- 🎨 **Beautiful Interface**: Clean, professional design with smooth animations
- 🔍 **Smart Search**: Easy-to-use research form with examples
- 📊 **Rich Results**: Detailed analysis display with expandable content
- 🏥 **Health Monitoring**: Real-time agent status checking
- 📋 **Copy to Clipboard**: Easy sharing of research results

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React Hooks

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Backend API running on port 8000

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
```

3. Start the development server:
```bash
npm run dev
# or
yarn dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

Create a `.env.local` file in the frontend directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Project Structure

```
frontend/
├── app/
│   ├── globals.css          # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Home page
├── components/
│   ├── AgentStatus.tsx     # Agent health status
│   ├── ResearchForm.tsx    # Research input form
│   └── ResearchResults.tsx # Results display
├── lib/
│   └── api.ts              # API client
├── types/
│   └── api.ts              # TypeScript types
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## API Integration

The frontend communicates with the backend API through:

- **Health Check**: `/health` - Agent status monitoring
- **Research**: `/research` - Single stock research
- **Streaming**: `/research/stream` - Real-time research updates
- **Batch**: `/research/batch` - Multiple stock research
- **Tools**: `/tools` - Available research tools
- **Info**: `/agent/info` - Agent capabilities

## Features Overview

### Research Form
- Stock topic input with examples
- Streaming toggle for real-time updates
- Max iterations slider
- Form validation and error handling

### Results Display
- Expandable message content
- Message type indicators (User, AI, Tool)
- Copy to clipboard functionality
- Research summary statistics
- Professional formatting

### Agent Status
- Real-time health monitoring
- Automatic refresh every 30 seconds
- Manual refresh button
- Visual status indicators

### Responsive Design
- Mobile-first approach
- Adaptive layouts for all screen sizes
- Touch-friendly interactions
- Optimized for both desktop and mobile

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Code Style

- TypeScript for type safety
- Tailwind CSS for styling
- Functional components with hooks
- Proper error handling
- Responsive design patterns

## Deployment

### Build for Production

```bash
npm run build
```

### Deploy to Vercel

1. Push code to GitHub
2. Connect repository to Vercel
3. Set environment variables
4. Deploy automatically

### Environment Variables for Production

```env
NEXT_PUBLIC_API_URL=https://your-api-domain.com
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is part of the Stock Research Agent system.
