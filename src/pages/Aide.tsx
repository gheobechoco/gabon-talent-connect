/** /aide : centre d'aide ; /aide/:slug : un guide. */
import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, HelpCircle, Lightbulb, MessageCircle, Newspaper, Search } from "lucide-react";
import PageShell from "@/components/layout/PageShell";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { HELP_ARTICLES, HELP_CATEGORIES, HelpCategory } from "@/data/helpArticles";

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

const ExtraResources = () => (
  <section className="mt-16 grid gap-4 md:grid-cols-3">
    {[
      { icon: HelpCircle, title: "Questions fréquentes", text: "Les réponses courtes aux questions les plus posées.", to: "/faq" },
      { icon: Newspaper, title: "Actualités", text: "Nouveautés de la plateforme et conseils emploi.", to: "/news" },
      { icon: MessageCircle, title: "Nous contacter", text: "Une question sans réponse ? Écrivez-nous.", to: "/contact" },
    ].map((r) => (
      <Link key={r.to} to={r.to} className="group rounded-2xl border bg-card p-6 transition hover:shadow-md">
        <r.icon className="h-6 w-6 text-primary" />
        <p className="mt-3 font-semibold">{r.title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
      </Link>
    ))}
  </section>
);

export const Aide = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<HelpCategory | "all">("all");

  const results = useMemo(() => {
    const q = normalize(query.trim());
    return HELP_ARTICLES.filter((a) => (category === "all" || a.category === category) &&
      (!q || normalize([a.title, a.summary, ...a.steps].join(" ")).includes(q)));
  }, [query, category]);

  return (
    <PageShell
      docTitle="Centre d'aide"
      eyebrow="Centre d'aide"
      title="Comment pouvons-nous vous aider ?"
      subtitle="Des guides pas à pas pour les étudiants, les recruteurs et les écoles."
    >
      <div className="relative mx-auto -mt-4 mb-10 max-w-2xl">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher : certification, mot de passe, Airtel Money…"
          className="h-14 rounded-2xl pl-12 text-base"
          aria-label="Rechercher dans le centre d'aide"
        />
      </div>

      <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Catégories">
        <button type="button" role="tab" aria-selected={category === "all"} onClick={() => setCategory("all")}
          className={`rounded-full border px-4 py-2 text-sm font-medium ${category === "all" ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}>Tout</button>
        {(Object.keys(HELP_CATEGORIES) as HelpCategory[]).map((c) => (
          <button key={c} type="button" role="tab" aria-selected={category === c} onClick={() => setCategory(c)}
            className={`rounded-full border px-4 py-2 text-sm font-medium ${category === c ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
            {HELP_CATEGORIES[c].label}
          </button>
        ))}
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center">
          <p className="font-semibold">Aucun guide ne correspond à « {query} »</p>
          <p className="mt-1 text-sm text-muted-foreground">Essayez un autre mot, ou <Link to="/contact" className="text-primary hover:underline">posez-nous la question</Link>.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((a) => (
            <Link key={a.slug} to={`/aide/${a.slug}`} className="group flex gap-4 rounded-2xl border bg-card p-5 transition hover:border-primary hover:shadow-md">
              <BookOpen className="mt-0.5 h-5 w-5 flex-none text-primary" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{HELP_CATEGORIES[a.category].label}</p>
                <p className="mt-1 font-semibold">{a.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{a.summary}</p>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 flex-none text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          ))}
        </div>
      )}

      <ExtraResources />
    </PageShell>
  );
};

export const AideArticle = () => {
  const { slug } = useParams();
  const article = HELP_ARTICLES.find((a) => a.slug === slug);
  if (!article) return <Navigate to="/aide" replace />;
  const related = HELP_ARTICLES.filter((a) => a.category === article.category && a.slug !== article.slug);

  return (
    <PageShell docTitle={article.title} narrow eyebrow={<Link to="/aide" className="inline-flex items-center gap-1 hover:underline"><ArrowLeft className="h-3 w-3" />Centre d'aide · {HELP_CATEGORIES[article.category].label}</Link>} title={article.title} subtitle={article.summary}>
      <ol className="space-y-4">
        {article.steps.map((s, i) => (
          <li key={i} className="flex gap-4 rounded-2xl border bg-card p-5">
            <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">{i + 1}</span>
            <p className="pt-1">{s}</p>
          </li>
        ))}
      </ol>

      {article.tips && (
        <div className="mt-6 rounded-2xl border bg-muted/40 p-5">
          <p className="flex items-center gap-2 font-semibold"><Lightbulb className="h-5 w-5 text-primary" />Astuces</p>
          <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-muted-foreground">{article.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      )}

      {article.links && (
        <div className="mt-8 flex flex-wrap gap-3">
          {article.links.map((l, i) => (
            <Button key={l.to} asChild variant={i === 0 ? "default" : "outline"}><Link to={l.to}>{l.label}</Link></Button>
          ))}
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-xl font-bold">Dans la même rubrique</h2>
          <ul className="mt-4 divide-y rounded-2xl border">
            {related.map((r) => (
              <li key={r.slug}><Link to={`/aide/${r.slug}`} className="flex items-center justify-between p-4 hover:bg-muted/50"><span>{r.title}</span><ArrowRight className="h-4 w-4 text-muted-foreground" /></Link></li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-10 text-sm text-muted-foreground">Ce guide n'a pas répondu à votre question ? <Link to="/contact" className="font-medium text-primary hover:underline">Contactez-nous</Link>.</p>
    </PageShell>
  );
};
