import { describe, it, expect } from "vitest";
import OpenAI from "openai";
import { getErrorStatus, getErrorMessage } from "./errors";

describe("getErrorStatus", () => {
    it("returns status for OpenAI.APIError", () => {
        const headers = new Headers({ "x-request-id": "req_1" });
        const apiError = new OpenAI.APIError(
            429,
            { message: "Rate limit exceeded" },
            "Rate limit exceeded",
            headers,
        );

        expect(getErrorStatus(apiError)).toBe(429);
    });

    it("returns numeric status from plain objects", () => {
        expect(getErrorStatus({ status: 503 })).toBe(503);
    });

    it("returns undefined when status is missing or non-numeric", () => {
        expect(getErrorStatus({ status: "429" })).toBeUndefined();
        expect(getErrorStatus({ status: null })).toBeUndefined();
        expect(getErrorStatus({})).toBeUndefined();
    });

    it("returns undefined for primitives, null, and Error instances without status", () => {
        expect(getErrorStatus(null)).toBeUndefined();
        expect(getErrorStatus(undefined)).toBeUndefined();
        expect(getErrorStatus("boom")).toBeUndefined();
        expect(getErrorStatus(404)).toBeUndefined();
        expect(getErrorStatus(new Error("fail"))).toBeUndefined();
    });
});

describe("getErrorMessage", () => {
    it("returns message for Error instances", () => {
        expect(getErrorMessage(new Error("network down"))).toBe("network down");
    });

    it("converts non-Error values to string", () => {
        expect(getErrorMessage("raw string")).toBe("raw string");
        expect(getErrorMessage(500)).toBe("500");
        expect(getErrorMessage(null)).toBe("null");
        expect(getErrorMessage(undefined)).toBe("undefined");
    });
});
