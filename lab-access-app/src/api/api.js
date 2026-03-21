import axios from "axios";

// Si estás probando en el navegador web, usa localhost
// Si estás en un dispositivo móvil, usa la IP de tu PC
export default axios.create({
  baseURL: "http://192.168.101.10:3000"
}); 