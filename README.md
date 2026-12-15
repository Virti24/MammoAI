# 🩷 MammoAI – AI-Based Breast Cancer Screening Support System

**MammoAI** is an AI-powered web application designed to support breast cancer screening through mammogram image analysis. It uses machine learning to analyze uploaded mammogram images and provide preliminary predictions with confidence scores.

🌐 **Live Application:** https://mammo-ai-one.vercel.app/

💻 **GitHub Repository:** https://github.com/Virti24/MammoAI

---

## 📌 About the Project

Breast cancer screening plays an important role in early detection. MammoAI aims to make preliminary mammogram analysis more accessible through an AI-powered platform.

Users can upload mammogram images, receive AI-generated predictions, view screening reports and manage their scan history through a user-friendly interface.

> **Disclaimer:** MammoAI is an experimental screening-support project. Its predictions are not medical diagnoses and must not replace professional medical evaluation.

## ✨ Key Features

- **AI-Based Image Analysis:** Analyzes uploaded mammogram images using a trained deep learning model.
- **Prediction & Confidence Score:** Displays the model's prediction and associated confidence score.
- **Image Quality Validation:** Checks uploaded images for basic quality issues.
- **Secure Authentication:** Firebase Authentication for user login.
- **Report Management:** View and access previous screening reports.
- **Dashboard:** Provides an overview of screening activity.
- **PDF Export:** Download screening reports as PDF files.
- **Excel Export:** Export report history for record management.
- **Cloud Storage:** Stores uploaded images using Supabase Storage.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Backend | Python, FastAPI |
| AI/ML | TensorFlow Lite / LiteRT, OpenCV, NumPy |
| Authentication | Firebase Authentication |
| Database | Supabase PostgreSQL |
| Cloud Storage | Supabase Storage |
| Deployment – Frontend | Vercel |
| Deployment – Backend | Render |

## 🏗️ System Architecture

```text
          User
           |
           v
    React + TypeScript
       (Frontend)
           |
           v
      FastAPI Backend
           |
     +-----+------+
     |            |
     v            v
 AI Model      Firebase
 (LiteRT)    Authentication
     |
     v
 Prediction & Confidence
     |
     v
 Supabase PostgreSQL
     |
     v
 Supabase Storage
     |
     v
  Screening Reports
```

## ⚙️ Project Structure

```text
MammoAI/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── breast_cancer_model.tflite
│   └── ...
│
└── README.md
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Virti24/MammoAI.git
cd MammoAI
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment:

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend will run at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend folder:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 4. Environment Configuration

Configure the required Firebase and Supabase credentials and backend environment variables before running the application.

Never commit private API keys, service-account credentials or database passwords to GitHub.

## ☁️ Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase |
| Authentication | Firebase |

**Live Website:** https://mammo-ai-one.vercel.app/

## 🔮 Future Enhancements

- Improve model performance and validation.
- Add more comprehensive image-quality assessment.
- Enhance screening history and report visualizations.
- Improve model interpretability.
- Strengthen security and data privacy.
- Explore additional AI-assisted screening capabilities.

## 👩‍💻 Developer

**Virti Ramesh**

B.Tech – Computer Science Engineering  
Specialization: Artificial Intelligence and Analytics

GitHub: https://github.com/Virti24

---

⭐ If you find this project interesting, consider giving the repository a star!

**MammoAI – Making AI-assisted breast cancer screening more accessible.** 🩷
