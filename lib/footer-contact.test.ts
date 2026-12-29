import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Footer } from "../components/sections/Footer";

const PHONE_MARKERS = ["01049343828", "010-4934-3828", "49343828", "4934-3828", "tel:"];

describe("footer contact", () => {
  it("shows the representative and email without phone digits in the initial HTML", () => {
    const html = renderToStaticMarkup(createElement(Footer));

    expect(html).toContain("대표 강에버");
    expect(html).toContain("mailto:ongyeot.official@gmail.com");
    expect(html).toContain("전화 문의");
    expect(html.match(/ongyeot\.official@gmail\.com/g)).toHaveLength(2);

    for (const marker of PHONE_MARKERS) {
      expect(html).not.toContain(marker);
    }
  });
});
