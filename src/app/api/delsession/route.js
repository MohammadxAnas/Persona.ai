import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import validateSession from "@/middlewares/validateSession";

const prisma = new PrismaClient();

export async function DELETE(req) {
  try {
    const session = await validateSession(req);
    if (session.status !== 200) {
      return Response.json({ message: session.message, success: false }, { status: session.status });
    }

    const { searchParams } = new URL(req.url);
    const SessionId = searchParams.get("sesId");
    console.log(SessionId);

    if (!SessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.message.deleteMany({ where: { chatSessionId: SessionId } }),
      prisma.chatSession.delete({ where: { id: SessionId } }),
    ]);
    

    return NextResponse.json({ status: 200 });

  } catch (err) {
    console.error("Error deleting session:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const session = await validateSession(req);
    if (session.status !== 200) {
      return Response.json({ message: session.message, success: false }, { status: session.status });
    }

    const { searchParams } = new URL(req.url);
    const SessionId = searchParams.get("sesId");
    const title = searchParams.get("title");

    if (!SessionId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    const updatedSession = await prisma.chatSession.update({
      where: {id: SessionId},
      data: {title: title}
    })

    return NextResponse.json({ status: 200, updatedSession: updatedSession });

  } catch (err) {
    console.error("Error renaming session:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req) {
  try {
    const session = await validateSession(req);
    if (session.status !== 200) {
      return Response.json({ message: session.message, success: false }, { status: session.status });
    }

    const { searchParams } = new URL(req.url);
    const botId = searchParams.get("botId");
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    let bot = await prisma.aICharacter.findUnique({ where: { id: botId } });
    let isDFT = false;

  
    if (!bot) {
      bot = await prisma.dFTcharacter.findUnique({ where: { id: botId } });
      isDFT = true;
    }

    const chatSessions = await prisma.chatSession.findMany({
      where: {
        userId: userId,
        ...(isDFT
          ? { dftCharacterId: botId }
          : { aiCharacterId: botId }),
      },
      orderBy: { startedAt: "desc" },
    });

    return NextResponse.json({ status: 200, sessions: chatSessions });

  } catch (err) {
    console.error("Error deleting session:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}