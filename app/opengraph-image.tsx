import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "곁에온 시니어펫. 퇴원 후 집으로 돌아온 노령 반려동물의 가장 안전한 회복 시간, 곁에온 시니어펫이 함께합니다.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  const font = await readFile(join(process.cwd(), "app/fonts/Pretendard-Bold.woff"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#F8FAFC",
          color: "#14532D",
          fontFamily: "Pretendard",
        }}
      >
        <div style={{ width: 28, height: "100%", background: "#14532D" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "72px 80px",
            flex: 1,
          }}
        >
          <div style={{ display: "flex", fontSize: 28, letterSpacing: "0.18em", fontWeight: 700 }}>
            ONGYEOT GROUP
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 72, fontWeight: 700, lineHeight: 1.25 }}>
              곁에온 시니어펫
            </div>
            <div style={{ display: "flex", marginTop: 18, fontSize: 28, letterSpacing: "0.08em" }}>
              GYEOTEON SENIOR PET
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 28, color: "#3D5248" }}>
            퇴원 후 집으로 돌아온 노령 반려동물의 회복을 함께합니다.
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "Pretendard",
          data: font,
          weight: 700,
          style: "normal",
        },
      ],
    },
  );
}
