"use client";

import { BookOpen, CheckCheck, Flame, LayoutGrid, SlidersHorizontal, Tickets, TriangleAlert, Scale, NotebookText, ScrollText, MapPin, ChevronRight, X, Video } from "lucide-react";
import { CENTERS } from "./page/centers/centers-data";
import { useRouter } from "next/navigation";
import { useSiteLanguage } from "@/app/site-language-provider";
import { useVideoLessonsEnabled } from "@/lib/use-video-lessons-enabled";

function MenuItem({
  icon,
  title,
  desc,
  href,
  page,
  badge,
  comingSoon = false
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  href: string;
  page: string;
  badge?: string;
  comingSoon?: boolean;
}) {
  const router = useRouter();
  return (
    <button className={`menuItem ${comingSoon ? "menuItemSoon" : ""}`} data-page={page} type="button" onClick={() => !comingSoon && router.push(href)} disabled={comingSoon}>
      <span className="miIcon">{icon}</span>
      <span className="miMain">
        <span className="miTextRow">
          <span className="miText">{title}</span>
          {badge ? <span className="soonBadge">{badge}</span> : null}
        </span>
        <span className="miDesc">{desc}</span>
      </span>
      <span className="miChevron">›</span>
    </button>
  );
}

export default function AppHome() {
  const router = useRouter();
  const { t } = useSiteLanguage();
  const videoLessonsEnabled = useVideoLessonsEnabled();
  return (
    <section className="view">
      <div className="homeHero card">
        <div className="homeTitle">{t("home.hero")}</div>
      </div>

      <div className="homeMenu">
        <MenuItem page="topics" icon={<LayoutGrid className="lucide" />} title={t("home.topicsTitle")} desc={t("home.topicsDesc")} href="/app/page/topics" />
        <MenuItem page="tickets" icon={<Tickets className="lucide" />} title={t("home.ticketsTitle")} desc={t("home.ticketsDesc")} href="/app/tickets" />
        <MenuItem page="custom" icon={<SlidersHorizontal className="lucide" />} title={t("home.customTitle")} desc={t("home.customDesc")} href="/app/page/custom" />
        <MenuItem page="mistakes" icon={<X className="lucide" />} title={t("home.mistakesTitle")} desc={t("home.mistakesDesc")} href="/app/page/mistakes" />
        <MenuItem page="answers" icon={<BookOpen className="lucide" />} title={t("home.answersTitle")} desc={t("home.answersDesc")} href="/app/page/answers" />
        <MenuItem page="exam" icon={<CheckCheck className="lucide" />} title={t("home.examTitle")} desc={t("home.examDesc")} href="/app/page/exam" />
      </div>

      <div className="homeSoonBlock">
        <div className="homeMenu homeMenuSoon">
        <MenuItem
            page="marathon"
            icon={<Flame className="lucide" />}
            title={t("home.marathonTitle")}
            desc={t("home.marathonDesc")}
            href="/app/page/marathon"
            comingSoon={false}
          />
          {videoLessonsEnabled ? (
            <MenuItem
              page="videos"
              icon={<Video className="lucide" />}
              title={t("home.videosTitle")}
              desc={t("home.videosDesc")}
              href="/app/page/videos"
              comingSoon={false}
            />
          ) : null}
        </div>
      </div>

      <div className="homeTheory">
        <div className="theoryGrid">
          <button className="theoryCard" data-page="rules" type="button" onClick={() => router.push("/app/page/rules")}>
            <ScrollText className="lucide" aria-hidden="true" />
            <span>{t("home.rulesTitle")}</span>
          </button>
          <button className="theoryCard" data-page="road-signs" type="button" onClick={() => router.push("/app/page/road-signs")}>
            <TriangleAlert className="lucide" aria-hidden="true" />
            <span>{t("home.roadSignsTitle")}</span>
          </button>
          <button className="theoryCard" data-page="fines" type="button" onClick={() => router.push("/app/page/fines")}>
            <Scale className="lucide" aria-hidden="true" />
            <span>{t("home.finesTitle")}</span>
          </button>
          <button className="theoryCard" data-page="cheatsheets" type="button" onClick={() => router.push("/app/page/cheatsheets")}>
            <NotebookText className="lucide" aria-hidden="true" />
            <span>{t("home.cheatsTitle")}</span>
          </button>
        </div>
        <button className="centersHomeCard" type="button" onClick={() => router.push("/app/page/centers")}>
          <span className="centersHomeIcon"><MapPin className="lucide" aria-hidden="true" /></span>
          <span className="centersHomeText">
            <b>{t("home.centersTitle")}</b>
            <small>{t("centers.homeDesc", { n: CENTERS.length })}</small>
          </span>
          <ChevronRight className="lucide centersHomeArrow" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
