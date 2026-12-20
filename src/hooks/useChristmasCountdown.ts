import { useEffect, useState } from 'react';

export interface ChristmasCountdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isChristmasDay: boolean;
}

function computeCountdown(): ChristmasCountdown {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const date = now.getDate();

  if (month === 11 && date === 25) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmasDay: true };
  }

  let target = new Date(year, 11, 25, 0, 0, 0, 0);
  if (now.getTime() >= target.getTime()) {
    target = new Date(year + 1, 11, 25, 0, 0, 0, 0);
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isChristmasDay: false };
}

export function useChristmasCountdown(): ChristmasCountdown {
  const [countdown, setCountdown] = useState<ChristmasCountdown>(() => computeCountdown());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(computeCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return countdown;
}
