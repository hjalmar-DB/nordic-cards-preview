import Link from "next/link";
import { T } from "@/components/i18n";

export default function NotFound() {
  return (
    <div className="wrap page">
      <h1 className="text-5xl"><T k="notFoundTitle" /></h1>
      <p className="lede"><T k="notFoundBody" /></p>
      <Link className="btn btn-gold" href="/shop"><T k="browse" /></Link>
    </div>
  );
}
