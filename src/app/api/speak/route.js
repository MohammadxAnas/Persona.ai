import textToSpeech from "@google-cloud/text-to-speech"
import { NextResponse } from "next/server"

export async function POST(req) {
  try{
    const {text, gender, languageCode = "hi-IN" } = await req.json();

    let ssmlGender = "NEUTRAL"; 

    if (gender?.toLowerCase() === "male") {
      ssmlGender = "MALE";
    } else if (gender?.toLowerCase() === "female") {
      ssmlGender = "FEMALE";
    }

    const client = new textToSpeech.TextToSpeechClient();

    const request = {
      input : {text},
      voice : {languageCode, ssmlGender: ssmlGender},
      audioConfig : { audioEncoding: "MP3" },
    };
    
    console.log(request);
    const [response] = await client.synthesizeSpeech(request);

    return new Response(response.audioContent,{
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });

  }catch(error){
    console.error("Google TTS Error:", error);
    return NextResponse.json({ error: "TTS failed", details: String(error) }, { status: 500 });
  }
} 