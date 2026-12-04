import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export type AppNotification = {
  id: string;
  type: string;
  content: string;
  link: string | null;
  read: boolean | null;
  created_at: string | null;
};

/**
 * Notifications de l'utilisateur connecté : liste, nombre de non lues, temps réel,
 * marquage « lu » et suppression. Partagé par la cloche, la page /notifications
 * et les cartes des tableaux de bord.
 */
export const useNotifications = (limit = 20) => {
  const { user } = useAuth();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const refresh = useCallback(async () => {
    if (!user) return;
    const [list, count] = await Promise.all([
      supabase.from("notifications").select("id, type, content, link, read, created_at")
        .eq("user_id", user.id).order("created_at", { ascending: false }).limit(limit),
      supabase.from("notifications").select("id", { count: "exact", head: true })
        .eq("user_id", user.id).or("read.is.null,read.eq.false"),
    ]);
    setError(Boolean(list.error));
    if (!list.error) setItems((list.data as AppNotification[]) ?? []);
    if (!count.error) setUnread(count.count ?? 0);
    setLoading(false);
  }, [user, limit]);

  useEffect(() => {
    if (!user) {
      setItems([]);
      setUnread(0);
      setLoading(false);
      return;
    }
    setLoading(true);
    refresh();
    // Un canal par instance : la cloche et la page peuvent être montées en même temps
    const channel = supabase
      .channel(`notifications-${user.id}-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${user.id}` }, () => { refresh(); })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, refresh]);

  const markRead = useCallback(async (id: string) => {
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
    const { error: e } = await supabase.from("notifications").update({ read: true }).eq("id", id);
    if (e) refresh();
    return !e;
  }, [refresh]);

  const markAllRead = useCallback(async () => {
    if (!user) return false;
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    setUnread(0);
    const { error: e } = await supabase.from("notifications").update({ read: true })
      .eq("user_id", user.id).or("read.is.null,read.eq.false");
    if (e) refresh();
    return !e;
  }, [user, refresh]);

  const remove = useCallback(async (id: string) => {
    const wasUnread = items.find((n) => n.id === id && !n.read);
    setItems((prev) => prev.filter((n) => n.id !== id));
    if (wasUnread) setUnread((u) => Math.max(0, u - 1));
    const { error: e } = await supabase.from("notifications").delete().eq("id", id);
    if (e) refresh();
    return !e;
  }, [items, refresh]);

  return { items, unread, loading, error, refresh, markRead, markAllRead, remove };
};
