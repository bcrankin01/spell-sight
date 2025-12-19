import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

interface ScryfallCard {
  name: string;
  type_line: string;
  mana_cost?: string;
  power?: string;
  toughness?: string;
  oracle_text?: string;
  image_uris?: {
    normal: string;
  };
}

async function searchCardOnScryfall(cardName: string): Promise<ScryfallCard | null> {
  try {
    const response = await fetch(
      `https://api.scryfall.com/cards/named?fuzzy=${encodeURIComponent(cardName)}`
    );

    if (!response.ok) return null;

    return await response.json();
  } catch (error) {
    console.error('Error fetching from Scryfall:', error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const { image } = await request.json();

    if (!image || typeof image !== 'string') {
      return NextResponse.json(
        { error: 'Image data is required' },
        { status: 400 }
      );
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Initialize OpenAI client
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    // Use OpenAI Vision to detect cards
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `You are analyzing an image of a Magic: The Gathering game board.
Identify all visible MTG cards in the image. For each card you can clearly identify, provide:
1. The exact card name
2. Whether it's tapped or untapped (if you can tell)

Return your response as a JSON array with this format:
[
  {"name": "Card Name", "tapped": true/false},
  ...
]

Only include cards you can identify with high confidence. If you cannot clearly identify any cards, return an empty array.
Be specific with card names - use the exact printed name.`,
            },
            {
              type: 'image_url',
              image_url: {
                url: image,
              },
            },
          ],
        },
      ],
      max_tokens: 1000,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      return NextResponse.json({ cards: [] });
    }

    // Parse the AI response
    let detectedCards: Array<{ name: string; tapped?: boolean }> = [];
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        detectedCards = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      console.log('AI response:', content);
    }

    // Enrich with Scryfall data
    const enrichedCards = await Promise.all(
      detectedCards.map(async (card) => {
        const scryfallData = await searchCardOnScryfall(card.name);

        if (!scryfallData) {
          return {
            name: card.name,
            type: 'Unknown',
            tapped: card.tapped,
          };
        }

        return {
          name: scryfallData.name,
          type: scryfallData.type_line,
          manaCost: scryfallData.mana_cost,
          power: scryfallData.power,
          toughness: scryfallData.toughness,
          text: scryfallData.oracle_text,
          imageUrl: scryfallData.image_uris?.normal,
          tapped: card.tapped,
        };
      })
    );

    return NextResponse.json({ cards: enrichedCards });
  } catch (error) {
    console.error('Error recognizing cards:', error);
    return NextResponse.json(
      { error: 'Failed to recognize cards', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
