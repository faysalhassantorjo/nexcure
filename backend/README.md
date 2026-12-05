# NexCure Research Lab — Django REST Framework Backend

This folder contains the Django REST Framework (DRF) backend powered by Django's default `Group` and `Permission` system (`Admin`, `Researchers`, `Members`).

## Structure

- `config/` — Django project settings, JWT + session authentication, CORS, and API routing
- `research/` — Models (`ResearchDomain`, `Project`, `ResearcherProfile`, `ProjectMembership`, `ProjectJoinRequest`, `Publication`), DRF permissions, serializers, and viewsets
- `research/management/commands/seed_groups.py` — Seeds default Django Groups (`Admin`, `Researchers`, `Members`) and their permissions

## Quick Start

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

python manage.py makemigrations
python manage.py migrate
python manage.py seed_groups
python manage.py createsuperuser
python manage.py runserver 8000
```

## API Endpoints

- `POST /api/auth/token/` — Obtain JWT access/refresh pair
- `GET /api/auth/me/` — Current user profile, Django Group, and effective permissions
- `GET/POST/PATCH/DELETE /api/domains/` — Research Domains (`Admin` & `Researchers` can create; `Admin` only can delete)
- `GET/POST/PATCH/DELETE /api/projects/` — Research Projects (`Admin` & `Researchers` can create; `Admin` or project PI/Lead can update; `Admin` only can delete)
- `GET/POST /api/join-requests/` & `POST /api/join-requests/{id}/approve|decline/` — Project Join Requests (`Members` can submit requests; `Admin` or project PI/Lead can approve/decline)
- `PATCH /api/researchers/{id}/system-group/` — Assign user Django Group (`Admin` only)
- `GET/POST/PATCH/DELETE /api/publications/` — Publications
