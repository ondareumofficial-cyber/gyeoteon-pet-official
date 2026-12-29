import Link from "next/link";
import { Footer } from "@/components/sections/Footer";
import { Container } from "@/components/ui/Container";
import { BRAND_KO } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 bg-white py-24">
        <Container>
          <p className="text-sm font-bold tracking-[0.16em] text-forest">404</p>
          <h1 className="mt-3 text-3xl font-bold text-ink">페이지를 찾을 수 없습니다</h1>
          <p className="mt-4 max-w-lg text-muted">
            주소가 바뀌었거나 없는 페이지입니다. {BRAND_KO} 첫 화면으로 돌아가 주세요.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-forest px-6 py-3 font-bold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            첫 화면으로
          </Link>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
