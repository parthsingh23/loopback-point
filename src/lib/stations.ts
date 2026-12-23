import type { EffectiveStatus, Station } from "@/types/loopback";

export function getStation(stations: Station[], id: string): Station {
  return stations.find((s) => s.id === id) ?? stations[0];
}

export function getCapacityPct(station: Station): number {
  if (!station.maxCapacity) return 0;
  return Math.min(
    100,
    Math.round((station.capacity / station.maxCapacity) * 100),
  );
}

export function getEffectiveStatus(station: Station): EffectiveStatus {
  if (station.status === "closed") return "closed";
  if (station.status === "full" || station.capacity >= station.maxCapacity) {
    return "full";
  }
  if (getCapacityPct(station) >= 80) return "near-full";
  return "open";
}

export function getStatusLabel(status: EffectiveStatus): string {
  switch (status) {
    case "open":
      return "Open";
    case "near-full":
      return "Almost Full";
    case "full":
      return "Full";
    case "closed":
      return "Closed";
  }
}

export function findAlternateOpenStation(
  stations: Station[],
  excludeId: string,
): Station | null {
  return (
    stations.find((s) => {
      if (s.id === excludeId) return false;
      const eff = getEffectiveStatus(s);
      return eff !== "full" && eff !== "closed";
    }) ?? null
  );
}

export function getCapacityBarClass(status: EffectiveStatus): string {
  if (status === "open") return "bg-emerald-500";
  if (status === "near-full") return "bg-amber-500";
  return "bg-rose-600";
}
