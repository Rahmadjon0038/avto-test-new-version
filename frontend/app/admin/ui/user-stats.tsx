"use client";

import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useAuth } from "@/app/auth-provider";
import { jsonOrError } from "@/lib/api-authed";

type Stats = {
  devices: number;
  activeToday: number;
  activeMonth: number;
  newToday: number;
  platforms: { web: number; android: number; ios: number };
  accounts: number;
};

export default function UserStats() {
  const { authFetch } = useAuth();
  const query = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => jsonOrError(await authFetch("/api/admin/stats")),
    refetchInterval: 60_000
  });
  const stats: Stats | undefined = query.data?.stats;

  const cards = [
    { label: "Jami qurilmalar", value: stats?.devices },
    { label: "Bugun faol", value: stats?.activeToday },
    { label: "30 kunda faol", value: stats?.activeMonth },
    { label: "Bugun yangi", value: stats?.newToday },
    { label: "Sayt", value: stats?.platforms.web },
    { label: "Android", value: stats?.platforms.android },
    { label: "iPhone", value: stats?.platforms.ios },
    { label: "Akkaunt ochganlar", value: stats?.accounts }
  ];

  return (
    <div className="adminPanelCard card" style={{ marginTop: 0 }}>
      <div className="adminPanelCardHead">
        <div className="adminPanelCardTitle">
          <Users className="lucide" aria-hidden="true" /> Foydalanuvchilar
        </div>
        <div className="adminPanelCardDesc">
          Har bir telefon yoki brauzer bir marta sanaladi. Sayt va ilovadan kirgan odam 2 ta qurilma bo‘ladi.
        </div>
      </div>

      {query.isError ? (
        <div className="adminPanelCardDesc">{(query.error as any)?.message || "Statistika yuklanmadi"}</div>
      ) : (
        <div className="adminSectionStats">
          {cards.map((card) => (
            <div className="adminStatCard" key={card.label}>
              <div className="adminStatLabel">{card.label}</div>
              <div className="adminStatValue">{card.value ?? "—"}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
