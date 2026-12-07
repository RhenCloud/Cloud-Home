import { createError, defineEventHandler, setResponseHeader } from "h3";
import { siteConfig } from "~/config";
import type { Weather } from "~/types/api";
import { rememberLastGood } from "~~/server/utils/last-good";
import { memo } from "~~/server/utils/memo";
import { proxyGetJson } from "~~/server/utils/proxy";

type OpenMeteo = {
  current?: {
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    weather_code?: number;
    is_day?: number;
  };
};

/** 首页时钟卡的天气（Open-Meteo，免密钥）。15 分钟内复用，失败时沿用 3 小时内的旧数据。 */
export default defineEventHandler(async (event): Promise<Weather> => {
  const { latitude, longitude, timeZone } = siteConfig.locale;
  const qs = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,is_day",
    timezone: timeZone,
  });

  const fresh = await memo("weather", 900_000, () =>
    proxyGetJson<OpenMeteo, Weather | null>(event, {
      name: "Open-Meteo",
      url: `https://api.open-meteo.com/v1/forecast?${qs}`,
      allowedHosts: ["api.open-meteo.com"],
      cacheMaxAge: 900,
      fallback: null,
      transform: ({ current: c }) =>
        c && typeof c.temperature_2m === "number"
          ? {
              temp: Math.round(c.temperature_2m),
              feelsLike: Math.round(c.apparent_temperature ?? c.temperature_2m),
              humidity: Math.round(c.relative_humidity_2m ?? 0),
              code: c.weather_code ?? 0,
              isDay: c.is_day !== 0,
            }
          : null,
    })
  );

  const result = rememberLastGood("weather", fresh, 3 * 3_600_000);
  if (!result) throw createError({ statusCode: 502, statusMessage: "Weather unavailable" });
  setResponseHeader(event, "Cache-Control", "public, max-age=900");
  return result;
});
