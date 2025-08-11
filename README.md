
# Crypto Win – Backend Starter (Node/Express + Postgres)

**Qué trae**
- API Express con rutas: `/auth`, `/referrals`, `/boards`, `/payments`, `/admin`
- Esquema Postgres para usuarios, referidos (árbol), progresos de 12 mesas, transacciones, payouts 25% y mensajes admin
- Script de migraciones

**Requisitos**
- Node 18+
- Postgres 14+

**Setup**
```bash
cd backend
cp .env.example .env
# Ajusta DATABASE_URL y JWT_SECRET

npm install
node src/migrate.js     # crea tablas
npm run dev             # inicia API en :$PORT (por defecto 4000)
```

**Notas**
- El cálculo de profundidad usa CTE recursivo (hasta 12 niveles).
- Implementa los webhooks TRON en `/payments/tron/webhook`.
- Añade un worker para procesar comisiones 25% y avances definitivos en producción.
