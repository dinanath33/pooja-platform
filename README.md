# PoojaConnect: Hyderabad Multi-Pandit Booking MVP

A runnable starter application with **Customer, Pandit, and Django Admin** interfaces. Backend: Django REST Framework; database: PostgreSQL; frontend: React + Vite. Language switcher: Telugu, Hindi, English (main interface text; some operational labels remain English).

## Quick start (Windows PowerShell + Docker Desktop)

1. Extract ZIP and open its folder in VS Code.
2. In PowerShell, run `Copy-Item backend/.env.example backend/.env`.
3. Change `SECRET_KEY` and `POSTGRES_PASSWORD` before deploying publicly. For local Docker, the provided example database password matches compose settings.
4. Run `docker compose up --build` from the project root.
5. In a second terminal run `docker compose exec backend python manage.py createsuperuser` and follow the prompts.
6. Visit http://localhost:5173 (React), http://localhost:8000/admin/ (Admin), and http://localhost:8000/api/poojas/ (API).

## First-use demo workflow

1. Register an account on the React site and log in.
2. Open **Pandit dashboard**; add profile details such as service areas, tradition, training, service modes, and availability, then add a pooja service with a price.
3. Log in to Django Admin with the superuser. Under Pandit profiles, select the Pandit and check **Verified**; save.
4. Log in as a different customer account; search and request a booking for a future time.
5. Log in as the Pandit; open My bookings and accept or reject the request. Only the assigned Pandit can accept, reject or complete. Only the customer can cancel.

## APIs

- `POST /api/register/` creates a user account
- `GET /api/poojas/` catalog
- `GET /api/pandits/?city=Hyderabad&area=Malkajgiri&language=te&pooja=1` filtered verified Pandits
- `GET /api/pandits/{id}/` profile
- `GET/POST /api/pandit/me/` Pandit self-profile
- `POST /api/pandit/services/` upsert a service and price
- `GET/POST /api/bookings/` own bookings / create booking
- `POST /api/bookings/{id}/status/` allowed booking status changes

API authentication uses HTTP Basic Auth for this **local development MVP only**. Do not expose over plain HTTP publicly. Use HTTPS, secure cookie/session or token authentication, rate limiting, OTP verification, and robust permissions before production.

## Project layout

- `backend/core/`: Django configuration
- `backend/marketplace/models.py`: Poojas, Pandit profiles, offerings, bookings
- `backend/marketplace/views.py`: API endpoints and authorization
- `backend/marketplace/admin.py`: admin panel
- `frontend/src/main.jsx`: React customer, Pandit, booking screens
- `frontend/src/style.css`: responsive styling
- `frontend/public/poojaconnect-user-guide.pdf`: downloadable customer and Pandit user manual
- `docker-compose.yml`: PostgreSQL + Django + React

## Current scope and limitations

**Included:** Hyderabad-only search default; 3 interface roles; 3-language homepage/navigation; catalog seed data; account registration/login; Pandit profiles with service areas, tradition, training, languages, service modes, availability notes and prices; manual verification; booking requests and status changes; admin CRUD.

**Not included yet:** payment gateway, WhatsApp/SMS/OTP, availability calendar, travel charges, ratings, cancellations/refunds policy automation, notifications, invoices, Android/iOS apps, automated tests, complete translations, deployment configuration. Bookings are requests, not paid reservations. Identical exact timestamps are blocked in application logic but a robust production system needs transactional slot locking and duration-based overlap rules.

**Security:** The project is a development starter, not production ready. Change secrets, enforce HTTPS, add proper authentication and abuse prevention, implement stricter booking/admin workflows, and conduct a security review before public launch.

**Database schema:** Marketplace tables are managed by committed Django migrations. The backend applies them with `python manage.py migrate` on startup.
