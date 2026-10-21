import data from "./app.config.json";
export interface Screenshot {
  src: string;
  alt: string;
  caption: string;
}
export const config = data as Omit<typeof data, "screenshots"> & { screenshots: Screenshot[]; };
export const asset = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
export function validApkUrl(value: string) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      u.hostname === "github.com" &&
      /^\/[^/]+\/[^/]+\/releases\/download\/[^/]+\/.+\.apk$/i.test(
        u.pathname,
      ) &&
      !u.username &&
      !u.password
    );
  } catch {
    return false;
  }
}
export const formatSize = (bytes: number) =>
  `${(bytes / 1048576).toFixed(1)} MB`;
export const formatDate = (date: string) =>
  new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
