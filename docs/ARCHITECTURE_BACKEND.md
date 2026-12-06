# Architecture backend PorteCV

Tout le backend tourne sur **Supabase**. Il n'y a pas de serveur à maintenir :

| Brique | Rôle chez PorteCV |
|---|---|
| **Postgres** | Toutes les données. Les règles métier sont dans la base : RLS, fonctions SQL, triggers. |
| **Auth** | Comptes e-mail + mot de passe, Google, 2FA (TOTP). |
| **Storage** | Photos et médias PorteCV, documents d'entreprise (privés), QR codes. |
| **Edge Functions** (Deno) | Ce qui parle à l'extérieur : Mobile Money, e-mails, WhatsApp, IA. |
| **pg_cron + pg_net** | Tâches planifiées : expiration des offres, alertes emploi. |

Le front (Vite + React, sur Vercel) parle directement à Supabase avec la **clé publique (anon)**.
Ce n'est pas un risque, **à condition que chaque table ait sa RLS**. C'est elle qui protège les données, pas l'interface.

```
Navigateur ──(clé anon + jeton utilisateur)──► Supabase REST / RPC ──► Postgres (RLS)
     │                                                │
     └──► Edge Functions (jeton utilisateur) ─────────┤──► Airtel Money / Moov Money
                                                      ├──► Resend (e-mail)
pg_cron ──(clé service)──► Edge Functions ────────────┴──► WhatsApp Cloud API
```

---

## 1. Les données et leurs liens

### Schéma (Mermaid, lisible directement sur GitHub)

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : "1 profil"
  AUTH_USERS ||--o{ USER_ROLES : "student | recruiter | school"
  AUTH_USERS ||--o| STUDENTS : "si étudiant"
  AUTH_USERS ||--o{ COMPANY_RECRUITERS : "si recruteur"
  AUTH_USERS ||--o{ SCHOOL_ADMINS : "si école"
  AUTH_USERS ||--o| PLATFORM_ADMINS : "équipe PorteCV"
  AUTH_USERS ||--o{ NOTIFICATIONS : reçoit
  AUTH_USERS ||--o{ JOB_ALERTS : "alertes e-mail / WhatsApp"
  AUTH_USERS ||--o{ ORDERS : passe
  AUTH_USERS ||--o{ CART_ITEMS : panier

  SCHOOLS ||--o{ STUDENTS : forme
  SCHOOLS ||--o{ SCHOOL_ADMINS : "gérée par"
  SCHOOLS ||--o{ CERTIFICATIONS : valide

  STUDENTS ||--o{ PORTECV : possède
  STUDENTS ||--o{ CERTIFICATIONS : demande
  STUDENTS ||--o{ JOB_APPLICATIONS : postule

  PORTECV ||--o{ PORTECV_EDUCATION : ""
  PORTECV ||--o{ PORTECV_EXPERIENCE : ""
  PORTECV ||--o{ PORTECV_SKILLS : ""
  PORTECV ||--o{ PORTECV_LANGUAGES : ""
  PORTECV ||--o{ PORTECV_PROJECTS : ""
  PORTECV ||--o{ SKILL_PROOFS : "preuves"
  PORTECV ||--o| QR_CODES : "(ancien, facultatif)"
  CERTIFICATIONS ||--o{ CERTIFICATION_DOCUMENTS : justificatifs

  COMPANIES ||--o{ COMPANY_RECRUITERS : emploie
  COMPANIES ||--o{ JOB_POSTINGS : publie
  JOB_POSTINGS ||--o{ JOB_APPLICATIONS : reçoit
  PORTECV ||--o{ JOB_APPLICATIONS : "joint à"
  JOB_APPLICATIONS ||--o{ APPLICATION_EVENTS : "historique des étapes"

  PRICE_CATALOG ||--o{ ORDER_ITEMS : "prix serveur"
  ORDERS ||--o{ ORDER_ITEMS : contient
  AUTH_USERS ||--o{ CV_UNLOCKS : "crédits CVthèque utilisés"
  PORTECV ||--o{ CV_UNLOCKS : "débloqué par"
  COMPANIES ||--o{ TEAM_INVITATIONS : invite
  SCHOOLS ||--o{ TEAM_INVITATIONS : invite
```

### Les tables par domaine

| Domaine | Tables | Qui lit / écrit (RLS) |
|---|---|---|
| **Comptes** | `profiles`, `user_roles`, `user_preferences`, `notifications`, `account_deletion_requests`, `platform_admins` | Chacun ses lignes. Le rôle est attribué par trigger à l'inscription. `platform_admins` n'est modifiable qu'en SQL. |
| **Écoles** | `schools`, `school_admins`, `certifications`, `certification_documents` | L'école valide les certifications de *ses* étudiants. L'étudiant voit les siennes. |
| **Étudiants / PorteCV** | `students`, `portecv`, `portecv_*` (5 tables), `skill_proofs`, `testimonies`, `testimony_requests` | Le propriétaire écrit. Tout le monde lit un PorteCV **publié** (`is_public`). Le contenu riche est dans `portecv.content` (JSON). |
| **Recrutement** | `companies`, `company_recruiters`, `job_postings`, `job_applications`, `application_events`, `job_alerts` | Le recruteur gère les offres de son entreprise et change les étapes **uniquement via `set_application_status`**. Le candidat ne peut que confirmer un entretien ou retirer sa candidature (`update_my_application`). |
| **Paiement** | `price_catalog`, `cart_items`, `orders`, `order_items`, `cv_unlocks` | Les prix viennent **toujours** de `price_catalog` côté serveur (`create_order*`). `orders.status = paid` n'est posé que par la fonction `mobile-money` (clé service). |
| **Équipe** | `team_invitations` | Admins de l'entreprise ou de l'école. |

### Fonctions SQL (RPC) appelées par l'application

| Fonction | Appelée par | Effet |
|---|---|---|
| `create_order`, `create_order_from_cart`, `cancel_my_order` | Checkout, Facturation | Crée la commande avec les prix serveur, ou l'annule tant qu'elle est en attente. |
| `my_credits`, `unlock_cv` | CVthèque | Solde de crédits ; déblocage d'un profil complet (décompte serveur). |
| `set_application_status` | `/recruiter/applications` | Étape suivante + journal + notification au candidat. |
| `update_my_application` | `/dashboard/applications` | Confirmer un entretien, retirer sa candidature. |
| `match_profiles_for_job` | Onglet « Meilleurs profils » | Top 10 PorteCV publics par compétences : 70 % compétences, 20 % certification école, 10 % complétude. |
| `job_public_stats` | `/jobs`, détail d'une offre | Nombre de candidats, dernière activité du recruteur, entreprise vérifiée (public). |
| `job_market_barometer` | `/barometre` | Agrégats publics ; les groupes de moins de 3 offres sont masqués. |

### Notifications (triggers, migration `20261205090000_notifications.sql`)

Créées uniquement côté serveur par `push_notification` (non appelable depuis le navigateur), qui respecte la préférence « Appli » de `profiles.notification_preferences`. Chaque utilisateur lit, marque comme lues et supprime ses propres notifications. Page : `/notifications`.

| Événement | Destinataire | Type |
|---|---|---|
| Nouvelle demande de certification | Admins de l'école | `certification_request` |
| Certification validée ou refusée | Étudiant | `certification_approved` / `certification_rejected` |
| PorteCV passé en « certified » | Étudiant | `certification_approved` |
| Un recruteur débloque le PorteCV (CVthèque) | Étudiant (recruteur anonyme) | `recruiter_view` |
| Nouvelle candidature sur une offre | Recruteurs de l'entreprise | `application_received` |
| Changement de statut de candidature (`set_application_status`) | Étudiant | `application_status` |
| `request_company_verification`, `review_company_verification`, `pending_company_verifications` | `/recruiter/entreprise`, `/admin/verifications` | Badge « Entreprise vérifiée » via RCCM et NIF. |
| `choose_initial_role` | Retour d'une inscription Google | Passe un compte tout neuf d'« étudiant » au rôle choisi (recruteur / école). |
| `accept_team_invitations`, `my_team_members`, `update_team_member` | `/equipe` | Gestion d'équipe. |

### Triggers importants

| Trigger | Rôle |
|---|---|
| `handle_new_user`, `handle_new_user_role` | Créent le profil et le rôle à l'inscription. Les noms Google sont pris en charge. |
| `enforce_job_quality` | Une offre active doit avoir un salaire (> 0, max ≥ min). Expiration par défaut à 60 jours. |
| `enforce_job_plan` | Applique les droits du forfait recruteur. |
| `log_application_status` | Écrit chaque changement d'étape dans `application_events`. |
| `protect_company_verification` | Seule l'équipe PorteCV peut accorder le badge. Modifier le RCCM ou le NIF relance la vérification. |

### Stockage

| Bucket | Public ? | Contenu |
|---|---|---|
| `portecv-media` | oui | Photos, vidéos, images des PorteCV, rangées par utilisateur. |
| `company-documents` | **non** | Justificatifs RCCM / NIF, dans `{company_id}/…`. Lus par le recruteur et l'équipe PorteCV (liens signés de 5 min). |
| `qrcodes` | oui | Ancien système. Les QR codes sont désormais générés dans le navigateur, ce bucket peut rester vide. |

### Edge Functions et secrets

| Fonction | Déclencheur | Secrets |
|---|---|---|
| `mobile-money` | Checkout (paiement), puis rappel de l'opérateur (webhook) | `AIRTEL_CLIENT_ID`, `AIRTEL_CLIENT_SECRET`, `AIRTEL_API_URL`, `MOBICASH_API_URL`, `MOBICASH_API_KEY` (voir l'en-tête du fichier), `SITE_URL` |
| `notify` | App : nouvelle candidature, changement d'étape, certification ; interne : paiement confirmé | `RESEND_API_KEY`, `MAIL_FROM`, `SITE_URL` |
| `job-alerts` | pg_cron, chaque jour | `RESEND_API_KEY`, `MAIL_FROM`, `SITE_URL`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TEMPLATE` |
| `transcribe-video` | Constructeur PorteCV | clé du service de transcription |
| `seed-demo-users` | Manuel (démo) | — |
| `generate-qr` | **Plus utilisée** par le front | — |

`SUPABASE_URL`, `SUPABASE_ANON_KEY` et `SUPABASE_SERVICE_ROLE_KEY` sont injectés automatiquement.

---

## 2. Mise en production, étape par étape

> ⚠️ Le fichier `.env` est suivi par git. Retirez-le du dépôt (`git rm --cached .env`, puis ajoutez `.env` au `.gitignore`). Si une clé **service_role** ou un secret de paiement y figure, régénérez-le.

1. **Appliquer les migrations dans l'ordre.** Avec la CLI : `supabase db push`. Sinon, collez chaque fichier dans le SQL Editor :
   1. tout l'historique jusqu'à `20260508124150_…` (déjà en production) ;
   2. `20261203120000_team_settings_billing.sql` ;
   3. `20261203140000_content_payments_credits_mfa.sql` ;
   4. `20261204090000_trust_tracking_matching.sql` ;
   5. `20261204100000_oauth_signup.sql` ;
   6. `20261205090000_notifications.sql` (à appliquer **avant** de déployer le front correspondant : le navigateur ne crée plus lui-même les notifications de certification) ;
   7. `20261206090000_manual_payments.sql` (paiement par transfert vérifié : `submit_payment_proof`, `pending_manual_payments`, `review_manual_payment` ; annonces illimitées valables 12 mois). Puis ajoutez au moins un administrateur : `INSERT INTO platform_admins (user_id) SELECT id FROM auth.users WHERE email = '…';`. Les paiements à vérifier sont sur `/admin/paiements`.
   8. `20261207090000_market_fit.sql` (recommandations de l'étude de marché : nouveaux prix et packs de profils certifiés, paiement sur facture, numéro PNPE, effectif salarié, vérification publique `public_verification`, conventions de stage à trois signataires `internship_agreements`, registre `company_registry`, rapport d'insertion `school_insertion_report`).
   9. `20261208090000_favorites_pvit.sql` (profils favoris des recruteurs `recruiter_favorites` et leur état `my_favorites_status`, colonne `orders.payment_provider` pour le paiement par lien PVit ; fonction `supabase/functions/pvit`, voir `docs/ANALYSE_FAVORIS_PACKS_PVIT.md`).
2. **Régénérer les types TypeScript :**
   `npx supabase gen types typescript --project-id jcqcfclbrqcgsspphiov > src/integrations/supabase/types.ts`
   (ensuite, `db` dans `src/lib/db.ts` pourra être remplacé progressivement par le client typé).
3. **Déployer les fonctions :**
   `supabase functions deploy mobile-money notify job-alerts`
4. **Secrets :** `supabase secrets set RESEND_API_KEY=… MAIL_FROM="PorteCV <notifications@portecv.ga>" SITE_URL=https://portecv.ga`
5. **Se déclarer administrateur** (SQL Editor) :
   `INSERT INTO platform_admins (user_id) SELECT id FROM auth.users WHERE email = 'votre@adresse';`
6. **Tâches planifiées** (Database → Extensions : activer `pg_cron` et `pg_net`) :
   - `select cron.schedule('expire-jobs', '0 2 * * *', 'select public.expire_stale_jobs()');`
   - alertes emploi : voir l'en-tête de `supabase/functions/job-alerts/index.ts`.
7. **Webhooks Mobile Money :** déclarer `https://jcqcfclbrqcgsspphiov.supabase.co/functions/v1/mobile-money` comme URL de rappel chez Airtel Money et chez Moov Money.
8. **Variables Vercel :** `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SITE_URL=https://portecv.ga`.

---

## 3. Inscription avec Google : comment la faire fonctionner

Le code est prêt :
- bouton « Continuer avec Google » ;
- rôle choisi conservé pendant la redirection ;
- noms Google récupérés.

Il reste la configuration, à faire une fois :

1. **Google Cloud Console** (console.cloud.google.com) :
   1. Créer un projet « PorteCV ».
   2. Ouvrir *APIs & Services → OAuth consent screen* :
      - type **External** ;
      - nom « PorteCV », logo, e-mail d'assistance ;
      - domaine autorisé `portecv.ga` (et `supabase.co`) ;
      - liens vers les CGU et la politique de confidentialité ;
      - scopes `email`, `profile`, `openid`.
   3. **Publier** l'application (« In production »). Sinon, seuls les comptes de test déclarés peuvent se connecter : c'est la cause n° 1 du message « accès bloqué ».
   4. Ouvrir *Credentials → Create credentials → OAuth client ID → Web application* :
      - **Authorized JavaScript origins** : `https://portecv.ga`, `http://localhost:8080` ;
      - **Authorized redirect URIs** : `https://jcqcfclbrqcgsspphiov.supabase.co/auth/v1/callback` (exactement celle-ci, c'est Supabase qui reçoit Google).
2. **Supabase**, *Authentication → Providers → Google* : activer, puis coller le **Client ID** et le **Client Secret**.
3. **Supabase**, *Authentication → URL Configuration* :
   - **Site URL** : `https://portecv.ga` ;
   - **Redirect URLs** : `https://portecv.ga/**`, `https://*.vercel.app/**` (prévisualisations), `http://localhost:8080/**`.

   Le code redirige vers `/auth` sur l'origine courante. Si cette origine n'est pas dans la liste, Supabase renvoie vers la Site URL et l'utilisateur semble « déconnecté ».
4. Appliquer la migration `20261204100000_oauth_signup.sql`. Sans elle, un recruteur inscrit avec Google reste « étudiant ».
5. **Tester** dans une fenêtre privée :
   - inscription recruteur avec Google → arrivée sur `/bienvenue` côté recruteur ;
   - connexion d'un compte existant → tableau de bord.

**Diagnostic rapide :**

| Symptôme | Cause probable |
|---|---|
| `redirect_uri_mismatch` | L'URI de l'étape 1.4 n'est pas exactement celle de Supabase. |
| « Unsupported provider » | Google n'est pas activé dans Supabase (étape 2). |
| « Accès bloqué : cette appli n'a pas été validée » | L'écran de consentement est encore en mode test (étape 1.3). |
| Retour sur la page d'accueil sans session | Origine absente des Redirect URLs (étape 3). |
| Recruteur devenu étudiant | Migration de l'étape 4 non appliquée, ou inscription faite via « Se connecter » au lieu de « S'inscrire ». |

Les journaux sont dans Supabase → *Logs → Auth*.

---

## 4. Visualiser et explorer la base

| Outil | Pour quoi | Comment |
|---|---|---|
| **Supabase Studio → Database → Schema Visualizer** | Voir toutes les tables et leurs liens, à jour | Intégré, rien à installer. Le plus simple au quotidien. |
| **Supabase Studio → Table Editor / SQL Editor** | Lire et modifier les données, lancer des requêtes | Intégré. |
| **Supabase Studio → Authentication → Policies** | Vérifier la RLS de chaque table | Intégré. À relire après chaque migration. |
| **Supabase → Advisors (Security / Performance)** | Tables sans RLS, index manquants, fonctions non sécurisées | Intégré. À lancer avant chaque mise en production. |
| **Le schéma Mermaid ci-dessus** | Vue métier simplifiée, versionnée avec le code | S'affiche sur GitHub et dans VS Code (extension « Markdown Preview Mermaid »). |
| **dbdiagram.io** ou **DrawSQL** | Beau diagramme à partager (investisseurs, écoles) | Exporter le schéma : `supabase db dump --schema public -f schema.sql`, puis l'importer (format PostgreSQL). |
| **DBeaver** (gratuit) | Client SQL de bureau, diagramme ER automatique | Connexion avec la chaîne « Session pooler » de *Project Settings → Database*. |
| **`supabase gen types`** | Types TS à jour : le compilateur signale les colonnes inexistantes | Voir l'étape 2 de la mise en production. |
| **Metabase** ou **Supabase Reports** | Tableaux de bord d'activité (inscriptions, paiements, offres) | Metabase en Docker, connecté en lecture seule. |
