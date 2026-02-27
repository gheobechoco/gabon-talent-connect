import React from "react";
import { Play, Download, FileText, Calendar, CheckCircle2 } from "lucide-react";
import { PortfolioData } from "@/types/portfolio";

type Props = {
  data: PortfolioData | null | undefined;
  view?: "mobile" | "desktop";
};

const YoutubeEmbed: React.FC<{ url?: string }> = ({ url }) => {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu.be\/)([A-Za-z0-9_-]{6,})/);
  const id = match ? match[1] : null;
  const src = id ? `https://www.youtube.com/embed/${id}` : undefined;
  return (
    <div className="rounded-lg overflow-hidden shadow-sm bg-gradient-to-r from-pink-50 to-pink-100">
      {src ? (
        <div className="relative pb-[56.25%]">
          <iframe
            title="video"
            src={src}
            className="absolute inset-0 w-full h-full"
            frameBorder={0}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="p-6 text-center">
          <a href={url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded shadow">
            <Play className="w-5 h-5" /> Ouvrir la vidéo
          </a>
        </div>
      )}
    </div>
  );
};

const PortecvLivePreview: React.FC<Props> = ({ data, view = "mobile" }) => {
  if (!data) {
    return (
      <div className="p-4 text-sm text-gray-600 bg-gray-50 rounded">Remplissez le formulaire pour voir votre prévisualisation.</div>
    );
  }

  const hero = data.hero || ({} as any);
  const video = data.video || ({} as any);
  let experiences: any[] = data.experiences || [];
  let documents: any[] = data.documents || [];
  let languages: any[] = data.languages || [];
  const appointment = data.appointment || ({} as any);
  const footer = data.footer || ({} as any);

  const mobileWidth = view === "mobile" ? "max-w-sm" : "w-full";

  return (
    <div className={`${mobileWidth} mx-auto`}>
      {/* Hero header */}
      <div className="rounded-xl overflow-hidden shadow-lg mb-4" style={{ background: 'linear-gradient(180deg,#0f172a,#1e293b)' }}>
        <div className="p-6 text-white">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <div className="text-3xl md:text-4xl font-extrabold leading-tight">{hero.name || 'Votre Nom'}</div>
              {hero.tagline && <div className="mt-3 text-sm text-slate-200">{hero.tagline}</div>}
              <div className="mt-3 text-sm text-slate-300">
                {hero.roles && hero.roles.length > 0 && <span className="mr-3">{hero.roles.join(' • ')}</span>}
                {hero.searchTypes && hero.searchTypes.length > 0 && <span>{hero.searchTypes.join(' • ')}</span>}
              </div>
            </div>

            <div className="w-28 h-28 rounded-lg bg-white/10 flex items-center justify-center overflow-hidden">
              {hero.photo ? (
                <img src={hero.photo} alt={hero.name} className="w-full h-full object-cover" />
              ) : (
                <div className="text-white/80">👤</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Cover card with stats (projects / skills) */}
      <div className="bg-white rounded-xl shadow-sm mb-4 p-3">
        <div className="rounded-lg overflow-hidden bg-gradient-to-b from-slate-800 to-slate-700 text-white p-4 relative">
          <div className="absolute right-3 top-3 bg-white text-slate-800 rounded-full px-3 py-1 text-xs font-semibold">{hero.projectsCount || 0}+ Projets</div>
          <div className="absolute left-3 bottom-3 bg-rose-500 text-white rounded-full px-3 py-1 text-xs font-semibold">{hero.skillsCount || 0}+ Compétences</div>
          <div className="h-40 flex items-center justify-center">
            {hero.photo ? (
              <img src={hero.photo} alt={hero.name} className="object-cover w-full h-full rounded" />
            ) : (
              <div className="text-white/70">Image de couverture</div>
            )}
          </div>
        </div>
      </div>

      {/* Video section */}
      {video && (video.url || video.title) && (
        <div className="bg-white rounded-xl shadow-sm mb-4 p-4">
          <h4 className="font-semibold text-lg mb-2">{video.title || 'Ma Présentation en Vidéo'}</h4>
          <p className="text-sm text-gray-500 mb-3">{video.subtitle || 'Découvrez mon parcours et mes ambitions'}</p>
          <YoutubeEmbed url={video.url} />
        </div>
      )}

      {/* Languages */}
      {languages && languages.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm mb-4 p-4">
          <h4 className="font-semibold text-lg mb-3">Mes Compétences Linguistiques</h4>
          <div className="space-y-3">
            {languages.map((langRaw, idx) => {
              const lang = typeof langRaw === 'string' ? { name: langRaw, code: langRaw?.slice(0,2).toUpperCase(), level: 'B1 - Intermédiaire' } : langRaw || {};
              return (
                <div key={idx} className="border rounded p-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{lang.name || lang.code}</div>
                      <div className="text-xs text-gray-500">{lang.level}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {lang.audioUrl && (
                        <audio controls src={lang.audioUrl} className="h-8" />
                      )}
                    </div>
                  </div>
                  {lang.transcript && <p className="text-xs text-gray-600 mt-2">{lang.transcript}</p>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Experiences with images and skill bars */}
      {experiences && experiences.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm mb-4 p-4">
          <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
            💼 Expériences Professionnelles Acquises
          </h4>
          <div className="space-y-4">
            {experiences.map((expRaw, i) => {
              const exp = typeof expRaw === 'string' ? { company: '', position: expRaw, period: '', skills: [], imageUrl: '', result: '' } : expRaw || {};
              
              // normalize skills: if string comma-separated -> convert to array of {name, percentage}
              let skillsNorm: any[] = [];
              if (Array.isArray(exp.skills)) {
                skillsNorm = exp.skills.map((s: any) => typeof s === 'string' ? { name: s.trim(), percentage: 80 } : s);
              } else if (typeof exp.skills === 'string') {
                skillsNorm = exp.skills.split(',').map((s: string) => ({ name: s.trim(), percentage: Math.floor(Math.random() * 20) + 75 })); // Random 75-95%
              }

              return (
                <div key={i} className="border border-gray-200 rounded-lg overflow-hidden hover:border-rose-300 transition-all hover:shadow-md">
                  {/* Image header */}
                  {exp.imageUrl && (
                    <div className="w-full h-32 bg-gray-100 overflow-hidden">
                      <img
                        src={exp.imageUrl}
                        alt={exp.company || exp.position}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  {/* Content */}
                  <div className="p-4 space-y-3">
                    {/* Title & Company */}
                    <div>
                      <div className="font-bold text-base text-gray-900">{exp.company || 'Entreprise'}</div>
                      <div className="text-sm font-medium text-gray-700 italic">{exp.position}</div>
                      <div className="text-xs text-gray-500">{exp.period}</div>
                    </div>

                    {/* Skills with bars */}
                    {skillsNorm && skillsNorm.length > 0 && (
                      <div className="space-y-2">
                        {skillsNorm.map((s: any, j: number) => (
                          <div key={j}>
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-gray-700">{s.name}</span>
                              <span className="text-xs font-bold text-rose-500">{s.percentage}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-rose-500 to-rose-600 rounded-full transition-all duration-700"
                                style={{ width: `${s.percentage}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Result */}
                    {exp.result && (
                      <div className="pt-2 border-t border-gray-200">
                        <p className="text-sm font-semibold text-rose-600">
                          → Résultat : {exp.result}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Documents */}
      {documents && documents.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm mb-4 p-4">
          <h4 className="font-semibold text-lg mb-3">Mes Documents Académiques</h4>
          <div className="space-y-2">
            {documents.map((doc, i) => (
              <div key={i} className="flex items-center justify-between border rounded p-3">
                <div>
                  <div className="font-semibold">{doc.title}</div>
                  <div className="text-xs text-gray-500">{doc.type} • {doc.size}</div>
                </div>
                <div className="flex items-center gap-2">
                  {doc.fileUrl ? (
                    <a href={doc.fileUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-3 py-2 bg-rose-500 text-white rounded">
                      <Download className="w-4 h-4" /> Télécharger
                    </a>
                  ) : (
                    <button className="inline-flex items-center gap-2 px-3 py-2 bg-gray-100 text-gray-700 rounded"><FileText className="w-4 h-4" /> Fichier</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Appointment / Footer */}
      {(appointment.title || appointment.calendlyUrl || footer.email || footer.phone) && (
        <>
          {/* CTA Section - Appointment */}
          {appointment.title && appointment.calendlyUrl && (
            <div className="bg-gradient-to-br from-rose-500 via-rose-500 to-rose-600 rounded-xl shadow-lg mb-4 p-6 text-center text-white relative overflow-hidden">
              {/* Decorative elements */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.05),transparent_50%)]"></div>

              <div className="relative z-10">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full mb-3">
                  <Calendar className="w-4 h-4 text-white" />
                  <span className="text-xs font-medium">Disponible pour entretiens</span>
                </div>

                {/* Title */}
                <h3 className="text-2xl font-bold mb-2">{appointment.title}</h3>

                {/* Subtitle */}
                {appointment.subtitle && (
                  <p className="text-base text-white/90 mb-6">
                    {appointment.subtitle}
                  </p>
                )}

                {/* CTA Button */}
                <a
                  href={appointment.calendlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-rose-600 hover:bg-white/90 rounded-lg font-semibold transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  <Calendar className="w-5 h-5" />
                  Réserver un Appel
                </a>

                {/* Notification email */}
                {appointment.showNotifications && appointment.notificationEmail && (
                  <div className="mt-6 pt-4 border-t border-white/20">
                    <p className="text-sm text-white/90">
                      💌 Notifications envoyées à <strong>{appointment.notificationEmail}</strong>
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Footer Contact Section */}
          {(footer.email || footer.phone || footer.location) && (
            <div className="bg-gray-50 rounded-xl shadow-sm p-4 border border-gray-200">
              {footer.description && (
                <p className="text-sm text-gray-700 mb-4 line-clamp-3">{footer.description}</p>
              )}

              <div className="space-y-2 text-sm text-gray-600">
                {footer.email && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Email:</span>
                    <a href={`mailto:${footer.email}`} className="text-rose-600 hover:underline">
                      {footer.email}
                    </a>
                  </div>
                )}
                {footer.phone && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Tél:</span>
                    <a href={`tel:${footer.phone}`} className="text-rose-600 hover:underline">
                      {footer.phone}
                    </a>
                  </div>
                )}
                {footer.location && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Lieu:</span>
                    <span>{footer.location}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

    </div>
  );
};

export default PortecvLivePreview;