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
    const {
      model_name,
      hardware_spec,
      status,
      location,
    } = body;

    const updateData: any = {};
    if (model_name !== undefined) updateData.model_name = model_name;
    if (hardware_spec !== undefined) updateData.hardware_spec = hardware_spec;
    if (status !== undefined) updateData.status = status;
    if (location !== undefined) updateData.location = location;

    const updated = await prisma.inventoryItem.update({
      where: { serial_number: serial },
      data: updateData,
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "ไม่สามารถอัปเดตข้อมูลได้" }, { status: 500 });
  }
}
