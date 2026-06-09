import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { SiteShell } from "@/components/SiteShell";
import { call } from "@/lib/call";

export const Route = createFileRoute("/map")({
  head: () => ({
    meta: [
      { title: "map — personal.zone" },
      { name: "description", content: "color the world, one country at a time" },
    ],
  }),
  component: MapPage,
});

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const PALETTE = [
  "#ff3ec8", // hot pink
  "#3ef6ff", // cyan
  "#caff3a", // lime
  "#ff7a3a", // sunset
  "#a44bff", // purple
  "#ffe53a", // yellow
  "#3aff8b", // mint
  "#ffffff", // white
];

type ColorRow = { country_code: string; color: string };

function MapPage() {
  const [colors, setColors] = useState<Record<string, string>>({});
  const [title, setTitle] = useState("my world");
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState("");
  const [selectedColor, setSelectedColor] = useState<string>(PALETTE[0]);
  const [eraser, setEraser] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const [position, setPosition] = useState<{ coordinates: [number, number]; zoom: number }>({
    coordinates: [0, 0],
    zoom: 1,
  });

  async function load() {
    const res = await call<{ colors: ColorRow[]; title: string }>("listCountryColors");
    const map: Record<string, string> = {};
    (res.colors ?? []).forEach((r) => { map[r.country_code] = r.color; });
    setColors(map);
    setTitle(res.title);
  }
  useEffect(() => { load(); }, []);

  async function paint(code: string) {
    if (!code) return;
    if (eraser) {
      setColors((c) => { const n = { ...c }; delete n[code]; return n; });
      await call("clearCountryColor", { country_code: code });
    } else {
      setColors((c) => ({ ...c, [code]: selectedColor }));
      await call("setCountryColor", { country_code: code, color: selectedColor });
    }
  }

  async function saveTitle() {
    const t = titleDraft.trim();
    if (!t) { setEditingTitle(false); return; }
    setTitle(t);
    setEditingTitle(false);
    await call("setMapTitle", { title: t });
  }

  const count = useMemo(() => Object.keys(colors).length, [colors]);

  return (
    <SiteShell>
      <div className="flex items-end justify-between mb-4 flex-wrap gap-3">
        {editingTitle ? (
          <div className="flex gap-2 items-center">
            <input
              className="y2k-input text-3xl !w-auto"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              autoFocus
              onKeyDown={(e) => { if (e.key === "Enter") saveTitle(); if (e.key === "Escape") setEditingTitle(false); }}
            />
            <button className="y2k-btn" onClick={saveTitle}>save</button>
          </div>
        ) : (
          <h1
            className="text-5xl y2k-rainbow-text cursor-pointer"
            title="click to edit"
            onClick={() => { setTitleDraft(title); setEditingTitle(true); }}
          >
            ◉ {title}
          </h1>
        )}
        <p className="text-sm text-[var(--color-muted-foreground)] font-[var(--font-display)]">
          {count} countries painted
        </p>
      </div>

      <div className="y2k-card p-4 mb-4 flex flex-wrap items-center gap-3">
        <span className="font-[var(--font-display)] text-[var(--color-accent)]">brush:</span>
        {PALETTE.map((c) => (
          <button
            key={c}
            onClick={() => { setSelectedColor(c); setEraser(false); }}
            className="w-8 h-8 rounded-sm border-2"
            style={{
              background: c,
              borderColor: selectedColor === c && !eraser ? "white" : "transparent",
              boxShadow: selectedColor === c && !eraser ? "0 0 12px " + c : "none",
            }}
            aria-label={`color ${c}`}
          />
        ))}
        <button
          onClick={() => setEraser((v) => !v)}
          className={"y2k-btn-ghost y2k-btn " + (eraser ? "!text-[var(--color-primary)] !border-[var(--color-primary)]" : "")}
        >
          ✗ eraser {eraser ? "(on)" : ""}
        </button>
        <span className="ml-auto text-xs text-[var(--color-muted-foreground)] font-[var(--font-display)]">
          {hovered ? `→ ${hovered}` : "click a country to paint it"}
        </span>
      </div>

      <div className="y2k-card p-2 overflow-hidden relative">
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-1">
          <button
            className="y2k-btn !px-3 !py-1 text-lg"
            onClick={() => setPosition((p) => ({ ...p, zoom: Math.min(p.zoom * 1.5, 12) }))}
            aria-label="zoom in"
          >＋</button>
          <button
            className="y2k-btn !px-3 !py-1 text-lg"
            onClick={() => setPosition((p) => ({ ...p, zoom: Math.max(p.zoom / 1.5, 1) }))}
            aria-label="zoom out"
          >－</button>
          <button
            className="y2k-btn-ghost y2k-btn !px-2 !py-1 text-xs"
            onClick={() => setPosition({ coordinates: [0, 0], zoom: 1 })}
            aria-label="reset"
          >reset</button>
        </div>
        <ComposableMap
          projection="geoEqualEarth"
          projectionConfig={{ scale: 160 }}
          style={{ width: "100%", height: "auto", background: "transparent" }}
        >
          <ZoomableGroup
            center={position.coordinates}
            zoom={position.zoom}
            minZoom={1}
            maxZoom={12}
            onMoveEnd={(p) => setPosition(p as any)}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const code: string = String(geo.id);
                  const name: string = geo.properties?.name ?? code;
                  const fill = colors[code] ?? "rgba(130, 90, 200, 0.25)";
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onMouseEnter={() => setHovered(name)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => paint(code)}
                      style={{
                        default: {
                          fill,
                          stroke: "#3ef6ff",
                          strokeWidth: 0.4 / position.zoom,
                          outline: "none",
                          cursor: "pointer",
                        },
                        hover: {
                          fill: colors[code] ?? "rgba(255, 62, 200, 0.5)",
                          stroke: "#ffffff",
                          strokeWidth: 0.8 / position.zoom,
                          outline: "none",
                        },
                        pressed: { fill, outline: "none" },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </div>

      <p className="mt-4 text-center text-xs text-[var(--color-muted-foreground)] font-[var(--font-display)]">
        ✦ scroll/pinch to zoom · drag to pan · click to paint ✦
      </p>
    </SiteShell>
  );
}
