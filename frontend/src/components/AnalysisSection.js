import React, { useEffect } from "react";
import { Typography, CircularProgress } from "@mui/material";
import axios from "axios";
import CleanedDataTable from "./CleanedDataTable";

const AnalysisSection = ({ sessionId, analysis, setAnalysis }) => {
  useEffect(() => {
    if (!sessionId) return;
    setAnalysis(null);
    axios.get(`http://localhost:8000/data-summary/?session_id=${sessionId}`)
      .then(res => setAnalysis(res.data))
      .catch(() => setAnalysis({ error: "Failed to fetch analysis." }));
  }, [sessionId, setAnalysis]);

  const handleDownload = () => {
    window.open(`http://localhost:8000/download-cleaned/?session_id=${sessionId}`, '_blank');
  };

  if (!analysis) return <CircularProgress />;
  if (analysis.error) return <Typography color="error">{analysis.error}</Typography>;

  return (
    <>
      <Typography variant="h6" gutterBottom>Cleaned Data</Typography>
      <CleanedDataTable data={analysis.cleaned_data} onDownload={handleDownload} />
      <Typography variant="h6" gutterBottom>Data Cleaning & Summary</Typography>
      <pre style={{ background: '#f8fafc', padding: 12, borderRadius: 8, overflowX: 'auto' }}>
        {JSON.stringify(analysis.summary, null, 2)}
      </pre>
      <Typography variant="h6" gutterBottom>EDA Report</Typography>
      <pre style={{ background: '#f8fafc', padding: 12, borderRadius: 8, overflowX: 'auto' }}>
        {JSON.stringify(analysis.eda, null, 2)}
      </pre>
      <Typography variant="h6" gutterBottom>Visualization</Typography>
      {analysis.plot_html ? (
        <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 1px 6px #e0e7ef', margin: '16px 0', overflowX: 'auto' }}
          dangerouslySetInnerHTML={{ __html: analysis.plot_html }} />
      ) : (
        <Typography variant="body2" color="textSecondary">No numeric columns to visualize.</Typography>
      )}
    </>
  );
};

export default AnalysisSection;
