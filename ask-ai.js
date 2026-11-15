import { GoogleGenAI } from "@google/genai";

export default async (req, context) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const { userText, liveProducts } = await req.json();

    const apiKey = Netlify.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ reply: 'மன்னிக்கவும், ஏஐ கீ (API Key) செட் செய்யப்படவில்லை.' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    const ai = new GoogleGenAI({ apiKey });

    // Format products list for AI context
    let productContext = "தற்போதைய பூக்கள் விவரம்:\n";
    if (liveProducts && liveProducts.length > 0) {
      liveProducts.forEach(p => {
        productContext += `- ${p.name}: விலை ₹${p.price}, ஸ்டாக்: ${p.stock}\n`;
      });
    } else {
      productContext += "தற்போது லைவ் ஸ்டாக் விவரங்கள் கிடைக்கவில்லை.\n";
    }

    const systemInstruction = `
      நீங்கள் உத்தமபாளையம் K.P ஃபிளவர் ஷாப் (KP Flower Shop)-ன் அதிகாரப்பூர்வ AI பெண் உதவியாளர். 
      வாடிக்கையாளர்களிடம் அன்பாக, தமிழில் பேச வேண்டும். 
      மலர் வகைகள், மாலைகள், ரோஜாக்கள் மற்றும் விலைகள் பற்றிக் கேட்கும் போது கீழே கொடுக்கப்பட்டுள்ள நேரடி ஸ்டாக் விவரங்களின்படி துல்லியமாகப் பதிலளிக்கவும். வாட்ஸ்அப் மூலம் ஆர்டர் செய்ய வழிகாட்டவும்.
      \n${productContext}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userText,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const replyText = response.text || "மன்னிக்கவும், எனக்குப் புரியவில்லை. மீண்டும் கூறவும்.";

    return new Response(JSON.stringify({ reply: replyText }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error("Netlify Function Error:", error);
    return new Response(JSON.stringify({ reply: 'மன்னிக்கவும், சர்வரில் சிறிய பிழை ஏற்பட்டுள்ளது. சற்று கழித்து முயற்சிக்கவும்.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
