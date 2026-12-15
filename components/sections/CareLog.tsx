import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SAMPLE_LOG, SECTION_IDS } from "@/lib/constants";

export function CareLog() {
  return (
    <section id={SECTION_IDS.log} className="bg-slate py-20 sm:py-28" aria-labelledby="log-title">
      <Container>
        <SectionHeading
          id="log-title"
          eyebrow="돌봄 일지 예시"
          title="방문이 끝나면 이렇게 남깁니다"
          description="아래 내용은 실제 진료·돌봄 기록이 아닙니다. 보호자와 담당 수의사에게 전달되는 일지의 형식을 보여 주기 위한 예시입니다."
        />
        <figure className="mt-12 overflow-hidden rounded-[2rem] border border-line bg-white">
          <figcaption className="flex flex-col gap-3 border-b border-line bg-white px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-sm font-bold text-forest">돌봄 일지 예시</p>
              <p className="mt-1 text-sm text-muted">실제 환자가 아닌 샘플 기록입니다.</p>
            </div>
            <p className="w-fit rounded-full bg-forest px-3 py-1 text-sm font-bold text-white">예시</p>
          </figcaption>
          <div className="px-6 py-6 sm:px-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-2xl font-bold text-ink">
                  {SAMPLE_LOG.pet}
                  <span className="ml-2 text-base font-normal text-muted">
                    {SAMPLE_LOG.species}, {SAMPLE_LOG.age}
                  </span>
                </p>
                <p className="mt-1 text-muted">
                  {SAMPLE_LOG.program} · {SAMPLE_LOG.dayLabel}
                </p>
              </div>
              <p className="text-sm font-bold text-ink">{SAMPLE_LOG.visitedAt}</p>
            </div>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {SAMPLE_LOG.rows.map(([label, detail]) => (
                <div key={label} className="grid gap-1 py-4 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-6">
                  <dt className="font-bold text-forest">{label}</dt>
                  <dd className="text-ink">{detail}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              전달 예시: 사진과 이 기록을 보호자와 담당 수의사에게 함께 보냅니다. 이상 징후가 있으면 기존 주치의 병원으로 즉시 연결합니다.
            </p>
          </div>
        </figure>
      </Container>
    </section>
  );
}
