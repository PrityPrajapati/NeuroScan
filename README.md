# NeuroScan Brain Imaging Cloud

NeuroScan is a production-quality full-stack web application designed for medical professionals to manage patient records and securely upload brain imaging scans (MRI, CT, X-Ray).

## Tech Stack

- **Frontend:** React + Vite, Tailwind CSS, React Router, Chart.js, Lucide Icons
- **Backend:** Node.js, Express.js, Multer
- **Database:** MySQL
- **Storage:** Local `uploads/` directory

## Prerequisites

- Node.js (v18+)
- MySQL Server

## Setup Instructions

### 1. Database Setup

1. Open your MySQL client or terminal.
2. Run the provided `schema.sql` file to create the database and tables:
   ```bash
   mysql -u root -p < schema.sql
   ```

### 2. Backend Setup

1. Open a terminal and navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `server/.env` if your MySQL credentials differ from the default (root user, no password).
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The backend will run on `http://localhost:5000`.

### 3. Frontend Setup

1. Open a new terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:5173`.

## Features

- **Dashboard:** Real-time statistics, monthly upload trends, and scan type distributions.
- **Patient Management:** Complete CRUD operations for patient records with a clean, searchable interface.
- **Medical Scan Portal:** Drag-and-drop file uploading for DICOM, JPEG, PNG, or PDF scan files with metadata association.
- **Reports Dashboard:** Detailed visual analytics for clinic performance and scan volume.
