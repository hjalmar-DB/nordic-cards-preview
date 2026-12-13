import Image from "next/image";

export function PhotoMarquee({
  items,
}: {
  items: { src: string; alt: string }[];
}) {
  const loop = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {loop.map((item, index) => (
          <span key={`${item.src}-${index}`} className="marquee-item">
            <Image src={item.src} alt="" width={120} height={150} sizes="120px" />
          </span>
        ))}
      </div>
    </div>
  );
}
