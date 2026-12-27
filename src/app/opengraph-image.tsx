import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "The Event Link: whatever you're planning, we have a digital solution";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "src/assets/logo/logo-light.svg"), "base64");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#14243a", color: "#fff" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`data:image/svg+xml;base64,${logo}`} alt="" width={720} height={116} />
        <div style={{ display: "flex", fontSize: 80, lineHeight: 1.1, maxWidth: 960 }}>Whatever You&apos;re Planning, We Have a Digital Solution.</div>
      </div>
    ),
    size,
  );
}
