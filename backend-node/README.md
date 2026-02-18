# Node API (Gateway)

## Endpoints
- `POST /api/detect` - upload video and run YOLOv5/OpenCV analyzer
- `GET /api/simulate` - return sample simulation feed
- `POST /api/report` - create authority review report and persist in Mongo + PostgreSQL

## Run
```bash
npm install
cp .env.example .env
npm run dev
```
