import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import {
  BRAND_EN,
  BRAND_KO,
  GROUP_EN,
  GROUP_KO,
  PARTNER_AI_NAME,
  SAMPLE_LOG,
  SECTION_IDS,
  SLOGAN,
} from "@/lib/constants";

const FLOW_PREVIEW = ["제휴 병원", "퇴원", "곁에온 홈케어", "보고"] as const;

export function Hero() {
  return (
    <section id={SECTION_IDS.intro} className="bg-white py-16 sm:py-24" aria-labelledby="hero-title">
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16">
          <div>
            <p className="text-sm font-bold tracking-[0.14em] text-forest">
              {GROUP_EN} {GROUP_KO}
            </p>
            <p className="mt-4 text-sm font-bold text-ink">
              {BRAND_KO}
              <span className="ml-2 font-normal text-muted">{BRAND_EN}</span>
            </p>
            <h1
              id="hero-title"
              className="mt-4 text-[1.7rem] font-bold leading-[1.45] text-ink sm:text-4xl sm:leading-[1.4] lg:text-[2.45rem]"
            >
              {SLOGAN}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {BRAND_KO}은 {GROUP_KO}의 방문 돌봄입니다. {PARTNER_AI_NAME}과 제휴한 동물병원에서
              퇴원한 노령견과 노령묘에게 전문 인력이 집으로 찾아가, 투약 보조와 식이·음수 확인,
              배변·컨디션 기록을 보호자를 대신해 꼼꼼히 진행합니다.
            </p>
            <ol className="mt-8 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
              {FLOW_PREVIEW.map((label, index) => (
                <li key={label} className="flex items-center gap-2">
                  <span className="inline-flex min-h-10 items-center rounded-full border border-forest/15 bg-slate px-3 text-sm font-bold text-forest">
                    <span className="mr-2 text-ink/50">{index + 1}</span>
                    {label}
                  </span>
                  {index < FLOW_PREVIEW.length - 1 ? (
                    <span className="hidden text-forest/50 sm:inline" aria-hidden="true">
                      /
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#보호자">보호자 돌봄 신청</ButtonLink>
              <ButtonLink href="#제휴" variant="secondary">
                병원 제휴 문의
              </ButtonLink>
            </div>
          </div>
          <VisitPreview />
        </div>
      </Container>
    </section>
  );
}

function VisitPreview() {
  return (
    <aside className="rounded-[2rem] border border-forest/10 bg-slate p-4 sm:p-6" aria-label="방문 기록 예시">
      <div className="rounded-[1.5rem] border border-line bg-white p-6 shadow-[0_24px_50px_-36px_rgba(20,83,45,0.55)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-forest">방문 기록</p>
            <p className="mt-2 text-2xl font-bold text-ink">
              {SAMPLE_LOG.pet}
              <span className="ml-2 text-base font-normal text-muted">
                {SAMPLE_LOG.species} · {SAMPLE_LOG.age}
              </span>
            </p>
          </div>
          <p className="rounded-full bg-forest px-3 py-1 text-sm font-bold text-white">예시</p>
        </div>
        <p className="mt-4 text-sm text-muted">
          {SAMPLE_LOG.program} · {SAMPLE_LOG.dayLabel}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-3">
          {SAMPLE_LOG.rows.slice(0, 4).map(([label, detail]) => (
            <div key={label} className="rounded-2xl bg-slate px-4 py-3">
              <dt className="text-sm font-bold text-forest">{label}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-ink">{detail}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 text-sm leading-relaxed text-muted">
          실제 환자가 아닌 안내 화면입니다. 방문이 끝나면 보호자와 담당 수의사에게 같은 형식으로 전달합니다.
        </p>
      </div>
    </aside>
  );
}
