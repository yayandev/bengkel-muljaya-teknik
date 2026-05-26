import { GoogleGenAI, Type } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini SDK with telemetry user-agent header as per guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

export async function POST(req: NextRequest) {
  try {
    const { message, carMaker, carModel, carYear } = await req.json();

    if (!message || message.trim() === "") {
      return NextResponse.json({ error: "Keluhan mobil tidak boleh kosong." }, { status: 400 });
    }

    const carDescription = carMaker && carModel
      ? `Mobil: ${carMaker} ${carModel} (${carYear || "Tahun tidak diketahui"})`
      : "Mobil: Umum / tidak disebutkan";

    const prompt = `Analisis keluhan kendaraan berikut dan berikan diagnosa awal yang profesional dan komparatif.
${carDescription}
Keluhan: "${message}"

Sediakan respon terstruktur dalam bahasa Indonesia yang ramah, sopan, mendidik, dan meyakinkan pelanggan bahwa Bengkel Mul Jaya Teknik adalah solusi terbaik.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: `Anda adalah Kepala Mekanik Senior legendaris di "Bengkel Mobil Mul Jaya Teknik" Pandeglang yang berpengalaman lebih dari 25 tahun memperbaiki segala jenis mobil (Jepang, Eropa, Diesel, Bensin).
Tugas Anda adalah menganalisis keluhan mobil pelanggan secara objektif, menenangkan kekhawatiran mereka, memberikan edukasi teknis yang mudah dipahami (anti-AI-slop jargon), dan memandu mereka untuk melakukan booking servis.
Meskipun profesional, ingatkan secara halus bahwa diagnosa terbaik harus dilakukan langsung dengan pemeriksaan fisik di bengkel menggunakan scanner & peralatan lengkap kami.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["possibleCauses", "recommendation", "estimatedUrgency", "mulJayaAction", "whatsappMessage"],
          properties: {
            possibleCauses: {
              type: Type.ARRAY,
              description: "Daftar kemungkinan penyebab masalah teknis",
              items: {
                type: Type.OBJECT,
                required: ["cause", "severity", "explanation"],
                properties: {
                  cause: {
                    type: Type.STRING,
                    description: "Nama komponen atau jenis masalah (misal: Kampas Rem Tipis, Kebocoran Oli Selang)"
                  },
                  severity: {
                    type: Type.STRING,
                    description: "Tingkat keseriusan: 'Ringan', 'Sedang', atau 'Serius'"
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "Penjelasan mendetail mengenai komponen tersebut dan mengapa masalah ini terjadi"
                  }
                }
              }
            },
            recommendation: {
              type: Type.STRING,
              description: "Saran tindakan segera yang harus dilakukan pengemudi untuk mencegah kerusakan lebih parah"
            },
            estimatedUrgency: {
              type: Type.STRING,
              description: "Tingkat urgensi, contoh: 'Segera Diperiksa (Sangat Penting)', 'Bisa Dijadwalkan Reguler', 'Bahaya Jika Dipakai Jalan'"
            },
            mulJayaAction: {
              type: Type.STRING,
              description: "Bagaimana cara kerja tim mekanik Mul Jaya Teknik menyelesaikan masalah ini secara spesifik di bengkel"
            },
            whatsappMessage: {
              type: Type.STRING,
              description: "Teks template untuk dikirim ke WhatsApp booking. Harus merangkum keluhan, perkiraan masalah, dan keinginan menjadwalkan periksaan fisik."
            }
          }
        }
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText.trim());

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Error diagnosing vehicle issue:", error);
    return NextResponse.json({
      error: "Gagal memproses analisis saat ini. Silakan hubungi kami langsung via WhatsApp untuk konsultasi.",
      details: error?.message || ""
    }, { status: 500 });
  }
}
