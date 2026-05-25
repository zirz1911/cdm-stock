import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const items = await prisma.inventoryItem.findMany({
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "ไม่สามารถดึงข้อมูลได้" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { model_name, hardware_spec, status, location, mac_address } = body;

    if (!model_name) {
      return NextResponse.json({ error: "model_name จำเป็นต้องระบุ" }, { status: 400 });
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const prefix = `CDM:${year}${month}`;

    const latest = await prisma.inventoryItem.findFirst({
      where: { serial_number: { startsWith: prefix } },
      orderBy: { serial_number: "desc" },
    });

    let nextNum = 1;
    if (latest) {
      const lastNum = parseInt(latest.serial_number.slice(-3), 10);
      nextNum = lastNum + 1;
    }

    const serial_number = `${prefix}${String(nextNum).padStart(3, "0")}`;

    const item = await prisma.inventoryItem.create({
      data: {
        serial_number,
        model_name,
        hardware_spec: hardware_spec ?? {},
        status: status || "IN_STOCK",
        location: location || "Unknown",
        mac_address: mac_address || null,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "ไม่สามารถสร้างรายการได้" }, { status: 500 });
  }
}
