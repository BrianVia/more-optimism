import { readFile } from "node:fs/promises";
import type { APIContext } from "astro";
import satori from "satori";
import sharp from "sharp";
import { SECTIONS, TAGLINE, getArticles, getSections } from "../../lib/site";

interface Props {
  kicker?: string;
  title: string;
}

const SUN = "#fcc52c";
const INK = "#1c2340";
const ORANGE = "#a84300";

export async function getStaticPaths() {
  const articles = await getArticles();
  return [
    { params: { path: "home" }, props: { title: TAGLINE } },
    ...getSections(articles).map((section) => ({
      params: { path: `section/${section}` },
      props: { title: SECTIONS[section].description, kicker: SECTIONS[section].label },
    })),
    ...articles
      .filter((article) => !article.data.image)
      .map((article) => ({
        params: { path: `articles/${article.id}` },
        props: { title: article.data.title, kicker: SECTIONS[article.data.section].label },
      })),
  ];
}

const div = (style: object, children: unknown) => ({
  type: "div",
  key: null,
  props: { style: { display: "flex", ...style }, children },
});

export async function GET({ props }: APIContext<Props>) {
  const { title, kicker } = props;
  // Build scripts run from the project root. Bundling makes import.meta.url paths unreliable here.
  const [font, logo] = await Promise.all([
    readFile("src/assets/fonts/SchibstedGrotesk-Bold.ttf"),
    readFile("public/favicon.svg", "base64"),
  ]);
  const titleSize = title.length > 90 ? 54 : title.length > 50 ? 66 : 80;

  const svg = await satori(
    div(
      {
        width: 1200,
        height: 630,
        flexDirection: "column",
        padding: 72,
        background: SUN,
        color: INK,
      },
      [
        div({ alignItems: "center", gap: 16, fontSize: 36, letterSpacing: "-0.02em" }, [
          {
            type: "img",
            key: null,
            props: { src: `data:image/svg+xml;base64,${logo}`, width: 44, height: 44 },
          },
          "More Optimism",
        ]),
        div({ flexDirection: "column", gap: 20, width: 1056, marginTop: 64 }, [
          kicker
            ? div({ color: ORANGE, fontSize: 30, letterSpacing: "0.05em" }, kicker.toUpperCase())
            : null,
          div(
            {
              display: "block",
              width: 1056,
              lineClamp: 5,
              fontSize: titleSize,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
            },
            title,
          ),
        ]),
      ],
    ),
    {
      width: 1200,
      height: 630,
      fonts: [{ name: "Schibsted Grotesk", data: font, weight: 700, style: "normal" }],
    },
  );

  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
