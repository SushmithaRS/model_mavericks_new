from fastapi import APIRouter, Query
from fastapi.responses import FileResponse, JSONResponse
import os

from main import DATA_CACHE, UPLOAD_DIR

router = APIRouter()

@router.get("/download-cleaned/", tags=["Step 2: Data Analysis"], summary="Download cleaned data as CSV")
def download_cleaned(session_id: str = Query(...)):
    if session_id not in DATA_CACHE:
        return JSONResponse(status_code=404, content={"error": "Session not found. Please upload a file first."})
    df = DATA_CACHE[session_id].dropna()
    out_path = os.path.join(UPLOAD_DIR, f"cleaned_{session_id}.csv")
    df.to_csv(out_path, index=False)
    return FileResponse(out_path, filename=f"cleaned_{session_id}.csv", media_type="text/csv")
