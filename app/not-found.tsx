import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <section className="not-found-page">
      <div className="not-found-orbit" />
      <div>
        <span className="not-found-code">404</span>
        <Compass size={42} />
        <h1>This path wandered off brief.</h1>
        <p>
          The page may have moved, or the link may need another look. The
          marketplace is still right where you left it.
        </p>
        <Link href="/" className="btn btn-primary">
          <ArrowLeft size={17} /> Back to home
        </Link>
      </div>
    </section>
  );
}
