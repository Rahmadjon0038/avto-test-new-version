"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bus, Clock, LocateFixed, MapPin, Navigation, Phone, Search, X } from "lucide-react";
import { useSiteLanguage } from "@/app/site-language-provider";
import { CENTERS, distanceKm, formatPhone, isOpenNow, mapUrl, routeUrl, toLang } from "./centers-data";

function normalize(value: string) {
  return value.toLowerCase().replace(/[‘’ʻʼ`´']/g, "").replace(/\s+/g, " ").trim();
}

export default function CentersPage() {
  const router = useRouter();
  const { t, language } = useSiteLanguage();
  const lang = toLang(language);
  const [query, setQuery] = useState("");
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState("");
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const locate = () => {
    if (!navigator.geolocation) {
      setLocateError(t("centers.locateFail"));
      return;
    }
    setLocating(true);
    setLocateError("");
    navigator.geolocation.getCurrentPosition(
      (result) => {
        setPosition({ lat: result.coords.latitude, lng: result.coords.longitude });
        setLocating(false);
      },
      () => {
        setLocateError(t("centers.locateFail"));
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  };

  const list = useMemo(() => {
    const q = normalize(query);
    const items = CENTERS.filter((center) => !q || normalize(`${center.name[lang]} ${center.address[lang]}`).includes(q)).map((center) => ({
      center,
      km: position ? distanceKm(position.lat, position.lng, center.lat, center.lng) : null
    }));
    if (position) items.sort((a, b) => (a.km || 0) - (b.km || 0));
    return items;
  }, [query, lang, position]);

  return (
    <section className="view centersPage">
      <div className="ticketHeader cheatHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/app")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> {t("common.back")}
        </button>
        <div className="cheatHeaderTitle">
          <div className="h2" style={{ margin: 0 }}>
            {t("centers.title")}
          </div>
          <div className="muted">{t("centers.subtitle", { n: CENTERS.length })}</div>
        </div>
      </div>

      <div className="centersToolbar">
        <label className="roadSignsSearch">
          <Search className="lucide" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("centers.search")}
            aria-label={t("centers.search")}
          />
          {query ? (
            <button type="button" className="roadSignsSearchClear" onClick={() => setQuery("")} aria-label={t("roadSigns.close")}>
              <X className="lucide" aria-hidden="true" />
            </button>
          ) : null}
        </label>
        <button type="button" className={`centersNear ${position ? "active" : ""}`} onClick={locate} disabled={locating}>
          <LocateFixed className="lucide" aria-hidden="true" />
          {locating ? t("centers.locating") : t("centers.nearest")}
        </button>
      </div>
      {locateError ? <p className="centersError">{locateError}</p> : null}

      {!list.length ? <div className="card roadSignsEmpty">{t("centers.empty")}</div> : null}

      <div className="centersGrid">
        {list.map(({ center, km }, index) => {
          const open = now ? isOpenNow(center, now) : null;
          return (
            <article key={center.id} className={`centerCard ${position && index === 0 ? "nearest" : ""}`}>
              <header className="centerHead">
                <span className="centerPin">
                  <MapPin className="lucide" aria-hidden="true" />
                </span>
                <div className="centerTitle">
                  <h2>{center.name[lang]}</h2>
                  <p>{center.address[lang]}</p>
                </div>
                {km !== null ? <span className="centerKm">{km < 10 ? km.toFixed(1) : Math.round(km)} km</span> : null}
              </header>

              <div className="centerInfo">
                <div className="centerLine">
                  <Clock className="lucide" aria-hidden="true" />
                  <span>{center.hours[lang]}</span>
                  {open !== null ? (
                    <span className={`centerStatus ${open ? "open" : "closed"}`}>{open ? t("centers.openNow") : t("centers.closedNow")}</span>
                  ) : null}
                </div>
                <div className="centerLine">
                  <Phone className="lucide" aria-hidden="true" />
                  <span className="centerPhones">
                    {center.phones.map((phone) => (
                      <a key={phone} href={`tel:${phone}`}>
                        {formatPhone(phone)}
                      </a>
                    ))}
                  </span>
                </div>
                {center.howTo[lang] ? (
                  <div className="centerLine">
                    <Bus className="lucide" aria-hidden="true" />
                    <span className="centerHow">{center.howTo[lang]}</span>
                  </div>
                ) : null}
              </div>

              <div className="centerActions">
                <a className="centerBtn primary" href={routeUrl(center)} target="_blank" rel="noopener noreferrer">
                  <Navigation className="lucide" aria-hidden="true" /> {t("centers.route")}
                </a>
                <a className="centerBtn" href={mapUrl(center)} target="_blank" rel="noopener noreferrer">
                  <MapPin className="lucide" aria-hidden="true" /> {t("centers.map")}
                </a>
                {center.phones[0] ? (
                  <a className="centerBtn" href={`tel:${center.phones[0]}`}>
                    <Phone className="lucide" aria-hidden="true" /> {t("centers.call")}
                  </a>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
      <p className="finesNote">{t("centers.note")}</p>
    </section>
  );
}
