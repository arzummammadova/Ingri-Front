"use client";

import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { adminService } from "@/services/adminService";
import { useCan } from "@/hooks/usePermissions";
import QueryState from "@/ui/components/QueryState";
import { SectionTitle, StatTile } from "@/ui/components/primitives";

export default function AdminOverview() {
  const t = useTranslations("admin");
  const { can } = useCan();
  const allowed = can("stats.read");
  const query = useQuery({ queryKey: ["admin", "stats"], queryFn: adminService.stats, enabled: allowed });
  const data = query.data;
  const tiles = data
    ? [
        { key: "users", value: data.users, tone: "bg-lilac" },
        { key: "admins", value: data.admins, tone: "bg-peach" },
        { key: "plans", value: data.plans, tone: "bg-mint" },
        { key: "podcasts", value: data.podcasts, tone: "bg-aqua" },
        { key: "grammar", value: data.grammar, tone: "bg-lilac" },
        { key: "listening", value: data.listening, tone: "bg-mint" },
        { key: "words", value: data.words, tone: "bg-peach" },
      ]
    : [];
  return (
    <div>
      <SectionTitle kicker={t("kicker")} title={t("title")} text={t("text")} />
      {allowed ? (
        <QueryState isLoading={query.isLoading} isError={query.isError} onRetry={() => query.refetch()}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {tiles.map((tile) => (
              <StatTile key={tile.key} label={t(`stats.${tile.key}`)} value={String(tile.value)} tone={tile.tone} />
            ))}
          </div>
        </QueryState>
      ) : (
        <p className="text-sm text-muted-foreground">{t("pickSection")}</p>
      )}
    </div>
  );
}
