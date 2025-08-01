import React, { useState } from "react";
import { Typography, TextField, Button, Paper, CircularProgress } from "@mui/material";
import axios from "axios";

const ChatPanel = ({ sessionId }) => {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAsk = async () => {
    if (!question || !sessionId) return;
    setLoading(true);
    setAnswer("");
    try {
      const form = new FormData();
      form.append("session_id", sessionId);
      form.append("question", question);
      const res = await axios.post("http://localhost:8000/ask-ai/", form);
      setAnswer(res.data.answer);
    } catch (err) {
      setAnswer("Error: " + (err.response?.data?.error || "Failed to get answer."));
    }
    setLoading(false);
  };

  return (
    <Paper elevation={2} style={{ padding: 20, borderRadius: 12, background: '#fff', minHeight: 320, display: 'flex', flexDirection: 'column', height: '100%' }}>
      <Typography variant="h6" gutterBottom>AI Copilot Chat</Typography>
      <TextField
        label="Ask a data question..."
        variant="outlined"
        size="small"
        value={question}
        onChange={e => setQuestion(e.target.value)}
        fullWidth
        style={{ marginBottom: 12 }}
        onKeyDown={e => { if (e.key === 'Enter') handleAsk(); }}
      />
      <Button variant="contained" color="primary" onClick={handleAsk} disabled={!question || !sessionId || loading} style={{ marginBottom: 12 }}>
        {loading ? <CircularProgress size={20} /> : 'Ask'}
      </Button>
      <Typography variant="body2" style={{ color: '#1a2236', background: '#f8fafc', borderRadius: 8, padding: 12, minHeight: 80, flex: 1, overflowY: 'auto' }}>
        {answer || 'AI answers will appear here.'}
      </Typography>
    </Paper>
  );
};

export default ChatPanel;
