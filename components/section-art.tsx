import { Orbit } from "./orbit";

export function SectionArt({ name }: { name: "projects" | "ventures" | "shop" | "hire" | "contact" }) {
  return (
    <div className="section-art" aria-hidden>
      <Orbit />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/studio/${name}.webp`} alt="" width={576} height={576} />
    </div>
  );
}
