import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { followNewVersion } from "@/app/new-version";
import { Providers } from "@/app/providers";

import "@/styles/index.css";

const rootElement = document.getElementById("app");
if (!rootElement) throw new Error("Root element not found");

followNewVersion();
createRoot(rootElement).render(
  <StrictMode>
    <Providers />
  </StrictMode>,
);
