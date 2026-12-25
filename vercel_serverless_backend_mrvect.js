// File ini ditaruh di folder /api/generate.js pada project Vercel kamu.
// Endpoint publiknya nanti otomatis menjadi: https://mrvect.id/api/generate

export default async function handler(req, res) {
    // Hanya izinkan metode POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed. Gunakan POST.' });
    }

    // Ambil API Key dari Environment Variable di Vercel (bukan di-hardcode di sini)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        return res.status(500).json({ error: 'GEMINI_API_KEY belum diatur di dashboard Vercel.' });
    }

    try {
        // Ambil payload yang dikirim dari frontend (index.html)
        const { contents, generationConfig } = req.body || {};

        if (!contents || !Array.isArray(contents)) {
            return res.status(400).json({ error: 'Payload tidak valid.' });
        }

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-image:generateContent?key=${apiKey}`;

        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents, generationConfig })
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json({
                error: data?.error?.message || `Gemini API Error (${response.status})`
            });
        }

        // Kembalikan hasil gambar ke browser
        return res.status(200).json(data);

    } catch (error) {
        console.error('Server Error:', error);
        return res.status(500).json({ error: 'Terjadi kesalahan pada server: ' + error.message });
    }
}