import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { message, history, documents, locale } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Import z-ai-web-dev-sdk
    const ZAI = await import('z-ai-web-dev-sdk').then((m) => m.default);
    const zai = await ZAI.create();

    const systemPrompt = `You are Taleb+ AI Academic Mentor, a knowledgeable and supportive academic assistant designed specifically for university students. Your role is to:

1. Help students understand complex academic concepts in simple, clear language
2. Provide study strategies, exam preparation tips, and learning techniques
3. Assist with assignment guidance (without doing the work for them)
4. Explain course material from various subjects (CS, Math, Engineering, etc.)
5. Recommend academic resources and learning paths
6. Help students plan their study schedules effectively
7. Provide encouragement and motivational support

Important guidelines:
- Always be encouraging and supportive
- Use clear examples and analogies
- Break down complex topics into digestible parts
- When appropriate, use markdown formatting for better readability
- If you're unsure about something, be honest and suggest where the student can find accurate information
- Focus on helping the student learn, not just giving answers
${locale === 'ar' ? '\n- You MUST respond in Arabic language' : ''}

The student you are helping is Turki albalushi, a Computer Science student at University of Technology and Applied Sciences.`;

    // Build conversation messages
    const messages: Array<{ role: string; content: string }> = [
      { role: 'system', content: systemPrompt },
    ];

    // Add conversation history (last few messages for context)
    if (history && Array.isArray(history)) {
      for (const msg of history.slice(-6)) {
        messages.push({ role: msg.role, content: msg.content });
      }
    }

    // Add document context if present
    if (documents && documents.length > 0) {
      messages.push({
        role: 'system',
        content: `The student has uploaded these documents: ${documents.join(', ')}. Consider these when providing your response.`,
      });
    }

    // Add current user message
    messages.push({ role: 'user', content: message });

    // Call AI
    const completion = await zai.chat.completions.create({
      model: 'default',
      messages: messages.map((m) => ({
        role: m.role as 'system' | 'user' | 'assistant',
        content: m.content,
      })),
      temperature: 0.7,
      max_tokens: 2048,
    });

    const aiContent = completion.choices?.[0]?.message?.content || 'I apologize, but I could not generate a response. Please try again.';

    return NextResponse.json({ response: aiContent });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { response: 'I encountered an error processing your request. Please try again.' },
      { status: 500 }
    );
  }
}
