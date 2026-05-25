# CDM Stock Inventory

ระบบจัดการสต็อกอุปกรณ์ CDM สำหรับติดตามอุปกรณ์คอมพิวเตอร์ สร้างฉลากบาร์โค้ด/QR Code และอัปเดตสถานะแบบ real-time ผ่าน QR Scan

## Features

- เพิ่มอุปกรณ์ใหม่พร้อมกำหนด Serial Number อัตโนมัติ (`CDM:YYYYMMNNN`)
- จัดการสเปกฮาร์ดแวร์ (CPU, RAM, Storage, GPU)
- สถานะอุปกรณ์: In Stock / Testing / Deployed / Sold / Inactive / Fixing
- สร้างฉลาก Serial พร้อม Barcode + QR Code (บันทึกเป็น PNG ได้)
- สแกน QR Code เพื่อดูรายละเอียดและอัปเดตสถานะ/สถานที่ทันที
- ส่งออกฉลากเป็น PDF แบบ A4
- รองรับ Dark Mode
- Responsive ใช้งานได้ทั้ง Desktop และ Mobile

## Tech Stack

- Next.js 16 + React + TypeScript
- Tailwind CSS
- Prisma + PostgreSQL
- Docker + Docker Compose
- html-to-image (บันทึกฉลากเป็น PNG)
- qrcode.react + react-barcode

---

## Installation

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) (Windows/Mac)
- หรือ Docker Engine + Docker Compose (Linux)

### Windows

```powershell
# 1. Clone repo
git clone https://github.com/zirz1911/cdm-stock.git
cd cdm-stock

# 2. Start containers
docker compose up -d

# 3. เปิด http://localhost:8080
```

### macOS

```bash
# 1. Clone repo
git clone https://github.com/zirz1911/cdm-stock.git
cd cdm-stock

# 2. Start containers
docker compose up -d

# 3. เปิด http://localhost:8080
```

### Linux

```bash
# 1. Clone repo
git clone https://github.com/zirz1911/cdm-stock.git
cd cdm-stock

# 2. Start containers
docker compose up -d

# 3. เปิด http://localhost:8080
```

---

## Development (without Docker)

ต้องการ [Node.js 20+](https://nodejs.org) และ PostgreSQL ที่รันอยู่

```bash
# 1. Install dependencies
npm install

# 2. Set DATABASE_URL (PostgreSQL)
# Windows (PowerShell)
$env:DATABASE_URL="postgresql://user:pass@localhost:5432/cdmstock?schema=public"
# macOS/Linux
export DATABASE_URL="postgresql://user:pass@localhost:5432/cdmstock?schema=public"

# 3. Run Prisma migrations
npx prisma migrate dev

# 4. Start dev server
npm run dev
# เปิด http://localhost:3000
```

---

## Usage

### 1. เพิ่มอุปกรณ์ใหม่

- ไปที่ **"เพิ่มอุปกรณ์ใหม่"**
- เลือกรุ่น (Arm compute Note 8 / S7 / Note 8 Rooted หรือระบุเอง)
- กรอกสเปก CPU, RAM, Storage, GPU
- เลือกสถานที่ (Office / Server room / Khon-kaen Data Center หรือระบุเอง)
- เลือกสถานะ → กด **บันทึก**
- ระบบสร้าง Serial Number อัตโนมัติ เช่น `CDM:202605001`

### 2. ดูรายการอุปกรณ์

- ไปที่ **"ดูรายการอุปกรณ์ทั้งหมด"**
- ค้นหาด้วย Serial, รุ่น, หรือสถานที่
- คลิก Serial เพื่อดูรายละเอียด
- กด **Edit** เพื่อแก้ไขสถานะ/สถานที่

### 3. พิมพ์ฉลาก

- ไปที่ **"พิมพ์ฉลาก / ส่งออก PDF"**
- เลือกรายการที่ต้องการ (checkbox)
- กด **พิมพ์** (เครื่องพิมพ์) หรือ **ส่งออก PDF**
- หรือที่หน้ารายละเอียดอุปกรณ์ กด **บันทึกเป็นรูปภาพ (PNG)**

### 4. สแกน QR Code

- ไปที่ **"สแกน QR Code / อัปเดตสถานะ"**
- อนุญาตใช้กล้อง → สแกนฉลาก QR
- ระบบแสดงรายละเอียด + แก้ไขสถานะ/สถานที่ได้ทันที
- กด **สแกนใหม่** เพื่อสแกนต่อ

---

## Docker Commands

```bash
# Start
docker compose up -d

# Rebuild after code changes
docker compose build --no-cache app
docker compose up -d --force-recreate app

# View logs
docker compose logs -f app

# Stop
docker compose down

# Reset database (ลบข้อมูลทั้งหมด)
docker compose down -v
```

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `postgresql://postgres:postgres@db:5432/cdmstock` | PostgreSQL connection |
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:8080` | URL สำหรับ QR Code |
| `TUNNEL_TOKEN` | (optional) | Cloudflare Tunnel token |

---

## License

MIT
