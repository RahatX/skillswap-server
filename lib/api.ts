import { MongoServerError } from "mongodb";
import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { HttpError } from "@/lib/auth-server";
import type { ApiResponse } from "@/lib/types";

export function ok<T>(
  data: T,
  options?: { message?: string; status?: number },
) {
  return NextResponse.json<ApiResponse<T>>(
    {
      success: true,
      data,
      ...(options?.message ? { message: options.message } : {}),
    },
    { status: options?.status ?? 200 },
  );
}

export function fail(
  error: string,
  status = 400,
  fieldErrors?: Record<string, string[]>,
) {
  return NextResponse.json<ApiResponse<never>>(
    { success: false, error, ...(fieldErrors ? { fieldErrors } : {}) },
    { status },
  );
}

export async function parseBody<T>(request: Request, schema: ZodType<T>) {
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    throw new HttpError(400, "The request body must contain valid JSON.");
  }
  return schema.parse(input);
}

export function handleRouteError(error: unknown) {
  if (error instanceof ZodError) {
    const fieldErrors = error.flatten().fieldErrors as Record<string, string[]>;
    return fail(
      error.issues[0]?.message ?? "Please correct the highlighted fields.",
      422,
      fieldErrors,
    );
  }
  if (error instanceof HttpError) {
    return fail(error.message, error.status);
  }
  if (error instanceof MongoServerError && error.code === 11000) {
    return fail("That record already exists.", 409);
  }

  console.error("[SkillSwap route error]", error);
  return fail(
    process.env.NODE_ENV === "development" && error instanceof Error
      ? error.message
      : "An unexpected server error occurred.",
    500,
  );
}
