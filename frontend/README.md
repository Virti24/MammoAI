# MammoAI – AI-Powered Mammogram Analysis

MammoAI is an AI-powered mammogram analysis platform designed to assist with breast imaging assessment. It provides image analysis, prediction results, confidence scores, patient report management, and dashboard visualizations.

## Features

- **User Authentication:** Secure email/password and Google authentication using Firebase.
- **Mammogram Upload:** Upload mammogram images in JPEG and PNG formats.
- **AI-Based Analysis:** Analyze uploaded images using a DenseNet-based deep learning model.
- **Prediction Results:** Display model predictions, confidence scores, and feedback.
- **Report Management:** View and manage previous analysis reports.
- **Dashboard:** Monitor scan statistics, prediction distribution, and recent activity.
- **Excel Export:** Export report records into Excel format.
- **Cloud Database:** Store report information using Supabase PostgreSQL.
- **Cloud Storage:** Store mammogram images securely using Supabase Storage.

## Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- Firebase Authentication

### Backend
- Python
- FastAPI
- TensorFlow
- OpenCV
- NumPy
- Pillow
- SQLAlchemy

### Database and Cloud Services
- Supabase PostgreSQL
- Supabase Storage
- Firebase Authentication

## Project Architecture

React Frontend → FastAPI Backend → AI Model → Supabase PostgreSQL and Storage

## Project Structure

```text
MammoAI/
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── main.py
│   ├── database/
│   ├── firebase/
│   ├── uploads/
│   └── requirements.txt
│
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd MammoAI
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn main:app --reload
```

### 4. Environment Configuration

Configure the required environment variables for:

- Supabase connection
- Supabase secret key
- Firebase Admin SDK credentials
- Database connection

Keep credentials and private configuration files out of version control.

## Security

MammoAI incorporates authentication, backend token verification, user-specific report access, upload validation, API rate limiting, and private cloud image storage.

## Important Medical Disclaimer

MammoAI is an AI-assisted research and analysis application. Its predictions are not a substitute for professional medical diagnosis, radiologist interpretation, or clinical evaluation. All results must be reviewed by qualified healthcare professionals.

## Project Status
Completed

---

**MammoAI – AI-Powered Mammogram Analysis**
