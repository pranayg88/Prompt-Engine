// src/lib/getDesc.ts
export function getDesc(obj: any, path: string, fallback = ""): string {
  const parts = path.split(".");
  let node = obj;
  for (const part of parts) {
    if (node && typeof node === "object" && part in node) node = node[part];
    else return fallback;
  }
  return typeof node === "string" ? node : fallback;
}
