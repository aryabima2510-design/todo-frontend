import { NextRequest, NextResponse } from "next/server";
import { getTasks } from "@/lib/tasks";
import { todoService } from "@/services/todoService";
import { ApiResponse } from "@/types/api-todo";

export async function GET(request: NextRequest) {
  const startTime = Date.now();

  try {
    const searchParams = request.nextUrl.searchParams;

    const limitParam = searchParams.get("limit");
    const skipParam = searchParams.get("skip");

    const limit = limitParam ? Number(limitParam) : 10;
    const skip = skipParam ? Number(skipParam) : 0;

    // Validasi parameter
    if (
      !Number.isInteger(limit) ||
      !Number.isInteger(skip) ||
      limit < 1 ||
      skip < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message: 'Parameter "limit" atau "skip" tidak valid.',
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    const result = await getTasks({
      limit,
      skip,
    });

    const latencyMs = Date.now() - startTime;

    const responsePayload: ApiResponse = {
      success: true,
      message: "Koneksi ke DummyJSON API berhasil! Data berhasil diambil.",
      count: result.tasks.length,
      total: result.total,
      data: {
        ...result,
        latency: `${latencyMs}ms`,
        sourceEndpoint: "https://dummyjson.com/todos",
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(responsePayload, {
      status: 200,
    });
  } catch (error) {
    const latencyMs = Date.now() - startTime;

    console.error("[API Route /api/todos] Error:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Internal Server Error";

    const errorPayload: ApiResponse = {
      success: false,
      message: "Gagal terhubung ke DummyJSON API.",
      error: errorMessage,
      timestamp: new Date().toISOString(),
      data: {
        latency: `${latencyMs}ms`,
      },
    };

    return NextResponse.json(errorPayload, {
      status: 500,
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validasi body
    if (!body || typeof body.todo !== "string" || !body.todo.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: 'Field "todo" wajib diisi dengan string.',
          timestamp: new Date().toISOString(),
        },
        { status: 400 }
      );
    }

    const newTodo = await todoService.createTodo({
      todo: body.todo.trim(),
      completed: Boolean(body.completed),
      userId: Number(body.userId) || 1,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Berhasil membuat todo baru melalui DummyJSON API (Simulasi)!",
        data: newTodo,
        timestamp: new Date().toISOString(),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[API Route /api/todos POST] Error:", error);

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Internal Server Error";

    return NextResponse.json(
      {
        success: false,
        message: "Gagal membuat todo di DummyJSON API.",
        error: errorMessage,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}