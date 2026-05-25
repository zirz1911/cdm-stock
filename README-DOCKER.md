# คำแนะนำการ Deploy CDM Stock

## 1. รัน Docker Compose (ทดสอบในเครื่อง)
```bash
docker compose up --build -d
```

- Frontend + API: http://localhost:8080
- Database: localhost:5432

## 2. เปลี่ยน BASE_URL ตามสภาพแวดล้อม
แก้ไข `NEXT_PUBLIC_BASE_URL` ใน `docker-compose.yml`:

- Tailscale (private):
  `NEXT_PUBLIC_BASE_URL: http://100.x.x.x:8080`
- Cloudflare Tunnel (public):
  `NEXT_PUBLIC_BASE_URL: https://cdm-stock.example.com`

## 3. Cloudflare Tunnel
1. สร้าง Tunnel ที่ Cloudflare Zero Trust
2. คัดลอก Token
3. ใส่ใน `.env` หรือรันด้วย:
   `docker compose run -e TUNNEL_TOKEN=xxx cloudflared`

## 4. หมายเหตุ
- `NEXT_PUBLIC_BASE_URL` ถูก embed ตอน build ดังนั้นต้อง build ใหม่ทุกครั้งที่เปลี่ยน domain
- ถ้าต้องการให้ QR URL เปลี่ยนตาม runtime env โดยไม่ build ใหม่ ให้ใช้ API route สร้าง QR แทน
