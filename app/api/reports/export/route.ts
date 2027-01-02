import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { getPerformanceAnalytics } from "@/lib/analytics";
import { prisma } from "@/lib/prisma";

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value == null ? "" : String(value);
  const safe = raw.replace(/"/g, '""');
  return /[;"\r\n,]/.test(safe) ? `"${safe}"` : safe;
}

function buildCsv(headers: string[], rows: Array<Array<string | number | null | undefined>>): string {
  const lines = [
    headers.map(escapeCsvCell).join(";"),
    ...rows.map((row) => row.map(escapeCsvCell).join(";")),
  ];
  return `\uFEFF${lines.join("\r\n")}`;
}

/**
 * Öğretmen ve Yönetici için Excel uyumlu UTF-8 BOM'lu CSV performans raporu üretir.
 * Öğretmen rolü yalnızca kendi sınıflarının verisini dışa aktarabilir.
 */
export async function GET(request: Request) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return NextResponse.json(
      { ok: false, error: "Rapor indirmek için giriş yapmalısınız." },
      { status: 401 }
    );
  }

  if (session.user.role !== "TEACHER" && session.user.role !== "ADMIN") {
    return NextResponse.json(
      { ok: false, error: "Bu işlem için öğretmen veya yönetici yetkisi gerekir." },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  const classroomId = searchParams.get("classroomId");
  const reportType =
    searchParams.get("type") === "students" ? "students" : "modules";

  if (classroomId && session.user.role === "TEACHER") {
    const cls = await prisma.classroom.findUnique({
      where: { id: classroomId },
      select: { teacherId: true },
    });
    if (!cls || cls.teacherId !== session.user.id) {
      return NextResponse.json(
        { ok: false, error: "Bu sınıfın raporunu indirme yetkiniz yok." },
        { status: 403 }
      );
    }
  }

  const analytics = await getPerformanceAnalytics({
    role: session.user.role,
    userId: session.user.id,
    classroomId,
  });

  const dateStamp = new Date().toISOString().slice(0, 10);

  if (reportType === "students") {
    const csv = buildCsv(
      [
        "Öğrenci Adı",
        "E-posta",
        "VR Kodu",
        "Sınıf / Takım",
        "Seviye",
        "Toplam XP",
        "Günlük Seri",
        "Toplam Oturum",
        "Başarılı Oturum",
        "VR Oturumu",
        "Ortalama Başarı (%)",
        "Toplam Süre (sn)",
      ],
      analytics.studentRows.map((st) => [
        st.name,
        st.email,
        st.vrCode,
        st.classroomName ?? "Kurum Geneli",
        st.level,
        st.totalXp,
        st.currentStreak,
        st.attempts,
        st.passedCount,
        st.vrAttempts,
        st.avgScore,
        st.totalDurationSeconds,
      ])
    );

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="eduvr-ogrenci-karnesi-${dateStamp}.csv"`,
      },
    });
  }

  const csv = buildCsv(
    [
      "Modül Başlığı",
      "Alan",
      "Kademe",
      "Deneme Sayısı",
      "Başarılı Oturum",
      "Geçme Oranı (%)",
      "Ortalama Başarı (%)",
      "Ortalama Süre (sn)",
      "Katılan Öğrenci",
    ],
    analytics.moduleStats.map((m) => [
      m.title,
      m.categoryLabel,
      m.levelBand === "K12" ? "K12" : "Yükseköğretim",
      m.attempts,
      m.passedCount,
      m.passRate,
      m.avgScore,
      m.avgDurationSeconds,
      m.uniqueStudents,
    ])
  );

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="eduvr-modul-analizi-${dateStamp}.csv"`,
    },
  });
}
