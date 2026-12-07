"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { cn } from "@/lib/utils";

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  className?: string;
}

export function QRCodeDisplay({ value, size = 200, className }: QRCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: { dark: "#0c4a6e", light: "#ffffff" },
    }).then((url) => {
      if (mounted) setDataUrl(url);
    });
    return () => {
      mounted = false;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        className={cn("bg-muted animate-pulse rounded-lg", className)}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt="Ticket QR Code"
      width={size}
      height={size}
      className={cn("rounded-lg", className)}
    />
  );
}