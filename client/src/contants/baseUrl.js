// Saat deploy, isi VITE_BASE_URL di file .env client dengan URL server
const baseUrl = import.meta.env.VITE_BASE_URL || "http://localhost:3000"

export default baseUrl
