import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PortecvLivePreview from "@/components/PortecvLivePreview";

const PortecvPreview: React.FC = () => {
  const { id } = useParams();
  const { primaryRole, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [record, setRecord] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:4000/api/portecv/${id}`, {
          headers: {
            'x-user-role': primaryRole || 'anonymous',
            'x-user-id': profile?.id || ''
          }
        });

        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load');
        setRecord(json.record || null);
      } catch (err: any) {
        setError(err.message || 'Erreur');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, primaryRole, profile]);

  if (loading) return <div className="p-8">Chargement...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!record) return <div className="p-8">Aucun Portecv trouvé.</div>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-4">Aperçu du PorteCV</h1>
      <div className="border rounded p-6">
        <PortecvLivePreview data={record} />
        <p className="text-xs text-muted-foreground mt-4">Créé le: {new Date(record.created_at).toLocaleString()}</p>
      </div>
    </div>
  );
};

export default PortecvPreview;
