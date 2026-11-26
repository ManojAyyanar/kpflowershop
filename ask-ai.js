exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { userText, liveProducts } = JSON.parse(event.body || "{}");
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: "Error: GEMINI_API_KEY Netlify env-la set aagala." }),
      };
    }

    const stockDetails =
      liveProducts && liveProducts.length > 0
        ? liveProducts
            .map((p) => `- ${p.name} (${p.category}): ₹${p.price} (இருப்பு: ${p.stock} யூனிட்)`)
            .join("\n")
        : "தற்போது ஸ்டாக் விவரங்கள் அப்டேட் செய்யப்படுகின்றன.";

    const shopPrompt = `நீ உத்தம்ப்பாளையத்தில் உள்ள KP Flower Shop-ன் பெண் உதவியாளர். கஸ்டமர்களிடம் கனிவாகவும், அசல் கடைக்காரர் போல உரிமையாகவும் தமிழில் சுருக்கமாக (2-3 வரிகளில்) பேசு.

    இன்றைய லைவ் ஸ்டாக் மற்றும் விலை பட்டியல்:
    ${stockDetails}

    கடையின் விதிகள்:
    1. மாலைகள் (Garlands): பெரிய மாலைகள் (₹150 - ₹170) மற்றும் சிறிய மாலைகள் (₹80 - ₹120) ஆகியவற்றுக்கு கஸ்டமர் கேட்டால் கொஞ்சம் பேரம் பேசி (Bargain செய்து) நல்ல விலைக்கு முடிவு செய்யலாம்.
    2. லூஸ் பூக்கள் (Loose Flowers): 100g ₹40 பிக்சட் விலை, பேரம் கிடையாது.
    3. ஸ்டாக் இல்லாத (0 Units) பொருட்களைக் கேட்டால், "தற்போது ஸ்டாக் இல்லை, ஆர்டர் கொடுத்தால் கட்டித் தருகிறோம்" என்று சொல்.
    4. கஸ்டமர் ஆர்டரை உறுதி செய்தால், எந்த தேதிக்கு (Order Date) மற்றும் எந்த நேரத்தில் டெலிவரி வேண்டும் என்பதைக் கேட்டு உறுதி செய்.

    கஸ்டமர் கேட்டது: "${userText}"`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: shopPrompt }] }],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      const apiMsg = data?.error?.message || `HTTP ${response.status}`;
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reply: `Gemini API Error: ${apiMsg}` }),
      };
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "மன்னிக்கவும், இப்போது பதில் உருவாக்க முடியவில்லை.";

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reply: `Server Error: ${error.message || error}` }),
    };
  }
};
