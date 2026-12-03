import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Monitor, Moon, Smartphone, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import PreviewFrame from "@/components/portecv/medium/PreviewFrame";
import { useMySchool } from "@/hooks/useMySchool";
import MediumPorteCV from "@/components/portecv/medium/MediumPorteCV";
import { wizardToMedium, WizardMediumForm } from "@/components/portecv/medium/mappers";

/**
 * Aperçu en direct du PorteCV Medium dans le wizard.
 * Il affiche le VRAI rendu public (<MediumPorteCV />), réduit à l'échelle :
 * ce que l'étudiant voit ici est exactement ce qui sera publié.
 */
interface MediumLivePreviewProps {
  data: WizardMediumForm | any;
}

const VIEWPORT = { desktop: 1280, mobile: 390 } as const;

const MediumLivePreview = ({ data }: MediumLivePreviewProps) => {
  const school = useMySchool();
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [dark, setDark] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameWidth, setFrameWidth] = useState(360);
  const [contentHeight, setContentHeight] = useState(0);

  const medium = useMemo(() => wizardToMedium(data as WizardMediumForm, school), [data, school]);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => setFrameWidth(frame.clientWidth));
    ro.observe(frame);
    setFrameWidth(frame.clientWidth);
    return () => ro.disconnect();
  }, []);

  const virtualWidth = VIEWPORT[device];
  const scale = Math.min(1, frameWidth / virtualWidth);

  return (
    <div className="sticky top-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Aperçu Medium</h3>
        <div className="flex gap-1 bg-muted rounded-lg p-0.5">
          <Button variant={device === "desktop" ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => setDevice("desktop")} aria-label="Aperçu ordinateur">
            <Monitor className="w-3.5 h-3.5" />
          </Button>
          <Button variant={device === "mobile" ? "secondary" : "ghost"} size="sm" className="h-7 px-2" onClick={() => setDevice("mobile")} aria-label="Aperçu mobile">
            <Smartphone className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="sm" className="h-7 px-2" onClick={() => setDark((d) => !d)} aria-label="Basculer clair / sombre">
            {dark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </Button>
        </div>
      </div>

      <div className={`rounded-2xl border bg-muted/40 shadow-lg overflow-hidden ${device === "mobile" ? "mx-auto max-w-[300px] rounded-[2rem] border-[6px] border-slate-800" : ""}`}>
        {device === "desktop" && (
          <div className="flex items-center gap-1.5 px-3 py-2 bg-muted border-b">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 flex-1 truncate rounded bg-background px-2 py-0.5 text-[10px] text-muted-foreground">gabontalentconnect.com/portecv/…</span>
          </div>
        )}
        <div ref={frameRef} className="h-[70vh] overflow-y-auto overflow-x-hidden overscroll-contain">
          <div style={{ height: contentHeight * scale, width: "100%" }}>
            <div style={{ width: virtualWidth, transform: `scale(${scale})`, transformOrigin: "top left" }}>
              <PreviewFrame width={virtualWidth} onHeight={setContentHeight} title="Aperçu du PorteCV Medium">
                <MediumPorteCV data={medium} embedded forceDark={dark} />
              </PreviewFrame>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">Rendu identique à votre PorteCV publié</p>
    </div>
  );
};

export default MediumLivePreview;
