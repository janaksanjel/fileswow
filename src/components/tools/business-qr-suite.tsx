"use client";

import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import type { ToolUIProps } from "../tool-registry";

export function BusinessQrTool({
  mode,
}: ToolUIProps & { mode: "qr-generator" | "vcard-qr" }) {
  const [qrTab, setQrTab] = useState<"url" | "wifi" | "email" | "phone">("url");
  const [urlText, setUrlText] = useState("https://fileswow.com");
  const [wifiSsid, setWifiSsid] = useState("Office-WiFi");
  const [wifiPass, setWifiPass] = useState("");
  const [wifiEnc, setWifiEnc] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [emailAddr, setEmailAddr] = useState("hello@example.com");
  const [phoneNum, setPhoneNum] = useState("+1 555 010 9988");

  // vCard fields
  const [fullName, setFullName] = useState("Alex Morgan");
  const [org, setOrg] = useState("Acme Studio");
  const [title, setTitle] = useState("Product Lead");
  const [vcPhone, setVcPhone] = useState("+1 555 014 2200");
  const [vcEmail, setVcEmail] = useState("alex@acmestudio.com");
  const [vcUrl, setVcUrl] = useState("https://acmestudio.com");

  const [fgColor, setFgColor] = useState("#111111");
  const [bgColor, setBgColor] = useState("#ffffff");
  const [qrSize, setQrSize] = useState(512);
  const [pngUrl, setPngUrl] = useState<string>("");
  const [svgMarkup, setSvgMarkup] = useState<string>("");

  const payload = useMemo(() => {
    if (mode === "vcard-qr") {
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `FN:${fullName.trim() || "Contact"}`,
        org.trim() ? `ORG:${org.trim()}` : "",
        title.trim() ? `TITLE:${title.trim()}` : "",
        vcPhone.trim() ? `TEL:${vcPhone.trim()}` : "",
        vcEmail.trim() ? `EMAIL:${vcEmail.trim()}` : "",
        vcUrl.trim() ? `URL:${vcUrl.trim()}` : "",
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");
    }
    if (qrTab === "wifi") {
      return `WIFI:T:${wifiEnc};S:${wifiSsid};P:${wifiPass};;`;
    }
    if (qrTab === "email") {
      return `mailto:${emailAddr.trim()}`;
    }
    if (qrTab === "phone") {
      return `tel:${phoneNum.trim()}`;
    }
    return urlText.trim() || "https://fileswow.com";
  }, [
    mode,
    qrTab,
    urlText,
    wifiSsid,
    wifiPass,
    wifiEnc,
    emailAddr,
    phoneNum,
    fullName,
    org,
    title,
    vcPhone,
    vcEmail,
    vcUrl,
  ]);

  useEffect(() => {
    let cancelled = false;
    const opts = {
      width: qrSize,
      margin: 2,
      color: { dark: fgColor, light: bgColor },
    };
    Promise.all([
      QRCode.toDataURL(payload, opts),
      QRCode.toString(payload, { ...opts, type: "svg" }),
    ])
      .then(([dataUrl, svg]) => {
        if (cancelled) return;
        setPngUrl(dataUrl);
        setSvgMarkup(svg);
      })
      .catch(() => {
        // Ignore transient invalid input
      });
    return () => {
      cancelled = true;
    };
  }, [payload, fgColor, bgColor, qrSize]);

  const downloadPng = () => {
    if (!pngUrl) return;
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `${mode === "vcard-qr" ? "vcard-qr" : "qr-code"}.png`;
    a.click();
  };

  const downloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mode === "vcard-qr" ? "vcard-qr" : "qr-code"}.svg`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        {mode === "qr-generator" ? (
          <>
            <div className="inline-flex flex-wrap p-1 rounded-xs bg-bg-warm border-2 border-border-strong">
              {(
                [
                  ["url", "URL / Text"],
                  ["wifi", "Wi-Fi"],
                  ["email", "Email"],
                  ["phone", "Phone"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setQrTab(id)}
                  className={`px-3 py-1.5 rounded-xs font-mono text-[12px] font-bold uppercase cursor-pointer ${
                    qrTab === id ? "bg-text-primary text-bg-surface" : "text-text-secondary"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {qrTab === "url" && (
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1.5">
                  URL or Text
                </label>
                <textarea
                  rows={3}
                  value={urlText}
                  onChange={(e) => setUrlText(e.target.value)}
                  placeholder="https://example.com or any text"
                  className="input !min-h-[84px]"
                />
              </div>
            )}

            {qrTab === "wifi" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                    Network (SSID)
                  </label>
                  <input
                    type="text"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                    Password
                  </label>
                  <input
                    type="text"
                    value={wifiPass}
                    onChange={(e) => setWifiPass(e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                    Security
                  </label>
                  <select
                    value={wifiEnc}
                    onChange={(e) => setWifiEnc(e.target.value as "WPA" | "WEP" | "nopass")}
                    className="input"
                  >
                    <option value="WPA">WPA/WPA2</option>
                    <option value="WEP">WEP</option>
                    <option value="nopass">None</option>
                  </select>
                </div>
              </div>
            )}

            {qrTab === "email" && (
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={emailAddr}
                  onChange={(e) => setEmailAddr(e.target.value)}
                  className="input"
                />
              </div>
            )}

            {qrTab === "phone" && (
              <div>
                <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phoneNum}
                  onChange={(e) => setPhoneNum(e.target.value)}
                  className="input"
                />
              </div>
            )}
          </>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                Company / Org
              </label>
              <input
                type="text"
                value={org}
                onChange={(e) => setOrg(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                Job Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={vcPhone}
                onChange={(e) => setVcPhone(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                Email
              </label>
              <input
                type="email"
                value={vcEmail}
                onChange={(e) => setVcEmail(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
                Website
              </label>
              <input
                type="url"
                value={vcUrl}
                onChange={(e) => setVcUrl(e.target.value)}
                className="input"
              />
            </div>
          </div>
        )}

        {/* Style options */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              Foreground
            </label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-10 rounded-xs border-2 border-border-strong bg-bg-input cursor-pointer p-1"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              Background
            </label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-10 rounded-xs border-2 border-border-strong bg-bg-input cursor-pointer p-1"
            />
          </div>
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase text-text-secondary mb-1">
              PNG Size
            </label>
            <select
              value={qrSize}
              onChange={(e) => setQrSize(Number(e.target.value))}
              className="input"
            >
              <option value={256}>256 × 256</option>
              <option value={512}>512 × 512</option>
              <option value={1024}>1024 × 1024</option>
            </select>
          </div>
        </div>
      </div>

      {/* Preview + Download */}
      <div className="lg:col-span-5 p-5 rounded-xs bg-bg-warm border-2 border-border-strong shadow-[3px_3px_0px_var(--shadow-color)] flex flex-col items-center">
        <div className="w-52 h-52 p-3 rounded-xs bg-white border-2 border-border-strong flex items-center justify-center mb-4">
          {pngUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={pngUrl} alt="Generated QR Code" className="w-full h-full object-contain" />
          ) : (
            <span className="font-mono text-xs text-text-tertiary">Generating...</span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2.5 w-full">
          <button type="button" onClick={downloadPng} className="btn-primary">
            Download PNG
          </button>
          <button type="button" onClick={downloadSvg} className="btn-secondary">
            Download SVG
          </button>
        </div>
      </div>
    </div>
  );
}
