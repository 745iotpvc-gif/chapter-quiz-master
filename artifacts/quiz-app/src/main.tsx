import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { setAuthTokenGetter, setBaseUrl } from "@workspace/api-client-react";
import { getToken } from "./lib/auth";

setBaseUrl(import.meta.env.VITE_API_URL ?? "");
setAuthTokenGetter(() => getToken());

createRoot(document.getElementById("root")!).render(<App />);