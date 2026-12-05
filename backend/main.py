import cv2
import os
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, text
from datetime import datetime, timedelta
from fastapi.responses import StreamingResponse, FileResponse
import io
import numpy as np
from supabase import create_client
from dotenv import load_dotenv
import os
from PIL import Image
import warnings
import firebase_admin
from firebase_admin import credentials, auth
from database.database import engine
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Request
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
load_dotenv()
def preprocess_densenet_input(img):
    img = img.astype(np.float32)
    img = img / 127.5 - 1.0
    return img
# Firebase Admin initialization

if not firebase_admin._apps:
    firebase_credentials = os.getenv("FIREBASE_SERVICE_ACCOUNT")

    if firebase_credentials:
        import json
        cred = credentials.Certificate(json.loads(firebase_credentials))

    elif os.getenv("FIREBASE_PRIVATE_KEY"):
        cred = credentials.Certificate({
            "type": "service_account",
            "project_id": os.getenv("FIREBASE_PROJECT_ID"),
            "private_key": os.getenv("FIREBASE_PRIVATE_KEY").replace("\\n", "\n"),
            "client_email": os.getenv("FIREBASE_CLIENT_EMAIL"),
            "token_uri": "https://oauth2.googleapis.com/token",
        })

    else:
        cred = credentials.Certificate("firebase/serviceAccountKey.json")

    firebase_admin.initialize_app(cred)

# Firebase Authentication Middleware
bearer_scheme = HTTPBearer()

def verify_firebase_token(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)
):
    try:
        decoded_token = auth.verify_id_token(
    credentials.credentials,
    check_revoked=True
)
        return decoded_token

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired authentication token"
        )

supabase = create_client(
    supabase_url=os.getenv("SUPABASE_URL"),
    supabase_key=os.getenv("SUPABASE_SECRET_KEY")
)

# 4. FASTAPI APP
app = FastAPI()
# Rate limiting configuration
limiter = Limiter(key_func=get_remote_address)

app.state.limiter = limiter
app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)

# 5. CORS CONFIGURATION

os.makedirs("uploads", exist_ok=True)

# Enable CORS (Frontend can access backend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:8080",
        "http://127.0.0.1:8080",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://mammo-ai-one.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load model once when server starts
# Load TFLite model once when server starts
from ai_edge_litert.interpreter import Interpreter

interpreter = Interpreter(
    model_path="breast_cancer_model.tflite"
)

interpreter.allocate_tensors()

input_details = interpreter.get_input_details()
output_details = interpreter.get_output_details()

print("TFLite model loaded successfully!")
print("Input shape:", input_details[0]["shape"])
print("Output shape:", output_details[0]["shape"])

@app.api_route("/", methods=["GET", "HEAD"])
def home():
    return {"message": "MammoAI Backend Running"}


# Blur detection function
def is_blurry(image):
    img = np.array(image)
    img = cv2.resize(img, (512, 512))

    gray = cv2.cvtColor(img, cv2.COLOR_RGB2GRAY)

    variance = cv2.Laplacian(gray, cv2.CV_64F).var()

    print("Blur Score:", variance)

    return variance < 5


@app.post("/predict")
@limiter.limit("5/minute")
async def predict(
    request: Request,
    file: UploadFile = File(...),
    patient_name: str = Form(...),
    patient_dob: str = Form(...),
    decoded_token: dict = Depends(verify_firebase_token)
):
    user_email = decoded_token.get("email")
    firebase_uid = decoded_token.get("uid")
        # Validate mandatory patient details
    if not patient_name or not patient_name.strip():
        raise HTTPException(
            status_code=400,
            detail="Patient name is required."
        )

    if not patient_dob or not patient_dob.strip():
        raise HTTPException(
            status_code=400,
            detail="Patient date of birth is required."
        )
    if not firebase_uid:
     raise HTTPException(
        status_code=401,
        detail="Authenticated user ID not found"
    )

    patient_name = patient_name.strip()
    patient_dob = patient_dob.strip()

    if not user_email:
        raise HTTPException(
            status_code=401,
            detail="Authenticated user email not found"
        )
    # 1. Generate unique scan ID
    scan_id = f"SC-{np.random.randint(100000, 999999)}"

    # 2. Save image locally as backup
    filename = f"{scan_id}_{os.path.basename(file.filename or 'scan.jpg')}"
    filepath = os.path.join("uploads", filename)

    # Validate file size (maximum 50 MB)
    # Validate file size (maximum 50 MB)
    MAX_FILE_SIZE = 50 * 1024 * 1024

    image_bytes = await file.read(MAX_FILE_SIZE + 1)

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size exceeds the 50 MB limit."
        )

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Please upload a file."
        )

    # Check supported file types
    allowed_types = ["image/jpeg", "image/png"]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG and PNG files are allowed."
        )

    with open(filepath, "wb") as buffer:
        buffer.write(image_bytes)

    # 3. Open image
           # Validate actual image content
    
    # Validate actual image content and format
    try:
        expected_formats = {
            "image/jpeg": "JPEG",
            "image/png": "PNG"
        }

        expected_format = expected_formats.get(file.content_type)

        if not expected_format:
            raise ValueError("Unsupported image type")

        with warnings.catch_warnings():
            warnings.simplefilter(
                "error",
                Image.DecompressionBombWarning
            )

            with Image.open(filepath) as img:
                if img.format != expected_format:
                    raise ValueError("Image format mismatch")

                # Limit image dimensions to prevent excessive memory use
                if img.width * img.height > 25_000_000:
                    raise ValueError("Image dimensions are too large")

                img.verify()

            # Reopen after verification
            with Image.open(filepath) as img:
                image = img.convert("RGB")

    except Exception as e:
        print("IMAGE VALIDATION ERROR:", repr(e))

        if os.path.exists(filepath):
            os.remove(filepath)

        raise HTTPException(
            status_code=400,
            detail=f"Image validation failed: {str(e)}"
        )
    image.thumbnail((1024, 1024))


    # 4. Check whether image is grayscale-like
    img = np.array(image)

    r = img[:, :, 0]
    g = img[:, :, 1]
    b = img[:, :, 2]

    if np.mean(np.abs(r - g)) > 10 or np.mean(np.abs(g - b)) > 10:
        return {
            "prediction": "Invalid Image",
            "confidence": 0,
            "message": "Please upload a mammogram image only."
        }

    # 5. Blur check
    if is_blurry(image):
        return {
            "prediction": "Image is blurry",
            "confidence": 0,
            "message": "Please upload a clearer mammogram image."
        }

    # 6. Resize for model
    image = image.resize((224, 224))

    img = np.array(image).astype(np.int16)
    img = preprocess_densenet_input(img)
    img = np.expand_dims(img, axis=0)

    # 7. Model prediction
    interpreter.set_tensor(input_details[0]["index"], img.astype(np.float32))
    interpreter.invoke()

    prediction_value = float(
        interpreter.get_tensor(output_details[0]["index"])[0][0]
    )
    print("Raw model output:", prediction_value)

    if prediction_value >= 0.5:
        result = "Cancer"
        confidence = float(prediction_value * 100)
    else:
        result = "Normal"
        confidence = float((1 - prediction_value) * 100)

    # 8. Generate feedback
    if result == "Cancer":
        feedback = [
            {
                "message": "Abnormality detected",
                "detail": f"The AI model classified this image as Cancer with {confidence:.2f}% confidence.",
                "severity": "error"
            },
            {
                "message": "Clinical review recommended",
                "detail": "This AI result should be reviewed by a qualified medical professional.",
                "severity": "warning"
            }
        ]
    else:
        feedback = [
            {
                "message": "No suspicious abnormality detected",
                "detail": f"The AI model classified this image as Normal with {confidence:.2f}% confidence.",
                "severity": "success"
            }
        ]

    report_status = "Alert" if result == "Cancer" else "Cleared"

    # 9. Upload image to Supabase Storage
    storage_path = filename

    with open(filepath, "rb") as image_file:
        supabase.storage.from_("mammoai-scans").upload(
            path=storage_path,
            file=image_file.read(),
            file_options={
                "content-type": file.content_type or "image/jpeg",
                "upsert": "true"
            }
        )

    print("Image uploaded to Supabase:", storage_path)

    # 10. Save report in PostgreSQL
    with engine.begin() as conn:
        conn.execute(
            text("""
                INSERT INTO reports (
    scan_id,
    patient_name,
    patient_dob,
    prediction,
    confidence,
    user_email,
    firebase_uid,
    image_path,
    quality,
    density,
    status
)
                VALUES (
                    :scan_id,
                    :patient_name,
                    :patient_dob,
                    :prediction,
                    :confidence,
                    :user_email,
                    :firebase_uid,
                    :image_path,
                    :quality,
                    :density,
                    :status
                )
            """),
            {
                "scan_id": scan_id,
                "patient_name": patient_name,
                "patient_dob": patient_dob,
                "prediction": result,
                "confidence": confidence,
                "user_email": user_email,
                "firebase_uid": firebase_uid,
                "image_path": storage_path,
                "quality": "Good",
                "density": "N/A",
                "status": report_status
            }
        )

    # 11. Return result to frontend
    return {
        "scan_id": scan_id,
        "prediction": result,
        "confidence": round(confidence, 2),
        "feedback": feedback
    }


@app.get("/reports")
def get_reports(
    decoded_token: dict = Depends(verify_firebase_token)
):
    firebase_uid = decoded_token.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=401,
            detail="Authenticated user ID not found"
        )

    try:
        with engine.connect() as connection:
            result = connection.execute(
                text("""
                    SELECT
                        id,
                        scan_id,
                        patient_name,
                        patient_dob,
                        prediction,
                        confidence,
                        quality,
                        density,
                        status,
                        created_at
                    FROM reports
                    WHERE firebase_uid = :firebase_uid
                    ORDER BY created_at DESC
                """),
                {"firebase_uid": firebase_uid}
            )

            reports = [dict(row._mapping) for row in result]

        return {"reports": reports}

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to fetch reports"
        )


from fastapi import HTTPException
from datetime import timedelta


@app.get("/report/{scan_id}")
def get_report(
    scan_id: str,
    decoded_token: dict = Depends(verify_firebase_token)
):
    firebase_uid = decoded_token.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=401,
            detail="Authenticated user ID not found"
        )

    try:
        with engine.connect() as conn:
            result = conn.execute(
                text("""
                    SELECT
                        id,
                        scan_id,
                        patient_name,
                        patient_dob,
                        prediction,
                        confidence,
                        image_path,
                        quality,
                        density,
                        status,
                        created_at
                    FROM reports
                    WHERE scan_id = :scan_id
                    AND firebase_uid = :firebase_uid
                """),
                {
                    "scan_id": scan_id,
                    "firebase_uid": firebase_uid
                }
            )

            report = result.mappings().first()

            if report is None:
                raise HTTPException(
                    status_code=404,
                    detail="Report not found"
                )

            report = dict(report)

        image_path = report.get("image_path")

        if image_path:
            signed_url = supabase.storage.from_(
                "mammoai-scans"
            ).create_signed_url(
                image_path,
                3600
            )

            report["image_url"] = (
                signed_url.get("signedURL")
                or signed_url.get("signedUrl")
            )

        report.pop("image_path", None)

        return report

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve report"
        )



# <-- NO INDENTATION HERE


@app.get("/dashboard")
def dashboard(
    decoded_token: dict = Depends(verify_firebase_token)
):
    firebase_uid = decoded_token.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=401,
            detail="Authenticated user ID not found"
        )

    with engine.connect() as conn:

        # Total scans
        total = conn.execute(
            text("SELECT COUNT(*) FROM reports WHERE firebase_uid=:firebase_uid"),
            {"firebase_uid": firebase_uid}
        ).scalar()

        # Normal scans
        normal = conn.execute(
            text("""
                SELECT COUNT(*) FROM reports
                WHERE prediction='Normal' AND firebase_uid=:firebase_uid
            """),
            {"firebase_uid": firebase_uid}
        ).scalar()

        # Cancer scans
        cancer = conn.execute(
            text("""
                SELECT COUNT(*) FROM reports
                WHERE prediction='Cancer' AND firebase_uid=:firebase_uid
            """),
            {"firebase_uid": firebase_uid}
        ).scalar()

        # Average confidence
        avg = conn.execute(
            text("SELECT AVG(confidence) FROM reports WHERE firebase_uid=:firebase_uid"),
            {"firebase_uid": firebase_uid}
        ).scalar()

        # Recent scans
        recent_result = conn.execute(text("""
            SELECT scan_id, patient_name, prediction, confidence,
                   quality, density, status, created_at
            FROM reports
            WHERE firebase_uid=:firebase_uid
            ORDER BY created_at DESC
            LIMIT 5
        """), {"firebase_uid": firebase_uid})

        recent = [dict(r._mapping) for r in recent_result]

        # Weekly scan volume
        weekly_result = conn.execute(text("""
            SELECT DATE(created_at) AS day, COUNT(*) AS scans
            FROM reports
            WHERE firebase_uid=:firebase_uid
              AND DATE(created_at) >= CURRENT_DATE - INTERVAL '6 days'
            GROUP BY DATE(created_at)
        """), {"firebase_uid": firebase_uid})

        db_data = {
            str(row.day): row.scans
            for row in weekly_result
        }

        # Prediction distribution
        prediction_result = conn.execute(text("""
            SELECT prediction, COUNT(*) AS count
            FROM reports
            WHERE firebase_uid=:firebase_uid
            GROUP BY prediction
        """), {"firebase_uid": firebase_uid})

        prediction_data = [
            dict(r._mapping) for r in prediction_result
        ]

    # Prepare weekly chart data
    weekly = []
    today = datetime.now().date()

    for i in range(6, -1, -1):
        d = today - timedelta(days=i)

        weekly.append({
            "day": d.strftime("%a"),
            "scans": db_data.get(str(d), 0)
        })

    return {
        "total": total or 0,
        "normal": normal or 0,
        "cancer": cancer or 0,
        "average_confidence": round(avg or 0, 2),
        "recent": recent,
        "weekly": weekly,
        "prediction_data": prediction_data
    }





@app.get("/export")
def export_reports(
    decoded_token: dict = Depends(verify_firebase_token)
):
    import pandas as pd
    firebase_uid = decoded_token.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=401,
            detail="Authenticated user ID not found"
        )

    try:
        # Fetch only the authenticated user's reports
        with engine.connect() as conn:
            result = conn.execute(
                text("""
                    SELECT
                        scan_id,
                        patient_name,
                        patient_dob,
                        prediction,
                        confidence,
                        quality,
                        density,
                        status,
                        created_at
                    FROM reports
                    WHERE firebase_uid = :firebase_uid
                    ORDER BY created_at DESC
                """),
                {"firebase_uid": firebase_uid}
            )

            rows = [dict(r._mapping) for r in result]

        columns = [
            "scan_id",
            "patient_name",
            "patient_dob",
            "prediction",
            "confidence",
            "quality",
            "density",
            "status",
            "created_at"
        ]

        df = pd.DataFrame(rows, columns=columns)

        # Format date column
        df["created_at"] = pd.to_datetime(
            df["created_at"],
            errors="coerce",
            utc=True
        ).dt.tz_convert(None)

        df.rename(columns={
            "scan_id": "Scan ID",
            "patient_name": "Patient Name",
            "patient_dob": "Patient DOB",
            "prediction": "Prediction",
            "confidence": "Confidence (%)",
            "quality": "Image Quality",
            "density": "Breast Density",
            "status": "Status",
            "created_at": "Date & Time"
        }, inplace=True)

        # Generate Excel file in memory
        output = io.BytesIO()

        with pd.ExcelWriter(output, engine="openpyxl") as writer:
            df.to_excel(writer, index=False, sheet_name="Reports")

            ws = writer.sheets["Reports"]

            # Bold headers
            from openpyxl.styles import Font

            for cell in ws[1]:
                cell.font = Font(bold=True)

            # Adjust column widths
            for column in ws.columns:
                max_length = max(
                    len(str(cell.value or ""))
                    for cell in column
                )

                column_letter = column[0].column_letter
                ws.column_dimensions[column_letter].width = max_length + 3

        output.seek(0)

        return StreamingResponse(
            output,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={
                "Content-Disposition": 'attachment; filename="MammoAI_Reports.xlsx"'
            }
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to export reports"
        )

