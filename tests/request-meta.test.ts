import { describe, expect, it } from "vitest";
import { isSameOriginRequest } from "@/server/request-meta";

function request(headers: Record<string, string>, url = "https://quotes.ctrlagency.dev/api/q/token/pay"): Request {
  return new Request(url, { method: "POST", headers });
}

describe("isSameOriginRequest", () => {
  it("accetta una richiesta senza Origin e una con lo stesso host", () => {
    expect(isSameOriginRequest(request({ host: "quotes.ctrlagency.dev" }))).toBe(true);
    expect(isSameOriginRequest(request({ host: "quotes.ctrlagency.dev", origin: "https://quotes.ctrlagency.dev" }))).toBe(true);
  });

  it("rifiuta un Origin estraneo o malformato", () => {
    expect(isSameOriginRequest(request({ host: "quotes.ctrlagency.dev", origin: "https://evil.example" }))).toBe(false);
    expect(isSameOriginRequest(request({ host: "quotes.ctrlagency.dev", origin: "not-a-url" }))).toBe(false);
  });
});
