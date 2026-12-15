import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FLOW_STEPS, PARTNER_AI_NAME, PARTNER_AI_URL } from "@/lib/constants";

export function Partnership() {
  return (
    <section className="bg-slate py-20 sm:py-28" aria-labelledby="partnership-title">
      <Container>
        <SectionHeading
          id="partnership-title"
          eyebrow="제휴 구조"
          title="병원에서 퇴원한 뒤, 집에서의 회복을 잇습니다"
          description="진료와 퇴원 안내는 제휴 동물병원과 온다름 AI 실장이 맡고, 집으로 돌아온 뒤의 시간은 곁에온 시니어펫이 맡습니다. 기록은 보호자와 담당 수의사에게 다시 전달됩니다."
        />
        <p className="mt-6 max-w-2xl text-muted">
          제휴 병원의 응대와 예약 안내는{" "}
          <a
            href={PARTNER_AI_URL}
            className="font-bold text-forest underline decoration-forest/30 underline-offset-4 hover:decoration-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {PARTNER_AI_NAME}
          </a>
          이 함께합니다. 곁에온은 그 퇴원 환자를 집에서 돌보는 방문 케어입니다.
        </p>
        <ol className="mt-12 grid gap-5 lg:grid-cols-4">
          {FLOW_STEPS.map((step) => (
            <li key={step.step}>
              <article className="flex h-full flex-col rounded-3xl border border-line bg-white p-6">
                <p className="text-sm font-bold tracking-[0.16em] text-forest">{step.step}</p>
                <h3 className="mt-3 text-xl font-bold text-ink">{step.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{step.body}</p>
              </article>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
