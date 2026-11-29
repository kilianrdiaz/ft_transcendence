export type CheckStatus = "ok" | "warning" | "error";

export type HealthReport = {
  status: "ok" | "degraded" | "down";
  timestamp: string;
  uptimeSeconds: number;
  checks: {
    database: { status: CheckStatus; latencyMs: number | null };
    storage: { status: CheckStatus };
    backups: {
      status: CheckStatus;
      count: number;
      lastBackupAt: string | null;
    };
  };
};

export async function getHealth(): Promise<HealthReport | null> {
  try {
    const response = await fetch("/api/health", {
      headers: { Accept: "application/json" },
    });
    if (!response.headers.get("content-type")?.includes("application/json"))
      return null;
    return (await response.json()) as HealthReport;
  } catch {
    return null;
  }
}
