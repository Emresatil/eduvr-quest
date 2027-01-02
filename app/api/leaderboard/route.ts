import { NextResponse } from "next/server";
import {
  getLeaderboardData,
  type LeaderboardBandFilter,
  type LeaderboardRange,
} from "@/lib/leaderboard";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawRange = searchParams.get("range");
  const rawBand = searchParams.get("band");
  const classroomId = searchParams.get("classroomId");

  const range: LeaderboardRange = rawRange === "all" ? "all" : "weekly";
  const band: LeaderboardBandFilter =
    rawBand === "K12" || rawBand === "HIGHER_ED" ? rawBand : "ALL";

  const entries = await getLeaderboardData({ range, band, classroomId });

  return NextResponse.json({
    ok: true,
    range,
    band,
    classroomId: classroomId ?? null,
    entries,
  });
}
