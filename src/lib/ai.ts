import OpenAI from 'openai';
import { prisma } from './prisma';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface TranscriptionResult {
  text: string;
  confidence: number;
  timestamp: number;
}

export interface SentimentResult {
  sentiment: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL' | 'MIXED';
  confidence: number;
  score: number;
}

export interface InsightResult {
  type: 'ACTION_ITEM' | 'SENTIMENT_ANALYSIS' | 'KEY_TOPIC' | 'FOLLOW_UP' | 'OBJECTION' | 'OPPORTUNITY';
  content: string;
  confidence: number;
  timestamp: number;
}

export class AIService {
  // Transcribe audio to text
  static async transcribeAudio(audioBuffer: Buffer): Promise<TranscriptionResult> {
    try {
      const transcription = await openai.audio.transcriptions.create({
        file: new Blob([audioBuffer], { type: 'audio/wav' }),
        model: 'whisper-1',
        response_format: 'verbose_json',
      });

      return {
        text: transcription.text,
        confidence: transcription.duration || 0,
        timestamp: Date.now(),
      };
    } catch (error) {
      console.error('Transcription error:', error);
      throw new Error('Failed to transcribe audio');
    }
  }

  // Analyze sentiment of text
  static async analyzeSentiment(text: string): Promise<SentimentResult> {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Analyze the sentiment of the following text. Return a JSON object with sentiment (POSITIVE, NEGATIVE, NEUTRAL, or MIXED), confidence (0-1), and score (-1 to 1 where -1 is very negative and 1 is very positive).'
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.3,
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        sentiment: result.sentiment || 'NEUTRAL',
        confidence: result.confidence || 0.5,
        score: result.score || 0,
      };
    } catch (error) {
      console.error('Sentiment analysis error:', error);
      return {
        sentiment: 'NEUTRAL',
        confidence: 0.5,
        score: 0,
      };
    }
  }

  // Generate insights from call transcript
  static async generateInsights(transcript: string, callId: string): Promise<InsightResult[]> {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `Analyze the following call transcript and generate insights. Return a JSON array of insights with the following structure:
            [
              {
                "type": "ACTION_ITEM" | "KEY_TOPIC" | "FOLLOW_UP" | "OBJECTION" | "OPPORTUNITY",
                "content": "Description of the insight",
                "confidence": 0.0-1.0,
                "timestamp": 0
              }
            ]
            
            Focus on:
            - Action items that need to be completed
            - Key topics discussed
            - Follow-up items
            - Objections raised
            - Opportunities identified`
          },
          {
            role: 'user',
            content: transcript
          }
        ],
        temperature: 0.3,
      });

      const insights = JSON.parse(response.choices[0].message.content || '[]');
      
      // Save insights to database
      const savedInsights = await Promise.all(
        insights.map(async (insight: any) => {
          return await prisma.callInsight.create({
            data: {
              type: insight.type,
              content: insight.content,
              confidence: insight.confidence,
              timestamp: insight.timestamp,
              callId,
            },
          });
        })
      );

      return savedInsights;
    } catch (error) {
      console.error('Insight generation error:', error);
      return [];
    }
  }

  // Real-time insight generation for live calls
  static async generateRealTimeInsight(
    text: string, 
    callId: string, 
    context: string = ''
  ): Promise<InsightResult | null> {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `Analyze this real-time text from a call and generate a single insight if something important is detected. Return null if nothing significant is found.
            
            Context: ${context}
            
            Return JSON format:
            {
              "type": "ACTION_ITEM" | "KEY_TOPIC" | "FOLLOW_UP" | "OBJECTION" | "OPPORTUNITY",
              "content": "Description",
              "confidence": 0.0-1.0,
              "timestamp": ${Date.now()}
            }`
          },
          {
            role: 'user',
            content: text
          }
        ],
        temperature: 0.3,
      });

      const result = JSON.parse(response.choices[0].message.content || 'null');
      
      if (!result) return null;

      // Save to database
      const insight = await prisma.callInsight.create({
        data: {
          type: result.type,
          content: result.content,
          confidence: result.confidence,
          timestamp: result.timestamp,
          callId,
        },
      });

      return insight;
    } catch (error) {
      console.error('Real-time insight error:', error);
      return null;
    }
  }

  // Summarize call transcript
  static async summarizeCall(transcript: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'Create a concise summary of this call transcript, highlighting key points, decisions made, and action items.'
          },
          {
            role: 'user',
            content: transcript
          }
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      return response.choices[0].message.content || 'No summary available';
    } catch (error) {
      console.error('Summarization error:', error);
      return 'Failed to generate summary';
    }
  }
} 