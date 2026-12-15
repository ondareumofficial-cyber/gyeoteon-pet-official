export const BRAND_KO = "곁에온 시니어펫";
export const BRAND_EN = "GYEOTEON SENIOR PET";
export const GROUP_EN = "ONGYEOT GROUP";
export const GROUP_KO = "온곁그룹";

export const SLOGAN =
  "퇴원 후 집으로 돌아온 노령 반려동물의 가장 안전한 회복 시간, 곁에온 시니어펫이 함께합니다.";

export const SITE_TITLE = BRAND_KO;

export const SITE_DESCRIPTION = SLOGAN;

export const OFFICIAL_EMAIL = "ongyeot.official@gmail.com";

export const PARTNER_AI_NAME = "온다름 AI 실장";
export const PARTNER_AI_URL = "https://ondareum.kr";

export const MAX_FIELD_LENGTH = 300;
export const MAX_AGE_LENGTH = 40;

export const SUCCESS_MESSAGE =
  "신청이 접수되었습니다. 확인 후 연락드리겠습니다.";

export const FAILURE_MESSAGE =
  "신청을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.";

export const DUPLICATE_MESSAGE =
  "10초 이내 중복 제출은 제한됩니다. 잠시 후 다시 시도해 주세요.";

export const THROTTLE_MS = 10_000;

export const CARE_TYPES = [
  "퇴원 직후 집중 회복 케어",
  "시니어 데일리 안심 돌봄",
  "제휴 동물병원 원장님 연계 시스템",
] as const;

export type CareType = (typeof CARE_TYPES)[number];

export const INQUIRY_KINDS = ["guardian", "clinic"] as const;

export type InquiryKind = (typeof INQUIRY_KINDS)[number];

export const INQUIRY_KIND_LABEL: Record<InquiryKind, string> = {
  guardian: "보호자 돌봄 신청",
  clinic: "동물병원 제휴 문의",
};

export const SECTION_IDS = {
  intro: "소개",
  programs: "돌봄-프로그램",
  log: "돌봄-일지",
  inquiry: "신청",
} as const;

export const NAV_ITEMS = [
  { href: `#${SECTION_IDS.intro}`, label: "소개" },
  { href: `#${SECTION_IDS.programs}`, label: "돌봄 프로그램" },
  { href: `#${SECTION_IDS.log}`, label: "돌봄 일지" },
  { href: `#${SECTION_IDS.inquiry}`, label: "신청" },
] as const;

export const PROGRAMS = [
  {
    mark: "①",
    title: "퇴원 직후 집중 회복 케어",
    lead: "투약 시간 준수, 처방식 급여, 환부·활력 체크",
    body: "수술이나 처치 직후, 집에서 흐트러지기 쉬운 시간을 방문으로 지킵니다. 처방된 약의 시간을 맞추고, 처방식을 급여하며, 환부와 기력을 살펴 기록합니다.",
  },
  {
    mark: "②",
    title: "시니어 데일리 안심 돌봄",
    lead: "노령견 산책·관절 케어, 분리불안 안정, 실시간 사진·상태 리포트",
    body: "매일의 기력이 고른지 살핍니다. 관절에 무리가 가지 않는 범위에서 노령견의 산책을 돕고, 혼자 있는 시간의 불안이 커지면 안정에 집중합니다. 노령묘는 산책 대신 실내 활동과 배변·식이 리듬을 살피며, 사진과 상태 리포트를 보호자에게 전합니다.",
  },
  {
    mark: "③",
    title: "제휴 동물병원 원장님 연계 시스템",
    lead: "이상 징후 발견 시 기존 주치의 병원과 즉시 연결",
    body: "방문 중 평소와 다른 식욕, 구토, 호흡, 환부 변화가 보이면 보호자와 함께 기존 주치의 병원으로 바로 연결합니다. 곁에온은 진료를 대신하지 않고, 병원의 퇴원 계획을 집에서 잇습니다.",
  },
] as const;

export const FLOW_STEPS = [
  {
    step: "01",
    title: "제휴 동물병원",
    body: "온다름 AI 실장과 연결된 병원에서 진료와 수술, 퇴원 안내를 마칩니다.",
  },
  {
    step: "02",
    title: "퇴원",
    body: "집에서의 회복이 필요한 노령견과 노령묘가 보호자와 함께 집으로 돌아옵니다.",
  },
  {
    step: "03",
    title: "곁에온 홈케어",
    body: "방문 인력이 투약 보조, 식이와 음수 확인, 배변과 컨디션 기록을 보호자를 대신해 진행합니다.",
  },
  {
    step: "04",
    title: "보호자와 주치의에게 보고",
    body: "방문 결과를 보호자와 담당 수의사에게 전달합니다. 이상 징후는 기존 병원으로 바로 연결합니다.",
  },
] as const;

export const SAMPLE_LOG = {
  visitedAt: "2026년 4월 3일 오후 3시",
  pet: "콩이",
  species: "말티즈",
  age: "14세",
  program: "퇴원 직후 집중 회복 케어",
  dayLabel: "퇴원 3일째",
  rows: [
    ["투약", "오후 2시 처방약 보조를 마쳤습니다. 보호자 확인 후 급여했습니다."],
    ["식이", "처방식 40g을 급여했고, 남김 없이 섭취했습니다."],
    ["음수", "물그릇을 새로 갈고 음수를 확인했습니다."],
    ["배변", "정상 변 1회. 혈변이나 설사는 없었습니다."],
    ["환부", "봉합 부위 발적과 삼출은 없었습니다. 핥기 방지 칼라를 유지했습니다."],
    ["활력", "이름을 부르면 반응하고, 짧은 실내 보행이 가능했습니다."],
  ],
} as const;
