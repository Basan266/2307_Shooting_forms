// bir2307-app/src/App.tsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import BIR2307Page from "./pages/BIR2307Page";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/reports/2307" element={<BIR2307Page />} />
        <Route
          path="*"
          element={<BIR2307Page />} // default na agad sa BIR2307Page
        />
      </Routes>
    </BrowserRouter>
  );
}
