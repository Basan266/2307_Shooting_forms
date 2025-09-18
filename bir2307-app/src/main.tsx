import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import BIRLogo from "./assets/BIR.png"; // ⬅️ import mo yung PNG

// Palitan favicon dynamically
const link =
  document.querySelector<HTMLLinkElement>("link[rel~='icon']") ||
  document.createElement("link");
link.rel = "icon";
link.type = "image/png";
link.href = BIRLogo;
document.getElementsByTagName("head")[0].appendChild(link);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
