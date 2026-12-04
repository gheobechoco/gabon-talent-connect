/**
 * QR code du PorteCV, généré dans le navigateur (qrcode.react) : instantané, hors ligne,
 * sans fonction serveur ni stockage. Le lien encodé est toujours l'URL publique du site
 * (SITE_URL), jamais l'adresse locale ou de prévisualisation : un QR imprimé reste valable.
 * Téléchargement en PNG haute définition (impression) et en SVG (graphiste), copie du lien, WhatsApp.
 */
import { useRef } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { Copy, Download, MessageCircle, QrCode } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTx } from "@/contexts/LanguageContext";
import { SITE_URL } from "@/lib/seo";
import { whatsappShareUrl } from "@/lib/jobs";

interface Props { portecvId: string; isPublic: boolean }

const portecvPublicUrl = (portecvId: string) => `${SITE_URL}/portecv/${portecvId}`;

const QRCodeCard = ({ portecvId, isPublic }: Props) => {
  const tx = useTx();
  const canvasWrap = useRef<HTMLDivElement>(null);
  const svgWrap = useRef<HTMLDivElement>(null);
  const url = portecvPublicUrl(portecvId);
  const file = `portecv-qr-${portecvId.slice(0, 8)}`;

  const save = (href: string, name: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
  };

  const downloadPng = () => {
    const canvas = canvasWrap.current?.querySelector("canvas");
    if (canvas) save(canvas.toDataURL("image/png"), `${file}.png`);
  };

  const downloadSvg = () => {
    const svg = svgWrap.current?.querySelector("svg");
    if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: "image/svg+xml" });
    const href = URL.createObjectURL(blob);
    save(href, `${file}.svg`);
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(tx("Lien copié", "Link copied"));
    } catch {
      toast.error(tx("Copie impossible", "Could not copy"));
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <QrCode className="h-4 w-4" />{tx("QR code de mon PorteCV", "My PorteCV QR code")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {!isPublic ? (
          <p className="text-sm text-muted-foreground">
            {tx("Publiez votre PorteCV pour obtenir votre QR code : sinon, le lien mènerait à une page privée.", "Publish your PorteCV to get your QR code: otherwise the link would lead to a private page.")}
          </p>
        ) : (
          <>
            <div className="flex justify-center rounded-lg border bg-white p-3">
              <QRCodeSVG value={url} size={152} level="M" marginSize={0} title={tx("QR code vers mon PorteCV", "QR code to my PorteCV")} />
            </div>
            {/* Versions cachées utilisées pour les téléchargements */}
            <div ref={canvasWrap} className="hidden" aria-hidden><QRCodeCanvas value={url} size={1024} level="M" marginSize={4} /></div>
            <div ref={svgWrap} className="hidden" aria-hidden><QRCodeSVG value={url} size={512} level="M" marginSize={4} /></div>

            <p className="break-all text-center text-xs text-muted-foreground">{url}</p>
            <div className="grid grid-cols-2 gap-2">
              <Button size="sm" variant="outline" onClick={downloadPng}><Download className="mr-1.5 h-3.5 w-3.5" />PNG</Button>
              <Button size="sm" variant="outline" onClick={downloadSvg}><Download className="mr-1.5 h-3.5 w-3.5" />SVG</Button>
              <Button size="sm" variant="ghost" onClick={copy}><Copy className="mr-1.5 h-3.5 w-3.5" />{tx("Copier le lien", "Copy link")}</Button>
              <Button size="sm" variant="ghost" asChild>
                <a href={whatsappShareUrl(tx("Mon PorteCV", "My PorteCV"), url)} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-1.5 h-3.5 w-3.5" />WhatsApp</a>
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">{tx("À imprimer sur votre CV papier, votre carte de visite ou votre badge de salon.", "Print it on your paper CV, business card or job-fair badge.")}</p>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default QRCodeCard;
