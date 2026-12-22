import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Sends the selected file to the backend as multipart/form-data.
// The field name must be "file" because Multer expects upload.single("file").
export async function uploadReport(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await axios.post(`${API_URL}/api/reports/upload`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
}
