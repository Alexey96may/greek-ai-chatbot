import OpenAI from "openai";

export function getErrorStatus(err: unknown): number | undefined {
    if (err instanceof OpenAI.APIError) {
        return err.status;
    }

    if (typeof err === "object" && err !== null && "status" in err) {
        const status = (err as { status?: unknown }).status;
        return typeof status === "number" ? status : undefined;
    }

    return undefined;
}

export function getErrorMessage(err: unknown): string {
    if (err instanceof Error) return err.message;
    return String(err);
}
