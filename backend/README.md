# NexCure Research Lab — Django REST Framework Backend

This folder contains the Django REST Framework (DRF) backend powered by Django's default `Group` and `Permission` system (`Admin`, `Researchers`, `Members`).

## Structure

- `config/` — Django project settings, JWT + session authentication, CORS, and API routing
- `research/` — Models (`ResearchDomain`, `Project`, `ResearcherProfile`, `OrganizationalRole`, `RoleAssignment`, `ProjectMembership`, `ProjectJoinRequest`, `Publication`), DRF permissions, serializers, and viewsets
- `research/management/commands/seed_groups.py` — Seeds default System Roles (`Admin`, `Researchers`, `Members`) via Django `Group` and `Permission` objects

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

- `POST /api/auth/register/` — Register a new user (`username`, `email`, `password`) in the `Members` System Role and issue JWT tokens
- `POST /api/auth/login/` — Authenticate with `identifier` (`username` or `email`) + `password` and issue JWT tokens
- `POST /api/auth/change-password/` — Update password for the authenticated user (`current_password`, `new_password`)
- `POST /api/auth/token/` — Obtain JWT access/refresh pair
- `GET /api/auth/me/` — Current user profile, System Role, and effective permissions
- `GET/POST/PATCH/DELETE /api/domains/` — Research Domains (`Admin` & `Researchers` can create; `Admin` only can delete)
- `GET/POST/PATCH/DELETE /api/projects/` — Research Projects (`Admin` & `Researchers` can create; `Admin` or project PI/Lead can update; `Admin` only can delete)
- `GET/POST/PATCH/DELETE /api/organizational-roles/` — Organizational Role definitions (`Admin` only write)
- `GET/POST/PATCH/DELETE /api/role-assignments/` & `POST /api/role-assignments/{id}/toggle-active/` — Assign or end user organizational roles (`Admin` only write)
- `GET/POST /api/join-requests/` & `POST /api/join-requests/{id}/approve|decline/` — Project Join Requests (`Members` can submit requests; `Admin` or project PI/Lead can approve/decline)
- `PATCH /api/researchers/{id}/system-role/` — Assign user System Role (`Admin` only)
- `GET/POST/PATCH/DELETE /api/publications/` — Publications
