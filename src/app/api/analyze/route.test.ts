import { afterEach, describe, expect, it } from "vitest";
import { POST } from "./route";

describe("POST /api/analyze validation & config errors", () => {
  const originalGeminiKey = process.env.GEMINI_API_KEY;
  const originalGoogleKey = process.env.GOOGLE_API_KEY;

  afterEach(() => {
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    if (originalGoogleKey === undefined) delete process.env.GOOGLE_API_KEY;
    else process.env.GOOGLE_API_KEY = originalGoogleKey;
  });

  function jsonReq(body: unknown) {
    return new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  it("returns 400 on invalid JSON body", async () => {
    const req = new Request("http://localhost:3000/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad json",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 on empty or very short input", async () => {
    const resEmpty = await POST(jsonReq({ text: "   " }));
    expect(resEmpty.status).toBe(400);

    const resShort = await POST(jsonReq({ text: "Need a site" }));
    expect(resShort.status).toBe(400);
    const body = (await resShort.json()) as { error: string };
    expect(body.error).toContain("at least 20 characters");
  });

  it("returns 400 on very long input exceeding 20,000 characters", async () => {
    const res = await POST(jsonReq({ text: "a".repeat(20001) }));
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: string };
    expect(body.error).toContain("too long");
  });

  it("returns 503 with a clear configuration error when GEMINI_API_KEY is missing", async () => {
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;

    const res = await POST(
      jsonReq({
        text: "We need a website redesign with Home, About, and Contact pages.",
      })
    );
    expect(res.status).toBe(503);
    const body = (await res.json()) as { error: string; code: string };
    expect(body.code).toBe("MISSING_API_KEY");
    expect(body.error).toContain("GEMINI_API_KEY");
  });
});
