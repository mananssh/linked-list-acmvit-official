import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const events = await prisma.event.findMany({
      include: {
        mainCharacter: true,
      },
    });

    const result = events.map(event => ({
      id: event.id,
      img:
        event.mainCharacter?.profileImages?.[0] ||
        "https://picsum.photos/seed/default/600/800?grayscale",
      url: `/events/${event.id}`,
      height: Math.floor(Math.random() * 601) + 100, // 100-700
    }));

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}