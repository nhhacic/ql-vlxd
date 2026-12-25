import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

/** Mã QR dẫn tới trang truy xuất của phiếu, mở được bằng camera điện thoại. */
export function Qr({ code }: { code: string }) {
  const [src, setSrc] = useState('');
  const url = `${location.href.split('#')[0]}#/truy-xuat?ma=${encodeURIComponent(code)}`;
  useEffect(() => { let on = true; void QRCode.toDataURL(url, { margin: 1, width: 240 }).then((x) => on && setSrc(x)); return () => { on = false; }; }, [url]);
  return src ? <img src={src} alt={`Mã QR của phiếu ${code}`} className="size-32 rounded border border-line bg-white" /> : <div className="size-32 rounded bg-sunk" />;
}
