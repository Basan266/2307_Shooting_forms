import { useEffect, useState } from "react";
import BIR2307Official, { type BIR2307Data } from "../components/BIR2307Official";

const empty: BIR2307Data = {
  Header: {
    CompanyTIN: "",
    CompanyName: "",
    CompanyAddress: "",
    ZIP: "",
    ZIP2: "",
    SupplierTIN: "",
    SupplierName: "",
    SupplierAddress: "",
    PeriodFrom: "",
    PeriodTo: "",
    Quarter: "",
  },
  Details: [],
  ATCSummary: [],
  Totals: {
    TaxTotals: [],
    TotalAll: "",
    TotalTWH: "",
  },
};

function parseFromQuery(sp: URLSearchParams): BIR2307Data {
  const header = {
    CompanyTIN: sp.get("CompanyTIN") || "",
    CompanyName: sp.get("CompanyName") || "",
    CompanyAddress: sp.get("CompanyAddress") || "",
    ZIP: sp.get("ZIP") || "",
    ZIP2: sp.get("ZIP2") || "",
    SupplierTIN: sp.get("SupplierTIN") || "",
    SupplierName: sp.get("SupplierName") || "",
    SupplierAddress: sp.get("SupplierAddress") || "",
    PeriodFrom: sp.get("PeriodFrom") || "",
    PeriodTo: sp.get("PeriodTo") || "",
    Quarter: sp.get("Quarter") || "",
  };

  const details: BIR2307Data["Details"] = [];
  for (let i = 1; i <= 30; i++) {
    const atc = sp.get(`ATC${i}`);
    if (!atc) break;
    details.push({
      ATC: atc || "",
      NatureOfIncome: sp.get(`NatureOfIncome${i}`) || "",
      GrossAmount: sp.get(`GrossAmount${i}`) || "",
      Rate: sp.get(`Rate${i}`) || "",
      WithheldTax: sp.get(`WithheldTax${i}`) || "",
      InvoiceNo: sp.get(`InvoiceNo${i}`) || "",
      InvoiceDate: sp.get(`InvoiceDate${i}`) || "",
      Q1: sp.get(`ATC${i}Q1`) || "",
      Q2: sp.get(`ATC${i}Q2`) || "",
      Q3: sp.get(`ATC${i}Q3`) || "",
      TWH: sp.get(`ATC${i}TWH`) || "",
    });
  }

  const summary: BIR2307Data["ATCSummary"] = [];
  for (let i = 1; i <= 30; i++) {
    const atc = sp.get(`ATC${i}`);
    if (!atc) break;
    summary.push({
      ATC: atc || "",
      GrossTotal: sp.get(`GrossTotal${i}`) || "",
      TaxTotal: sp.get(`TaxTotal${i}`) || "",
    });
  }

  const totals = {
    TaxTotals: [] as string[],
    TotalAll: sp.get("TotalAll") || "",
    TotalTWH: sp.get("TotalTWH") || "",
  };

  for (let i = 1; i <= 30; i++) {
    const tax = sp.get(`TaxTotal${i}`);
    if (tax) totals.TaxTotals.push(tax);
  }

  return { Header: header, Details: details, ATCSummary: summary, Totals: totals };
}

export default function BIR2307Page() {
  const [data, setData] = useState<BIR2307Data>(empty);

  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);

    if (sp.size > 0) {
      // ✅ query params muna
      const parsed = parseFromQuery(sp);
      setData(parsed);

      // auto-save para next time wala nang query
      localStorage.setItem("bir2307-data", JSON.stringify(parsed));

      if (sp.get("format") === "json") {
        const blob = new Blob([JSON.stringify(parsed, null, 2)], {
          type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "bir2307.json";
        a.click();
        URL.revokeObjectURL(url);
      }
    } else {
      // ✅ fallback localStorage
      const saved = localStorage.getItem("bir2307-data");
      if (saved !== null) {
        try {
          const parsed = JSON.parse(saved);
          setData(parsed);
        } catch (err) {
          console.error("Invalid JSON in localStorage:", err);
        }
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("bir2307-data", JSON.stringify(data));
  }, [data]);

  return (
    <div
      className="viewer"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 0,
        margin: 0,
        background: "#fff",
      }}
    >
      <BIR2307Official data={data} debug={false} />
    </div>
  );
}
