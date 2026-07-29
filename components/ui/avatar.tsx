import { initials } from "@/lib/format";

export function Avatar({
  name,
  image,
  size = "default",
}: {
  name: string;
  image?: string | null;
  size?: "default" | "lg" | "xl";
}) {
  return (
    <span
      className={`avatar ${size === "lg" ? "avatar-lg" : size === "xl" ? "avatar-xl" : ""}`}
      aria-label={`${name} profile picture`}
    >
      {image ? (
        // User profile images can come from arbitrary OAuth providers or URLs.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" />
      ) : (
        initials(name)
      )}
    </span>
  );
}
