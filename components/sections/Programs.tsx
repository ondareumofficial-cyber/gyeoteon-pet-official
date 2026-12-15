import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PROGRAMS } from "@/lib/constants";

export function Programs() {
  return (
    <section id="돌봄-프로그램" className="bg-white py-20 sm:py-28" aria-labelledby="programs-title">
      <Container>
        <SectionHeading
          id="programs-title"
          eyebrow="돌봄 프로그램"
          title="회복의 밀도와 하루의 안심, 그리고 병원과의 연결"
          description="노령견과 노령묘의 상태에 맞춰 세 가지로 나뉩니다. 곁에온은 동물병원을 대신해 진료하지 않습니다. 집에서 이어지는 돌봄과 기록, 이상이 보일 때의 연결을 맡습니다."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PROGRAMS.map((program) => (
            <article key={program.title} className="flex flex-col rounded-3xl border border-line bg-slate p-7">
              <h3 className="text-2xl font-bold leading-snug text-ink">
                <span className="mr-1 text-forest">{program.mark}</span>
                {program.title}
              </h3>
              <p className="mt-4 font-bold leading-relaxed text-forest">{program.lead}</p>
              <p className="mt-4 leading-relaxed text-muted">{program.body}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
