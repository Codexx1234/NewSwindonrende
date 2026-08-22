import { describe, expect, it } from "vitest";
import {
  createContentVisibilityLookup,
  sanitizePageComponentProperties,
  safeCssColor,
} from "./pageContent";

describe("page content safety contract", () => {
  it("removes control characters and keeps text as plain text", () => {
    const result = sanitizePageComponentProperties("text", {
      text: "Hola\u0000<script>alert('x')</script>",
      tag: "h1",
      fontSize: 999,
      lineHeight: 0.2,
      align: "center",
    });

    expect(result).toMatchObject({
      text: "Hola<script>alert('x')</script>",
      tag: "h1",
      fontSize: 96,
      lineHeight: 1,
      align: "center",
    });
    expect(result).not.toHaveProperty("html");
  });

  it("rejects unsafe image and button protocols while preserving safe URLs", () => {
    expect(
      sanitizePageComponentProperties("image", {
        imageUrl: "javascript:alert(1)",
        imageAlt: "Imagen",
      }).imageUrl
    ).toBeUndefined();
    expect(
      sanitizePageComponentProperties("button", {
        href: "data:text/html,<script>alert(1)</script>",
      }).href
    ).toBe("#contacto");
    expect(
      sanitizePageComponentProperties("button", { href: "//evil.example" }).href
    ).toBe("#contacto");
    expect(
      sanitizePageComponentProperties("button", {
        href: "#contacto-empresas",
        variant: "pink",
      })
    ).toMatchObject({ href: "#contacto-empresas", variant: "pink" });
  });

  it("clamps layout values and ignores unsupported CSS colors", () => {
    expect(
      sanitizePageComponentProperties("section", {
        backgroundColor: "url(javascript:alert(1))",
        paddingTop: 999,
        paddingBottom: -10,
        radius: 120,
      })
    ).toMatchObject({
      backgroundColor: undefined,
      paddingTop: 240,
      paddingBottom: 0,
      radius: 96,
    });
    expect(safeCssColor("#fff")).toBe("#fff");
    expect(safeCssColor("expression(alert(1))")).toBeUndefined();
  });

  it("keeps visibility metadata separate from filtered content", () => {
    const visibility = createContentVisibilityLookup([
      { componentId: "visible", properties: {}, isVisible: true },
      { componentId: "hidden", properties: {}, isVisible: false },
    ]);

    expect(visibility.get("visible")).toBe(true);
    expect(visibility.get("hidden")).toBe(false);
  });
});
