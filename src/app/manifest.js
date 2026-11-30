import { BRAND, SITE_URL } from "@/lib/brand";

export default function manifest() {
  return {
    name: `${BRAND.banglaName} (${BRAND.name})`,
    short_name: BRAND.shortName,
    description: BRAND.description,
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#167A37",
    lang: "bn-BD",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
