import { FAILURE_MESSAGE } from "@/lib/constants";
import { getSharedDedupStore, handlePetInquiry } from "@/lib/inquiry-handler";
import { postSheetInquiry } from "@/lib/sheet";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, message: FAILURE_MESSAGE }, { status: 400 });
  }

  const result = await handlePetInquiry({
    body: raw,
    now: Date.now(),
    dedup: getSharedDedupStore(),
    post: postSheetInquiry,
  });

  return Response.json(result.body, { status: result.status });
}
