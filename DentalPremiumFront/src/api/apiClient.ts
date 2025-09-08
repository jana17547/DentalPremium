// apiClient.ts
import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:5107/api", // prilagodi prema svom backend URL-u
  headers: {
    "Content-Type": "application/json",
  },
});

// (Opcionalno) Možeš dodati interceptore za token, greške i sl.
// apiClient.interceptors.request.use(config => {
//   // npr. attach token
//   return config;
// });

export default apiClient;
