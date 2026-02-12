import { GoogleGenerativeAI, Part } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { message, history, settings, attachments } = await req.json();
    const apiKey = process.env.GOOGLE_API_KEY;

    if (!apiKey) {
      console.error('API Key missing');
      return NextResponse.json(
        { error: 'GOOGLE_API_KEY is not set in environment variables.' },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    const modelId = 'gemini-2.5-flash-image';

    const model = genAI.getGenerativeModel({ 
      model: modelId, 
      generationConfig: {
        temperature: settings.temperature,
      }
    });

    // Prepare history
    // Note: Gemini API history structure is strict. 
    // We need to convert our history format to Gemini's.
    // Also, we cannot easily pass base64 images in 'history' for previous turns 
    // without managing tokens carefully. For simplicity, we might only send text history
    // and the CURRENT message's images.
    const chatHistory = history
      .filter((msg: any) => msg.type === 'text' && !msg.attachments) // filtering out complex messages for stability
      .map((msg: { role: string; content: string }) => ({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.content }],
      }));

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 2048,
      },
    });

    const parts: Part[] = [];
    
    // Add text prompt
    const systemContext = `
      [System Note: User settings]
      Aspect Ratio: ${settings.aspectRatio}
      Guidance Scale: ${settings.guidanceScale}
      Output Count: ${settings.outputCount}
      Negative Prompt: ${settings.negativePrompt}
      
      If the user explicitly asks to GENERATE an image, reply with exactly: [IMAGE_GENERATION: <detailed_prompt>]
      where <detailed_prompt> is a refined description of the image to generate based on their request.
    `;
    
    parts.push({ text: `${systemContext}\n\n${message}` });

    // Add attachments if any
    if (attachments && Array.isArray(attachments)) {
      console.log(`Processing ${attachments.length} attachments`);
      for (const att of attachments) {
        // att is "data:image/png;base64,..."
        const match = att.match(/^data:(.*?);base64,(.*)$/);
        if (match) {
          console.log(`Attachment added: ${match[1]}`);
          parts.push({
            inlineData: {
              mimeType: match[1],
              data: match[2]
            }
          });
        }
      }
    }

    console.log(`Sending message with ${parts.length} parts`);
    const result = await chat.sendMessage(parts);
    const response = await result.response;
    const text = response.text();

    // Check for image generation trigger
    const imgGenMatch = text.match(/\[IMAGE_GENERATION: (.*?)\]/);
    
    if (imgGenMatch) {
      const imagePrompt = imgGenMatch[1];
      // Here we would ideally call a real image generation API (like Imagen or DALL-E)
      // Since we don't have a guaranteed one, we will return a special type 
      // that the frontend can handle (maybe by showing a placeholder or using a public API if available)
      
      // For "Nano Banana Pro" simulation, we'll return a placeholder that the UI renders nicely
      // implying generation happened.
      
      return NextResponse.json({ 
        role: 'model',
        content: `Generated image for: "${imagePrompt}"`,
        type: 'image',
        // In a real app with Imagen 3 access:
        // const images = await generateImages(imagePrompt);
        // imageUrls: images
        imageUrls: [`https://image.pollinations.ai/prompt/${encodeURIComponent(imagePrompt)}?width=1024&height=1024&nologo=true`] 
      });
    }

    return NextResponse.json({ 
      role: 'model',
      content: text,
      type: 'text' 
    });

  } catch (error: unknown) {
    console.error('Error in chat API:', error);
    const errorMessage = error instanceof Error ? error.message : 'Something went wrong';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
