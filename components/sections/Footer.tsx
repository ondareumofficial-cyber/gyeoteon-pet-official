import { PhoneInquiryButton } from "@/components/sections/PhoneInquiryButton";
import { Container } from "@/components/ui/Container";
import { BRAND_EN, BRAND_KO, GROUP_EN, GROUP_KO, OFFICIAL_EMAIL } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-forest text-white">
      <Container className="flex flex-col gap-8 py-14 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-bold tracking-[0.16em]">{GROUP_EN}</p>
          <p className="mt-1 text-2xl font-bold">{GROUP_KO}</p>
          <p className="mt-4 text-lg font-bold">
            {BRAND_KO}
            <span className="ml-2 text-sm font-normal tracking-[0.08em] text-white/80">{BRAND_EN}</span>
          </p>
          <p className="mt-3 max-w-md leading-relaxed text-white/85">
            {BRAND_KO}은 {GROUP_EN} ({GROUP_KO}) 소속 방문 돌봄 브랜드입니다.
          </p>
        </div>
        <div className="text-sm leading-relaxed">
          <p className="font-bold text-white">대표 강에버</p>
          <p className="mt-4 font-bold text-white/80">공식 메일</p>
          <a
            href={`mailto:${OFFICIAL_EMAIL}`}
            className="mt-1 inline-flex min-h-11 items-center font-bold underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {OFFICIAL_EMAIL}
          </a>
          <div className="mt-4">
            <PhoneInquiryButton />
          </div>
          <p className="mt-4 text-white/75">© 2026 {GROUP_EN}</p>
        </div>
      </Container>
    </footer>
  );
}
