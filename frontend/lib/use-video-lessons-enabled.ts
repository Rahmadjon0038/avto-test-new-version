"use client";

import { useQuery } from "@tanstack/react-query";

/**
 * Admin paneldagi "Video darslar" sozlamasi. `undefined` — hali noma'lum:
 * bu paytda bo'lim ko'rsatilmaydi, aks holda o'chirilgan bo'lim bir zum miltillab ketadi.
 */
export function useVideoLessonsEnabled(): boolean | undefined {
  const query = useQuery({
    queryKey: ["app-config", "video-lessons"],
    queryFn: async () => {
      const res = await fetch("/api/public/app-config");
      if (!res.ok) throw new Error("app-config");
      const data = await res.json();
      return data?.appConfig?.videoLessonsEnabled !== false;
    },
    staleTime: 60_000,
    refetchOnMount: "always"
  });
  return query.data;
}
