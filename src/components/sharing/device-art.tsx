import { QRCodeSVG } from "qrcode.react";
import { FileText, Image, Music, ArrowUpRight, Smartphone, Monitor } from "lucide-react";
export function DeviceArt({ receive = false }: { receive?: boolean }) {
  return (
    <div className={`device-art ${receive ? "art-receive" : ""}`} aria-hidden="true">
      <div className="art-line" />
      <div className="art-desktop">
        <Monitor size={70} strokeWidth={1.2} />
        <div className="art-desktop-content">
          {receive ? (
            <QRCodeSVG value="linkdrop:LD8K2X" size={32} className="art-qr" />
          ) : (
            <FileText size={27} />
          )}
        </div>
      </div>
      <div className="art-phone">
        <Smartphone size={54} strokeWidth={1.2} />
        <span>{receive ? <ArrowUpRight size={20} /> : <Image size={19} />}</span>
      </div>
      <span className="art-file art-file-one">
        <FileText size={17} />
      </span>
      <span className="art-file art-file-two">
        <Music size={16} />
      </span>
      <span className="art-dot art-dot-one" />
      <span className="art-dot art-dot-two" />
    </div>
  );
}
