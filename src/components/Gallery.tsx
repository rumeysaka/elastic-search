import { MediaDoc } from "../types/es";
import MediaCard from "./MediaCard";

export default function Gallery({ items }: { items: MediaDoc[] }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
        gap: 12,
      }}
    >
      {items.map((it) => (
        <MediaCard key={it.id} item={it} />
      ))}
    </div>
  );
}
