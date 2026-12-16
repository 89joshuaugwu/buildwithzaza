export function SectionArt({ name }: { name: "projects" | "ventures" | "contact" | "hire" | "shop" }) {
  return (
    <div className={"section-art still-" + name} aria-hidden>
      {[0, 1, 2].map((i) => (
        <i key={i} />
      ))}
    </div>
  );
}
