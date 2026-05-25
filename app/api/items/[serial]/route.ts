import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request, { params }: { params: Promise<{ serial: string }> }) {
  try {
    const { serial } = await params;
    const item = await prisma.inventoryItem.findUnique({
      where: { serial_number: serial },
    });
    if (!item) {
      return NextResponse.json({ error: "ไม่พบรายการ" }, { status: 404 });
    }
    return NextResponse.json(item);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "ไม่สามารถดึงข้อมูลได้" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ serial: string }> }) {
  try {
    const { serial } = await params;
    const body = await request.json();
    const { status, location } = body;

    const updated = await prisma.inventoryItem.update({
      where: { serial_number: serial },
      data: {
        ...(status ? { status } : {}),
        ...(location !== undefined ? { location } : {}),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตข้อมูลได้" }, { status: 500 });
  }
}
