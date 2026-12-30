import type { TestRecord } from "../../types/testRecord";

/**
 * Initiates direct browser download of the canonical test record JSON.
 */
export function downloadRecordJson(record: TestRecord): void {
  const jsonString = JSON.stringify(record, null, 2);
  const blob = new Blob([jsonString], { type: "application/json;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${record.id}_forensic_record.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
