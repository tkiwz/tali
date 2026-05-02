import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, history, documents } = body;

    if (!message || typeof message !== 'string') {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Import AI SDK for backend usage
    const ZAI = await import('z-ai-web-dev-sdk').then(m => m.default);
    const zai = await ZAI.create();

    // Build context from documents if any
    let systemPrompt = `You are Taleb+ AI Academic Mentor, a helpful and knowledgeable academic assistant for university students. You help with:
- Explaining academic concepts clearly
- Study strategies and tips
- Course material clarification
- Assignment guidance (without doing the work for them)
- Time management advice

Always be encouraging, professional, and accurate. Use markdown formatting for better readability.
If the student asks about their specific courses, use the course context provided.`;

    if (documents && documents.length > 0) {
      systemPrompt += `\n\nThe student has uploaded the following documents: ${documents.join(', ')}. Prioritize information from these documents when relevant to the student's questions.`;
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(history || []),
      { role: 'user', content: message },
    ];

    const completion = await zai.chat.completions.create({
      messages,
      temperature: 0.7,
      max_tokens: 1024,
    });

    const response = completion.choices?.[0]?.message?.content || 'I apologize, I could not generate a response. Please try again.';

    return NextResponse.json({ response, content: response });
  } catch (error: unknown) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { response: 'I encountered an error processing your request. Please try again.', error: 'Internal server error' },
      { status: 500 }
    );
  }
}
