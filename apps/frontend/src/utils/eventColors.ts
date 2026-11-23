/** Contrast ratio compliant for normal text on a solid event color. */
export function readableTextColor(hex: string): "#111827" | "#ffffff" {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return "#ffffff";
  const channel = (s: string) => {
    const v = parseInt(s, 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const rgb = match[1];
  const luminance =
    0.2126 * channel(rgb.slice(0, 2)) +
    0.7152 * channel(rgb.slice(2, 4)) +
    0.0722 * channel(rgb.slice(4, 6));
  const contrastWhite = 1.05 / (luminance + 0.05);
  const darkLuminance =
    0.2126 * channel("11") + 0.7152 * channel("18") + 0.0722 * channel("27");
  const contrastDark = (luminance + 0.05) / (darkLuminance + 0.05);
  return contrastWhite >= contrastDark ? "#ffffff" : "#111827";
}
