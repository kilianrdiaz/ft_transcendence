import { useState } from "react";
const backgrounds = [
  "#DDD6FE",
  "#BAE6FD",
  "#A7F3D0",
  "#FED7AA",
  "#FBCFE8",
  "#FDE68A",
];
const skins = ["#F6C9A6", "#DCA47D", "#A96D49", "#75462F"];
const hairs = ["#38251F", "#171827", "#B86B35", "#E8BE69"];
function draw(
  index: number,
  bg: number,
  skin: number,
  hair: number,
  glasses: boolean,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 400;
  canvas.height = 400;
  const c = canvas.getContext("2d")!;
  c.scale(4, 4);
  const ellipse = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    color: string,
  ) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fill();
  };
  c.fillStyle = backgrounds[bg];
  c.fillRect(0, 0, 100, 100);
  ellipse(50, 100, 37, 29, hairs[(hair + 2) % 4]);
  ellipse(50, 72, 9, 13, skins[skin]);
  ellipse(50, 42, 28, index % 3 === 0 ? 35 : 29, hairs[hair]);
  ellipse(50, 46, 22, 28, skins[skin]);
  ellipse(28, 48, 4, 6, skins[skin]);
  ellipse(72, 48, 4, 6, skins[skin]);
  ellipse(50, 25, 23, 12, hairs[hair]);
  if (index % 3 === 1) {
    ellipse(28, 27, 11, 16, hairs[hair]);
    ellipse(68, 25, 13, 17, hairs[hair]);
  }
  if (index % 3 === 2) {
    for (let i = 0; i < 6; i++)
      ellipse(28 + i * 8, 21 + (i % 2) * 4, 8, 9, hairs[hair]);
  }
  ellipse(42, 46, 2, 2.7, "#29232c");
  ellipse(58, 46, 2, 2.7, "#29232c");
  ellipse(36, 54, 5, 2, "#ECA09A");
  ellipse(64, 54, 5, 2, "#ECA09A");
  c.strokeStyle = "#693D36";
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(50, 56, 6, 0, Math.PI);
  c.stroke();
  if (glasses) {
    c.strokeStyle = "#252335";
    c.lineWidth = 2;
    c.strokeRect(34, 40, 15, 11);
    c.strokeRect(51, 40, 15, 11);
    c.beginPath();
    c.moveTo(49, 44);
    c.lineTo(51, 44);
    c.stroke();
  }
  return canvas.toDataURL("image/png");
}
export function AvatarPicker({
  onChange,
}: {
  onChange: (value: string | undefined) => void;
}) {
  const [style, setStyle] = useState(0),
    [bg, setBg] = useState(0),
    [skin, setSkin] = useState(0),
    [hair, setHair] = useState(0),
    [glasses, setGlasses] = useState(false);
  const preview = draw(style, bg, skin, hair, glasses);
  return (
    <section className="space-y-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <h3 className="font-semibold">Avatares de Planly</h3>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => (
          <button
            type="button"
            key={i}
            aria-label={`Elegir avatar ${i + 1}`}
            onClick={() => {
              setStyle(i);
              setBg(i % 6);
              setSkin(i % 4);
              setHair((i + 1) % 4);
              setGlasses(i % 2 === 0);
              onChange(draw(i, i % 6, i % 4, (i + 1) % 4, i % 2 === 0));
            }}
          >
            <img
              className="w-full rounded-full"
              alt=""
              src={draw(i, i % 6, i % 4, (i + 1) % 4, i % 2 === 0)}
            />
          </button>
        ))}
      </div>
      <h4 className="text-sm font-semibold">Personalizar avatar</h4>
      <img
        src={preview}
        alt="Vista previa del avatar"
        className="size-24 rounded-full"
      />
      <div className="grid grid-cols-2 gap-2 text-sm">
        <label>
          Peinado
          <select
            className="block w-full rounded border p-1"
            value={style % 3}
            onChange={(e) => setStyle(+e.target.value)}
          >
            {[0, 1, 2].map((i) => (
              <option key={i} value={i}>
                Estilo {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          Fondo
          <select
            className="block w-full rounded border p-1"
            value={bg}
            onChange={(e) => setBg(+e.target.value)}
          >
            {backgrounds.map((_, i) => (
              <option key={i} value={i}>
                Color {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          Piel
          <select
            className="block w-full rounded border p-1"
            value={skin}
            onChange={(e) => setSkin(+e.target.value)}
          >
            {skins.map((_, i) => (
              <option key={i} value={i}>
                Tono {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          Pelo
          <select
            className="block w-full rounded border p-1"
            value={hair}
            onChange={(e) => setHair(+e.target.value)}
          >
            {hairs.map((_, i) => (
              <option key={i} value={i}>
                Color {i + 1}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={glasses}
            onChange={(e) => setGlasses(e.target.checked)}
          />{" "}
          Gafas
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-lg bg-violet-600 px-3 py-2 text-sm text-white"
          onClick={() => onChange(preview)}
        >
          Usar avatar
        </button>
        <button
          type="button"
          className="rounded-lg border px-3 py-2 text-sm"
          onClick={() => {
            setStyle(Math.floor(Math.random() * 3));
            setBg(Math.floor(Math.random() * 6));
            setSkin(Math.floor(Math.random() * 4));
            setHair(Math.floor(Math.random() * 4));
            setGlasses(Math.random() > 0.5);
          }}
        >
          Aleatorio
        </button>
        <button
          type="button"
          className="rounded-lg border px-3 py-2 text-sm"
          onClick={() => onChange(undefined)}
        >
          Usar iniciales
        </button>
      </div>
      <p className="text-xs text-slate-500">
        Pulsa Guardar perfil para conservar el avatar.
      </p>
    </section>
  );
}
