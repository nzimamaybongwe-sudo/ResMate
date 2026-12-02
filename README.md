# Student Companion & Smart Roommate Matching System

A scalable, secure, and professional university student companion platform designed to help new university students find compatible roommates and provide useful student services.

## Architecture

This project uses a modular architecture, separating the frontend, backend, and AI services to ensure scalability and maintainability.

* **mobile/**: The primary student-facing mobile application (Flutter + Dart).
* **backend/**: The main RESTful API responsible for coordination, profiles, and data management (Node.js + Express.js).
* **ai-service/**: A dedicated microservice for matching algorithms and future AI features (Python + Flask).
* **database/**: Documentation, schemas, and migrations for the Supabase (PostgreSQL) database.
* **admin-dashboard/**: (Future) Web interface for university staff to manage residences and students.
* **docs/**: System documentation, architecture diagrams, and API specs.

## Tech Stack

* **Frontend**: Flutter (Cross-platform Mobile)
* **Backend**: Node.js + Express
* **Database & Auth**: Supabase (PostgreSQL)
* **AI/Matching Service**: Python + Flask
