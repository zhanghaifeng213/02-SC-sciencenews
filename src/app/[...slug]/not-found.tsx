import Link from "next/link";
import { Header } from "@/components/sites/sciencenews/Header";
import { Footer } from "@/components/sites/sciencenews/ScienceNewsHome";

export default function NotFound() {
  return <><Header /><main id="content" style={{ minHeight: "55vh", maxWidth: 900, margin: "0 auto", padding: "70px 24px", textAlign: "center" }}>
    <h1 style={{ font: '500 46px/52px "Wulkan Text", Georgia, serif' }}>Page not found</h1>
    <p style={{ margin: "16px 0 28px" }}>This URL is not available in the public Science News content index.</p>
    <Link href="/" style={{ color: "#00529c", textDecoration: "underline" }}>Return to the Science News home page</Link>
  </main><Footer /></>;
}
