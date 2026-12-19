import type { WeatherAdvice } from '../types';

const API_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=39.9334&longitude=32.8597&current=temperature_2m,wind_speed_10m&daily=uv_index_max&timezone=auto';

interface OpenMeteoResponse {
  current: {
    temperature_2m: number;
    wind_speed_10m: number;
  };
  daily: {
    uv_index_max: number[];
  };
}

export async function fetchPatientWeatherAdvice(): Promise<WeatherAdvice> {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error('Hava durumu verisi alınamadı.');
  }
  const data = (await response.json()) as OpenMeteoResponse;
  const temperature = Math.round(data.current.temperature_2m);
  const windSpeed = Math.round(data.current.wind_speed_10m);
  const uvIndex = Math.round(data.daily.uv_index_max[0] ?? 0);

  let warningText = 'Hava koşulları dışarıda kısa yürüyüşler için uygun.';
  if (temperature < 10) {
    warningText =
      'Hava soğuk: Kemoterapi (Oksaliplatin) soğuk hassasiyetine karşı eldiven ve atkı kullanın.';
  } else if (uvIndex >= 5) {
    warningText =
      'UV indeksi yüksek: İmmünoterapi/Radyoterapi cildi için SPF 50+ güneş kremi sürün.';
  }

  return { temperature, windSpeed, uvIndex, warningText };
}