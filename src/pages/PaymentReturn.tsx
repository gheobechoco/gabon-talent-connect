/**
 * Adresses de retour enregistrées chez PVit :
 *   /paiement/retour  → succès (accepte aussi ?echec=1 ou ?status=FAILED)
 *   /paiement/echec   → échec (adresse sans paramètre, au cas où PVit refuse les « ? »)
 * PVit ne renvoie pas l'identifiant de la commande : on reprend celle mémorisée avant le départ
 * (lastPvitOrder) et on ouvre sa page de paiement, qui vérifie le statut auprès du serveur.
 */
import { Navigate, useSearchParams } from "react-router-dom";
import { lastPvitOrder } from "@/lib/payments";

const PaymentReturn = ({ failed: failedRoute = false }: { failed?: boolean }) => {
  const [params] = useSearchParams();
  const orderId = lastPvitOrder();
  if (!orderId) return <Navigate to="/facturation" replace />;
  const failed = failedRoute || params.get("echec") === "1" || params.get("status")?.toUpperCase() === "FAILED";
  return <Navigate to={`/paiement/${orderId}?retour=pvit${failed ? "&echec=1" : ""}`} replace />;
};

export default PaymentReturn;
