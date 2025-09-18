import React, { useMemo, useState, useEffect } from "react";
import page1 from "../assets/page1.png";

export type BIR2307Data = {
  Header: {
    CompanyTIN: string;
    CompanyName: string;
    CompanyAddress: string;
    ZIP: string;
    SupplierTIN: string;
    SupplierName: string;
    SupplierAddress: string;
    ZIP2: string;
    PeriodFrom: string;
    PeriodTo: string;
    Quarter: string;
  };
  Details: Array<{
    ATC: string;
    NatureOfIncome: string;
    GrossAmount: string;
    Rate: string;
    WithheldTax: string;
    InvoiceNo: string;
    InvoiceDate: string;
    Q1?: string;
    Q2?: string;
    Q3?: string;
    TWH?: string;
  }>;
  ATCSummary: Array<{ ATC: string; GrossTotal: string; TaxTotal: string }>;
  Totals?: {
    TaxTotals: string[];
    TotalAll: string;
    TotalTWH: string;
  };
};

const fmtMoney = (v: string | number) => {
  const n = typeof v === "string" ? Number(v) : v;
  if (Number.isNaN(n)) return v + "";
  return n.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

const mm = (n: number) => `${n}mm`;

const POS = {

  payeeName: { x: 14, y: 38.8 },
  payeeAddress: { x: 14, y: 37.5 },
  payeeZIP: { x: 187, y: 61.5 },

  payeeTIN1: { x: 72.3, y: 44 },
  payeeTIN2: { x: 90.3, y: 44 },
  payeeTIN3: { x: 108, y: 44 },
  payeeTIN4: { x: 126, y: 44 },

  payorName: { x: 14, y: 100.3 },
  payorAddress: { x: 14, y: 99.3 },
  payorZIP: { x: 187, y: 98.5 },

  payorTIN1: { x: 72.3, y: 80.5 },
  payorTIN2: { x: 90.3, y: 80.5 },
  payorTIN3: { x: 108, y: 80.5 },
  payorTIN4: { x: 126 , y: 80.5 },

  periodFromM: { x: 53.5, y: 34 },
  periodFromD: { x: 62.5, y: 34 },
  periodFromY: { x: 71.2, y: 34 },

  periodToM: { x: 138.5, y: 34 },
  periodToD: { x: 147.5, y: 34 },
  periodToY: { x: 156.3, y: 34 },

  tableTopY: 116,
  rowH: 8.0,

  col: {
    atc: 63,
    nature: 10,
    q1: 59.5,
    q2: 85,
    q3: 109.7,
    twh: 163.5,
  },

  totalsTopY: 107.2,
  totalsRowH: 4.4,
  totalsCol: {
    gross: 155,
    tax: 134,
  },

  totalsToAll: { x: 134, y: 159.5},

  totalsToTWH: { x:163.5, y:159.5},
};

const pageStyle: React.CSSProperties = {
  position: "relative",
  width: mm(210),
  height: mm(297),
  margin: "0 auto",
  backgroundSize: "100% 100%",
  backgroundRepeat: "no-repeat",
  color: "#111",
  fontFamily: "system-ui, Segoe UI, Roboto, Arial",
};

const text: React.CSSProperties = {
  position: "absolute",
  fontSize: "11px",
  letterSpacing: "0.2px",
  whiteSpace: "nowrap",
};
const right: React.CSSProperties = { textAlign: "right" };

const printCss = `
@page { size: A4; margin: 0; }
@media print {
  html, body { width: 210mm; height: 297mm; margin: 0; padding: 0; }
  .page { margin: 0 !important; box-shadow: none !important; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;

function EditableText({
  id,
  value,
  style,
  debug,
  positions,
  setPositions,
}: {
  id: string;
  value: string;
  style: React.CSSProperties;
  debug?: boolean;
  positions: Record<string, { left: number; top: number; value?: string }>;
  setPositions: React.Dispatch<
    React.SetStateAction<Record<string, { left: number; top: number; value?: string }>>
  >;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const saved = positions[id];

  const finalStyle = {
    ...style,
    left: saved ? `${saved.left}px` : style.left,
    top: saved ? `${saved.top}px` : style.top,
    position: "absolute" as const,
  };

  // Save text kapag na-edit
  const handleBlur = () => {
    if (!ref.current) return;
    const newValue = ref.current.innerText;

    fetch("http://192.168.68.136:5000/positions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        field_name: id,
        pos_left: saved?.left ?? parseInt((style.left as string) || "0"),
        pos_top: saved?.top ?? parseInt((style.top as string) || "0"),
        field_value: newValue,
      }),
    })
      .then((res) => res.json())
      .then((resp) => console.log("✅ Value saved:", resp))
      .catch((err) => console.error("❌ Save error:", err));
  };

  // Focus kapag left-click
  const handleLeftClick = (e: React.MouseEvent) => {
    if (e.button === 0 && ref.current) {
      ref.current.focus();
    }
  };

  // Drag gamit ang right click
  const handleRightMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 2 || !debug) return;
    e.preventDefault();

    const startX = e.clientX;
    const startY = e.clientY;
    const el = ref.current;
    if (!el) return;

    const origLeft = el.offsetLeft;
    const origTop = el.offsetTop;

    let latestPos = { left: origLeft, top: origTop };

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      latestPos = { left: origLeft + dx, top: origTop + dy };

      setPositions((prev) => ({
        ...prev,
        [id]: { ...prev[id], ...latestPos },
      }));
    };

    const handleMouseUp = () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      fetch("http://192.168.68.136:5000/positions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          field_name: id,
          pos_left: latestPos.left,
          pos_top: latestPos.top,
          field_value: ref.current?.innerText || value,
        }),
      })
        .then((res) => res.json())
        .then((resp) => console.log("✅ Position saved:", resp))
        .catch((err) => console.error("❌ Save error:", err));
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <div
      ref={ref}
      style={{
        ...finalStyle,
        cursor: debug ? "pointer" : "default",
        border: debug ? "1px dashed #ccc" : "none",
        padding: "1px",
        minWidth: "20px",
      }}
      contentEditable={debug}
      suppressContentEditableWarning
      onClick={handleLeftClick}
      onMouseDown={handleRightMouseDown}
      onContextMenu={(e) => e.preventDefault()}
      onBlur={handleBlur}
    >
      {saved?.value ?? value}
    </div>
  );
}

export default function BIR2307Official({
  data,
  debug = true,
}: {
  data: BIR2307Data;
  debug?: boolean;
}) {
  const [positions, setPositions] = useState<
    Record<string, { left: number; top: number; value?: string }>
  >({});

  useEffect(() => {
    fetch("http://192.168.68.136:5000/positions")
      .then((res) => res.json())
      .then((data) => {
        const posMap: Record<string, { left: number; top: number; value?: string }> = {};
        data.forEach((row: any) => {
          posMap[row.field_name] = {
            left: row.pos_left,
            top: row.pos_top,
            value: row.field_value,
          };
        });
        setPositions(posMap);
      });
  }, []);

  const rows = useMemo(() => {
    const max = 15;
    const list = [...data.Details];
    while (list.length < max) {
      list.push({
        ATC: "",
        NatureOfIncome: "",
        GrossAmount: "",
        Rate: "",
        WithheldTax: "",
        InvoiceNo: "",
        InvoiceDate: "",
        Q1: "",
        Q2: "",
        Q3: "",
        TWH: "",
      } as any);
    }
    return list.slice(0, max);
  }, [data.Details]);

  const { MM, dd, yyyy } = useMemo(() => {
    const d = new Date(data.Header.PeriodFrom);
    if (isNaN(d.getTime())) return { MM: "", dd: "", yyyy: "" };
    return {
      MM: String(d.getMonth() + 1).padStart(2, "0"),
      dd: String(d.getDate()).padStart(2, "0"),
      yyyy: String(d.getFullYear()),
    };
  }, [data.Header.PeriodFrom]);

  const { Month, day, year } = useMemo(() => {
    const b = new Date(data.Header.PeriodTo);
    if (isNaN(b.getTime())) return { Month: "", day: "", year: "" };
    return {
      Month: String(b.getMonth() + 1).padStart(2, "0"),
      day: String(b.getDate()).padStart(2, "0"),
      year: String(b.getFullYear()),
    };
  }, [data.Header.PeriodTo]);



  const supplierTIN = data.Header.CompanyTIN || "";
  // Split by "-" → ["987", "654", "321", "000"]
  const tinParts = supplierTIN.split("-");


    const CompanyTIN = data.Header.SupplierTIN || "";
  // Split by "-" → ["987", "654", "321", "000"]
  const CompanyParts = CompanyTIN.split("-");

  return (
    <>
      <style>{printCss}</style>
      <div
        className="pages-wrap"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          width: "100%",
        }}
      >
        <div
          className="page"
          style={{
            ...pageStyle,
            backgroundImage: `url(${page1})`,
            boxShadow: "0 0 0.5rem rgba(0,0,0,.08)",
          }}
        >
          {/* Payee (Supplier) */}
          <EditableText 
          id="SupplierName" 
          value={data.Header.CompanyName} 
          style={{ 
            ...text, 
            left: mm(POS.payeeName.x), 
            top: mm(POS.payeeName.y + 14), 
            fontWeight:"bold",  
            maxWidth: mm(160) 
            }} debug={debug} 
            positions={positions} 
            setPositions={setPositions}/>
          <EditableText id="SupplierAddress" value={data.Header.CompanyAddress} style={{ ...text, left: mm(POS.payeeAddress.x), top: mm(POS.payeeAddress.y + 24), fontWeight:"bold", maxWidth: mm(160) }} debug={debug} positions={positions} setPositions={setPositions}/>
          
          <EditableText
           id="ZIP2"
           value={data.Header.ZIP2} 
           style={{ 
            ...text, 
            left: mm(POS.payorZIP.x), 
            top: mm(POS.payorZIP.y),
            letterSpacing: 10,
            fontWeight: "bold",
            }} 
            debug={debug} 
            positions={positions} 
            setPositions={setPositions}/>

          
          
            <EditableText
              id="SupplierTIN1"
              value={tinParts[0] || ""}
              style={{
                ...text,
                left: mm(POS.payeeTIN1.x),
                top: mm(POS.payeeTIN1.y),
                letterSpacing: 10,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />

            <EditableText
              id="SupplierTIN2"
              value={tinParts[1] || ""}
              style={{
                ...text,
                left: mm(POS.payeeTIN2.x),
                top: mm(POS.payeeTIN2.y),
                letterSpacing: 10,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />

            <EditableText
              id="SupplierTIN3"
              value={tinParts[2] || ""}
              style={{
                ...text,
                left: mm(POS.payeeTIN3.x),
                top: mm(POS.payeeTIN3.y),
                letterSpacing: 10,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />

            <EditableText
              id="SupplierTIN4"
              value={tinParts[3] || ""}
              style={{
                ...text,
                left: mm(POS.payeeTIN4.x),
                top: mm(POS.payeeTIN4.y),
                letterSpacing: 12,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />



          {/* Payor (Company) */}
          <EditableText id="CompanyName" value={data.Header.SupplierName} style={{ ...text, left: mm(POS.payorName.x), top: mm(POS.payorName.y - 11), fontWeight:"bold", maxWidth: mm(160) }} debug={debug} positions={positions} setPositions={setPositions}/>
          <EditableText id="CompanyAddress" value={data.Header.SupplierAddress} style={{ ...text, left: mm(POS.payorAddress.x), top: mm(POS.payorAddress.y - 1), fontWeight:"bold", maxWidth: mm(160) }} debug={debug} positions={positions} setPositions={setPositions}/>
          
          <EditableText 
          id="ZIP" 
          value={data.Header.ZIP} 
          style={{ 
            ...text, 
            left: mm(POS.payeeZIP.x), 
            top: mm(POS.payeeZIP.y),
            letterSpacing: 10,
            fontWeight: "bold", 
            }} 
            debug={debug} 
            positions={positions} 
            setPositions={setPositions}/>

          
          <EditableText
              id="CompanyTIN1"
              value={CompanyParts[0] || ""}
              style={{
                ...text,
                left: mm(POS.payorTIN1.x),
                top: mm(POS.payorTIN1.y),
                letterSpacing: 10,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />

            <EditableText
              id="CompanyTIN2"
              value={CompanyParts[1] || ""}
              style={{
                ...text,
                left: mm(POS.payorTIN2.x),
                top: mm(POS.payorTIN2.y),
                letterSpacing: 10,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />

            <EditableText
              id="CompanyTIN3"
              value={CompanyParts[2] || ""}
              style={{
                ...text,
                left: mm(POS.payorTIN3.x),
                top: mm(POS.payorTIN3.y),
                letterSpacing: 10,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />

            <EditableText
              id="CompanyTIN4"
              value={CompanyParts[3] || ""}
              style={{
                ...text,
                left: mm(POS.payorTIN4.x),
                top: mm(POS.payorTIN4.y),
                letterSpacing: 12,
                fontWeight: "bold",
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />






          {/* Period From / To */}
          <EditableText id="PeriodFromM" value={MM} style={{ ...text, left: mm(POS.periodFromM.x), top: mm(POS.periodFromM.y), fontWeight:"bold", letterSpacing: 8, }} debug={debug} positions={positions} setPositions={setPositions}/>
          <EditableText id="PeriodFromD" value={dd} style={{ ...text, left: mm(POS.periodFromD.x), top: mm(POS.periodFromD.y), fontWeight:"bold", letterSpacing: 8, }} debug={debug} positions={positions} setPositions={setPositions}/>
          <EditableText id="PeriodFromY" value={yyyy} style={{ ...text, left: mm(POS.periodFromY.x), top: mm(POS.periodFromY.y), fontWeight:"bold", letterSpacing: 11, }} debug={debug} positions={positions} setPositions={setPositions}/>
          
          
          <EditableText id="PeriodToM" value={Month} style={{ ...text, left: mm(POS.periodToM.x), top: mm(POS.periodToM.y), fontWeight:"bold", letterSpacing: 8, }} debug={debug} positions={positions} setPositions={setPositions}/>
          <EditableText id="PeriodToD" value={day} style={{ ...text, left: mm(POS.periodToD.x), top: mm(POS.periodToD.y), fontWeight:"bold", letterSpacing: 8, }} debug={debug} positions={positions} setPositions={setPositions}/>
          <EditableText id="PeriodToY" value={year} style={{ ...text, left: mm(POS.periodToY.x), top: mm(POS.periodToY.y), fontWeight:"bold", letterSpacing: 11, }} debug={debug} positions={positions} setPositions={setPositions}/>





          {/* Details Table */}
          {rows.map((r, i) => {
            const y = POS.tableTopY + i * POS.rowH;
            return (
              <React.Fragment key={i}>

                <EditableText 
                id={`Nature-${i}`} 
                value={r.NatureOfIncome} 
                style={{ 
                  ...text, 
                  left: mm(POS.col.nature), 
                  top: mm(y + i * -3.5), 
                  maxWidth: mm(45), 
                  overflow: "hidden", 
                  textOverflow: "ellipsis",
                  fontWeight:"bold",
                  }} 
                  debug={debug} 
                  positions={positions} 
                  setPositions={setPositions}/>
                
                
                <EditableText
                 id={`ATC-${i}`} 
                 value={r.ATC} 
                 style={{ 
                  ...text, 
                  left: mm(POS.col.atc), 
                  top: mm(y + i * -3.5), 
                  fontWeight:"bold",
                  }} 
                  debug={debug} 
                  positions={positions} 
                  setPositions={setPositions}/>


                <EditableText 
                id={`Q1-${i}`} 
                value={r.Q1 ? fmtMoney(r.Q1) : ""} 
                style={{ 
                  ...text, 
                  left: mm(POS.col.q1), 
                  top: mm(y + i * -3.5), ...right, 
                  width: mm(40), 
                  fontWeight: "bold",
                  direction: "rtl",
                  unicodeBidi: "plaintext",
                  textAlign: "right",
                  }} 
                  debug={debug} 
                  positions={positions} 
                  setPositions={setPositions}/>


                <EditableText 
                id={`Q2-${i}`} 
                value={r.Q2 ? fmtMoney(r.Q2) : ""} 
                style={{ 
                  ...text, left: mm(POS.col.q2), 
                  top: mm(y + i * -3.5), ...right, 
                  width: mm(40), 
                  fontWeight: "bold",
                  direction: "rtl",
                  unicodeBidi: "plaintext",
                  textAlign: "right",
                  }} 
                  debug={debug} 
                  positions={positions} 
                  setPositions={setPositions}/>


                <EditableText 
                id={`Q3-${i}`} 
                value={r.Q3 ? fmtMoney(r.Q3) : ""} 
                style={{ 
                  ...text, 
                  left: mm(POS.col.q3), 
                  top: mm(y + i * -3.5), ...right,  
                  width: mm(40), 
                  fontWeight: "bold",
                  direction: "rtl",
                  unicodeBidi: "plaintext",
                  textAlign: "right",
                  
                  }} 
                  debug={debug} 
                  positions={positions} 
                  setPositions={setPositions}/>







                <EditableText 
                id={`TWH-${i}`} 
                value={r.TWH ? fmtMoney(r.TWH) : ""} 
                style={{ 
                  ...text, left: mm(POS.col.twh), 
                  top: mm(y + i * -3.5), ...right, 
                  width: mm(40), 
                  fontWeight: "bold",
                  direction: "rtl",
                  unicodeBidi: "plaintext",
                  textAlign: "right",
                  }} 
                  debug={debug} 
                  positions={positions} 
                  setPositions={setPositions}/>


              </React.Fragment>
            );
          })}


          {/* TaxTotals loop */}
          {data.Totals?.TaxTotals?.map((t, i) => (
            <EditableText
              key={`TaxTotal-${i}`}
              id={`TaxTotal-${i}`}
              value={fmtMoney(t)}
              style={{
                ...text,
                left: mm(POS.totalsCol.tax),
                top: mm(POS.totalsTopY + (i + 2) * POS.totalsRowH),
              width: mm(40),
              fontWeight: "bold",
              direction: "rtl",
              unicodeBidi: "plaintext",
              textAlign: "right",
                    
              }}
              debug={debug}
              positions={positions}
              setPositions={setPositions}
            />
          ))}

          {/* Totals */}
          <EditableText 
          id="TotalAll" 
          value={data.Totals?.TotalAll ? fmtMoney(data.Totals.TotalAll) : ""} 
          style={{ 
            ...text, 
            left: mm(POS.totalsToAll.x), 
            top: mm(POS.totalsToAll.y), 
              width: mm(40),
              fontWeight: "bold",
              direction: "rtl",
              unicodeBidi: "plaintext",
              textAlign: "right",
            }} debug={debug} positions={positions} 
            setPositions={setPositions}/>



          <EditableText
            id="TotalTWH"
            value={data.Totals?.TotalTWH ? fmtMoney(data.Totals.TotalTWH) : ""}
            style={{
              ...text,
              left: mm(POS.totalsToTWH.x),
              top: mm(POS.totalsToTWH.y),
              width: mm(40),
              fontWeight: "bold",
              direction: "rtl",
              unicodeBidi: "plaintext",
              textAlign: "right",
            }}
            debug={debug}
            positions={positions}
            setPositions={setPositions}
          />




        </div>
      </div>
    </>
  );
}
