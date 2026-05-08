import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QrCode, Download, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface Props {
  portecvId: string;
  isPublic: boolean;
}

const QRCodeCard = ({ portecvId, isPublic }: Props) => {
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const targetUrl = `${window.location.origin}/portecv/${portecvId}`;

  useEffect(() => {
    supabase.from("qr_codes").select("qr_code_url").eq("portecv_id", portecvId).maybeSingle()
      .then(({ data }) => { if (data) setQrUrl(data.qr_code_url); });
  }, [portecvId]);

  const generate = async () => {
    if (!isPublic) {
      toast.error("Publiez votre PorteCV avant de générer un QR code");
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-qr", {
        body: { portecv_id: portecvId, target_url: targetUrl },
      });
      if (error) throw error;
      setQrUrl(data.qr_code_url);
      toast.success("QR code généré !");
    } catch (e: any) {
      toast.error("Erreur lors de la génération", { description: e.message });
    } finally {
      setLoading(false);
    }
  };

  const download = async () => {
    if (!qrUrl) return;
    const r = await fetch(qrUrl);
    const blob = await r.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `portecv-qr-${portecvId.slice(0, 8)}.png`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <QrCode className="h-5 w-5" />
          QR Code de mon PorteCV
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {qrUrl ? (
          <div className="flex flex-col items-center gap-3">
            <img src={qrUrl} alt="QR code" className="w-40 h-40 rounded-lg border" />
            <p className="text-xs text-muted-foreground text-center break-all">{targetUrl}</p>
            <div className="flex gap-2 w-full">
              <Button onClick={download} variant="outline" className="flex-1 gap-2" size="sm">
                <Download className="h-4 w-4" /> Télécharger
              </Button>
              <Button onClick={generate} variant="ghost" size="sm" disabled={loading} className="gap-2">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-sm text-muted-foreground mb-3">
              Générez un QR code pour partager votre PorteCV facilement (CV papier, badge, salon emploi).
            </p>
            <Button onClick={generate} disabled={loading || !isPublic} className="gap-2 w-full">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <QrCode className="h-4 w-4" />}
              {loading ? "Génération..." : "Générer mon QR code"}
            </Button>
            {!isPublic && (
              <p className="text-xs text-amber-600 mt-2">Publiez votre PorteCV pour activer cette option.</p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QRCodeCard;
