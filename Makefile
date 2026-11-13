# Build and start all services (backend, frontend, postgres)
up: .env certs/cert.pem backups
	docker compose up --build

# Stop and remove containers (images and volumes are kept)
down:
	docker compose down

# Stop containers and also remove locally built images
clean: down
	docker compose down --rmi local

# Stop containers, remove local images AND wipe volumes (database data lost)
fclean: down
	docker compose down --rmi local --volumes

# Full rebuild from a clean state
re: fclean up

# Folder for automatic database backups (created by the user, not by Docker)
backups:
	mkdir -p backups

# Self-signed certificate for local HTTPS (only created if missing)
certs/cert.pem:
	mkdir -p certs
	openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
		-keyout certs/key.pem -out certs/cert.pem \
		-subj "/CN=localhost" \
		-addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

# Create .env from the example file if it doesn't exist yet
.env:
	cp .env.example .env


# Follow logs from all running services
logs:
	docker compose logs -f


# Fill the database with test users, friendships and events
seed:
	docker compose exec backend node dist/seed.js

# Save a copy of the database to backups/db.sql
db-dump:
	mkdir -p backups
	docker compose exec -T postgres sh -c 'pg_dump --clean --if-exists -U "$$POSTGRES_USER" "$$POSTGRES_DB"' > backups/db.sql	


db-restore:
	docker compose exec -T postgres sh -c 'psql -v ON_ERROR_STOP=1 -U "$$POSTGRES_USER" -d "$$POSTGRES_DB"' < backups/db.sql

.PHONY: up down clean fclean logs re db-dump db-restore
