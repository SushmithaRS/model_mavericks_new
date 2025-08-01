import os
import io
import base64
import pandas as pd
import matplotlib
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from fastapi import FastAPI, UploadFile, File, Form, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, FileResponse
import requests
# Gemini API Key
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set. Please set it before starting the app.")
GEMINI_URL = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"

app = FastAPI(title="AI Data Copilot API", description="Upload, analyze, and chat with your data.")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
DATA_CACHE = {}

# -------------------------------
# Step 1: Upload
# -------------------------------
@app.post("/upload-file/")
async def upload_file(file: UploadFile = File(...)):
    file_location = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_location, "wb") as f:
        f.write(await file.read())

    ext = os.path.splitext(file.filename)[1].lower()
    try:
        if ext == ".csv":
            df = pd.read_csv(file_location)
        elif ext in [".xls", ".xlsx"]:
            df = pd.read_excel(file_location)
        else:
            return JSONResponse(status_code=400, content={"error": "Unsupported file type."})
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": f"File read error: {str(e)}"})

    session_id = file.filename
    DATA_CACHE[session_id] = df
    preview = df.head(10).replace({pd.NA: None, float('nan'): None, float('inf'): None, float('-inf'): None}).to_dict(orient="records")
    return {"session_id": session_id, "filename": file.filename, "preview": preview}

# -------------------------------
# Step 2: Data Summary + EDA
# -------------------------------
@app.get("/data-summary/")
def data_summary(session_id: str):
    if session_id not in DATA_CACHE:
        return JSONResponse(status_code=404, content={"error": "Session not found."})

    df = DATA_CACHE[session_id]
    cleaned = df.dropna()
    summary = cleaned.describe(include="all").replace({pd.NA: None, float('nan'): None, float('inf'): None, float('-inf'): None}).to_dict()
    cleaned_data = cleaned.replace({pd.NA: None, float('nan'): None, float('inf'): None, float('-inf'): None}).to_dict(orient="records")

    eda = {
        "columns": list(cleaned.columns),
        "dtypes": cleaned.dtypes.astype(str).to_dict(),
        "missing": df.isnull().sum().to_dict(),
        "shape": cleaned.shape
    }

    plot_png = None
    try:
        if not cleaned.empty:
            if cleaned.select_dtypes(include="number").shape[1] > 0:
                col = cleaned.select_dtypes(include="number").columns[0]
                plt.figure(figsize=(6, 4))
                cleaned[col].hist(bins=20)
                plt.title(f"Histogram of {col}")
                plt.tight_layout()
            else:
                col = cleaned.columns[0]
                vc = cleaned[col].value_counts().head(10)
                plt.figure(figsize=(6, 4))
                vc.plot(kind="bar")
                plt.title(f"Value Counts of {col}")
                plt.tight_layout()

            buf = io.BytesIO()
            plt.savefig(buf, format="png")
            plt.close()
            buf.seek(0)
            plot_png = base64.b64encode(buf.read()).decode("utf-8")
    except Exception as e:
        plot_png = None

    return {"summary": summary, "eda": eda, "plot_png": plot_png, "cleaned_data": cleaned_data}

# -------------------------------
# Step 2: Download Cleaned Data
# -------------------------------
@app.get("/download-cleaned/")
def download_cleaned(session_id: str = Query(...)):
    if session_id not in DATA_CACHE:
        return JSONResponse(status_code=404, content={"error": "Session not found."})
    df = DATA_CACHE[session_id].dropna()
    out_path = os.path.join(UPLOAD_DIR, f"cleaned_{session_id}.csv")
    df.to_csv(out_path, index=False)
    return FileResponse(out_path, filename=f"cleaned_{session_id}.csv", media_type="text/csv")

# -------------------------------
# Step 3: Ask AI (Gemini Integration)
# -------------------------------
@app.post("/ask-ai/")
def ask_ai(session_id: str = Form(...), question: str = Form(...)):
    if session_id not in DATA_CACHE:
        return JSONResponse(status_code=404, content={"error": "Session not found."})

    df = DATA_CACHE[session_id]
    context = f"Columns:\n{', '.join(df.columns)}\n\nSample Data:\n{df.head(5).to_string(index=False)}"

    prompt = f"""You are a helpful data science assistant.
The user asked: "{question}".

Here is the dataset context:
{context}

Answer the user's question as clearly and accurately as possible."""

    headers = {"Content-Type": "application/json"}
    payload = {
        "contents": [
            {
                "parts": [{"text": prompt}]
            }
        ]
    }

    try:
        response = requests.post(GEMINI_URL, headers=headers, json=payload)
        response.raise_for_status()
        result = response.json()
        answer = result["candidates"][0]["content"]["parts"][0]["text"]
        return {"answer": answer}
    except Exception as e:
        return JSONResponse(status_code=500, content={"error": f"Gemini API error: {str(e)}"})
