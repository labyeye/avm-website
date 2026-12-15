# Environment Variables

Template file: [`.env.example`](../.env.example) at project root.

## Backend — `backend/.env`
Loaded by `backend/config/db.php` (tiny built-in parser, no Composer needed).

| Variable | Example | Description |
|---|---|---|
| `DB_HOST` | `127.0.0.1` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_NAME` | `avm_website` | Database name (created by `schema.sql`) |
| `DB_USER` | `root` | MySQL user |
| `DB_PASS` | `secret` | MySQL password (may be empty locally) |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed origin for the React app. Must be exact (credentials are enabled, so `*` is invalid) |
| `SESSION_NAME` | `AVMSESSID` | PHP session cookie name |

If `backend/.env` is absent, the defaults above are used.

## Frontend — `frontend/.env`
| Variable | Example | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8000` | Origin serving `/backend/api/...`. Used by `axiosInstance.js` |

## Online registration (Razorpay + WhatsApp) — optional, in `backend/.env` on the server
```
RAZORPAY_KEY_ID=rzp_live_xxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx
RAZORPAY_WEBHOOK_SECRET=xxxxxxxx        # same secret you set on the Razorpay webhook
WHATSAPP_TOKEN=EAAG...                  # WhatsApp Business Cloud API (Meta) permanent token
WHATSAPP_PHONE_ID=1234567890            # the sender's phone number ID
WHATSAPP_TEMPLATE=registration_ack      # approved template; body variables: {{1}} student, {{2}} reg no., {{3}} acknowledgement link
APP_URL=https://avm.pixelatenest.com    # used to build the acknowledgement link
```
Razorpay webhook: URL `https://<site>/backend/api/public/razorpay_webhook.php`, event `payment.captured`.
The registration fee is set in Admin → Admission → Online Registration → Fee & Session (0 = no payment step).
Never put these secrets in the admin settings or the frontend: site settings are public.
