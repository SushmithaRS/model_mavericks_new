import React, { useRef } from "react";
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import { Button, Typography } from "@mui/material";
import axios from "axios";

const Sidebar = ({ setSessionId, setFileName, setPreview, setAnalysis }) => {
  const fileInput = useRef();

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    setAnalysis(null);
    try {
      const res = await axios.post("http://localhost:8000/upload-file/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSessionId(res.data.session_id);
      setFileName(res.data.filename);
      setPreview(res.data.preview);
    } catch (err) {
      setSessionId(null);
      setFileName("");
      setPreview(null);
      alert(err.response?.data?.error || "Upload failed");
    }
  };

  return (
    <>
      <Typography variant="h5" style={{ fontWeight: 700, marginBottom: 32, letterSpacing: 1 }}>
        AI Data Copilot
      </Typography>
      <Button
        variant="contained"
        color="primary"
        startIcon={<CloudUploadIcon />}
        className="upload-btn"
        onClick={() => fileInput.current.click()}
        style={{ borderRadius: 8, fontWeight: 600, fontSize: 16, width: '100%' }}
      >
        Upload File
      </Button>
      <input
        type="file"
        accept=".csv, .xls, .xlsx"
        ref={fileInput}
        style={{ display: "none" }}
        onChange={handleFileChange}
      />
      <Typography variant="body2" style={{ marginTop: 24, color: '#b0b8c9' }}>
        Supported: CSV, Excel
      </Typography>
    </>
  );
};

export default Sidebar;
