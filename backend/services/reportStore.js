import fs from "fs/promises";
import path from "path";

const REPORT_PATH = path.resolve("backend/data/reports.json");

export async function getReports() {
  const raw = await fs.readFile(REPORT_PATH, "utf8");
  return JSON.parse(raw);
}

export async function saveReports(reports) {
  await fs.writeFile(REPORT_PATH, `${JSON.stringify(reports, null, 2)}\n`, "utf8");
}

export async function addReport(report) {
  const reports = await getReports();
  reports.push(report);
  await saveReports(reports);
  return report;
}
