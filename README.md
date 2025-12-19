# SpellSight - MTG Board Recognition

Play Magic: The Gathering remotely with AI-powered card recognition. Point your camera at your board, and SpellSight will identify your cards so your friends can see what you're playing.

## Features

- **Lobby System**: Create or join lobbies with unique 6-character codes
- **AI Card Recognition**: Uses OpenAI's GPT-4 Vision to identify MTG cards from video
- **Card Information**: Hover over detected cards to see full card images and details
- **Scryfall Integration**: Automatically fetches card data and high-quality images
- **Real-time Updates**: See who's in your lobby as they join

## Setup

### Prerequisites

- Node.js 18+ installed
- An OpenAI API key ([get one here](https://platform.openai.com/api-keys))
- A webcam

### Installation

1. Clone the repository

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file with your OpenAI API key:
```bash
cp .env.example .env.local
```

4. Edit `.env.local` and add your OpenAI API key:
```
OPENAI_API_KEY=sk-...
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

1. **Create a Lobby**:
   - Enter your username
   - Click "Create New Lobby"
   - Share the lobby code with your friends

2. **Join a Lobby**:
   - Enter your username
   - Enter the lobby code from your friend
   - Click "Join Lobby"

3. **Scan Your Board**:
   - Point your camera at your MTG board
   - Click "Scan for Cards"
   - Wait a few seconds for AI recognition
   - Detected cards will appear in the sidebar

4. **View Card Details**:
   - Hover over any detected card in the sidebar
   - A large card image will appear showing all details

## Deployment to Vercel

1. Install the Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Add your environment variables in the Vercel dashboard:
   - Go to your project settings
   - Navigate to "Environment Variables"
   - Add `OPENAI_API_KEY` with your API key

4. Redeploy:
```bash
vercel --prod
```

## Cost Considerations

- **OpenAI API**: ~$0.01-0.02 per scan (GPT-4 Vision pricing)
- **Scryfall API**: Free (please respect their rate limits)
- **Vercel Hosting**: Free tier includes 100GB bandwidth/month

## Technical Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **AI**: OpenAI GPT-4 Vision API
- **Card Data**: Scryfall API
- **Deployment**: Vercel

## Future Enhancements

- WebRTC peer-to-peer video streaming to see other players' boards
- Real-time card detection (continuous scanning)
- Battlefield state tracking (life totals, counters, etc.)
- Game history and replay
- Custom ML model for faster/cheaper card detection

## Privacy

- Video streams are processed locally in your browser
- Only captured frames are sent to OpenAI for card recognition
- No video or game data is permanently stored

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.
