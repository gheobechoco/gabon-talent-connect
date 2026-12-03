import MediumPorteCV from "@/components/portecv/medium/MediumPorteCV";
import { publicToMedium } from "@/components/portecv/medium/mappers";

/**
 * Page publique d'un PorteCV Medium.
 * Le rendu est délégué à <MediumPorteCV />, le même composant que l'aperçu du wizard,
 * pour que le PorteCV publié soit identique à ce que l'étudiant voit pendant la création.
 */
const PorteCVMediumView = ({ data }: { data: any }) => <MediumPorteCV data={publicToMedium(data)} />;

export default PorteCVMediumView;
