"use client";

const ACCENT_FALLBACK = "#0f172a";

const TEMPLATE_ALIASES = {
  "photo-split": "photo-split",
  photo_split: "photo-split",
  "banner-executive": "banner-executive",
  executive: "banner-executive",
  "executive-banner": "banner-executive",
  "sidebar-timeline": "sidebar-timeline",
  sidebar: "sidebar-timeline",
  classic: "classic",
  "classic-ats": "classic",
  minimal: "minimal",
  "minimal-ats": "minimal",
};

const normalizeTemplate = (val) => {
  const key = String(val || "").trim().toLowerCase();
  return TEMPLATE_ALIASES[key] || "minimal";
};

const normalizeAccent = (val) => {
  const trimmed = String(val || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed : ACCENT_FALLBACK;
};

const toExternalHref = (url = "") => {
  const trimmed = String(url || "").trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
};

const toCleanLabel = (url = "") =>
  String(url || "")
    .trim()
    .replace(/^https?:\/\//i, "");

const isValidPhoneHref = (val = "") => {
  const digits = String(val || "").replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
};

function ExternalLink({ href, label, className = "" }) {
  const normalized = toExternalHref(href);
  if (!normalized) return null;

  return (
    <a
      href={normalized}
      target="_blank"
      rel="noopener noreferrer"
      className={`min-w-0 max-w-full break-all underline underline-offset-2 hover:opacity-75 print:no-underline ${className}`}
      style={{ overflowWrap: "anywhere" }}
    >
      {label || toCleanLabel(normalized)}
    </a>
  );
}

function ContactLinks({
  personalInfo,
  centered = false,
  light = false,
  stacked = false,
}) {
  const items = [
    personalInfo?.email ? (
      <a
        key="email"
        href={`mailto:${String(personalInfo.email).trim()}`}
        className="min-w-0 max-w-full break-all underline underline-offset-2 hover:opacity-75 print:no-underline"
        style={{ overflowWrap: "anywhere" }}
      >
        {personalInfo.email}
      </a>
    ) : null,
    personalInfo?.phone ? (
      isValidPhoneHref(personalInfo.phone) ? (
        <a
          key="phone"
          href={`tel:${String(personalInfo.phone).trim().replace(/[^\d+]/g, "")}`}
          className="min-w-0 break-words hover:underline print:no-underline"
        >
          {personalInfo.phone}
        </a>
      ) : (
        <span key="phone" className="min-w-0 break-words">
          {personalInfo.phone}
        </span>
      )
    ) : null,
    personalInfo?.location ? (
      <span key="location" className="min-w-0 break-words">
        {personalInfo.location}
      </span>
    ) : null,
    personalInfo?.linkedin ? (
      <ExternalLink
        key="linkedin"
        href={personalInfo.linkedin}
        label="LinkedIn"
      />
    ) : null,
    personalInfo?.github ? (
      <ExternalLink key="github" href={personalInfo.github} label="GitHub" />
    ) : null,
    personalInfo?.portfolio ? (
      <ExternalLink
        key="portfolio"
        href={personalInfo.portfolio}
        label="Portfolio"
      />
    ) : null,
  ].filter(Boolean);

  if (!items.length) return null;

  return (
    <div
      className={`min-w-0 text-xs mt-2 ${
        stacked
          ? "flex flex-col items-start gap-1.5"
          : `flex flex-wrap gap-x-3 gap-y-1 ${centered ? "justify-center" : ""}`
      } ${light ? "text-slate-200" : "text-slate-600"}`}
    >
      {items}
    </div>
  );
}

function SectionsList({
  resume,
  accent = ACCENT_FALLBACK,
  headingClass = "text-xs font-bold uppercase tracking-widest border-b pb-1 mb-2",
  skillMode = "chips",
  useTimeline = false,
}) {
  const {
    personalInfo = {},
    experience = [],
    education = [],
    projects = [],
    skills = [],
    certifications = [],
    languages = [],
    hobbies = [],
  } = resume || {};

  const headingStyle = { color: accent, borderColor: accent };

  return (
    <div className="min-w-0">
      {personalInfo.summary && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Summary
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line break-words">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {experience.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Experience
          </h2>
          <div
            className={
              useTimeline
                ? "space-y-4 border-l-2 ml-1.5 pl-4"
                : "space-y-3.5"
            }
            style={useTimeline ? { borderColor: accent } : undefined}
          >
            {experience.map((exp, idx) => (
              <div key={exp._id || idx} className="resume-item relative min-w-0">
                {useTimeline && (
                  <span
                    className="h-2.5 w-2.5 rounded-full absolute -left-[21px] top-1.5"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <div className="flex flex-wrap justify-between items-baseline gap-2 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 break-words min-w-0">
                    {exp.position || "Role"}
                    {exp.company && (
                      <span className="font-normal text-slate-600">
                        {" "}
                        — {exp.company}
                      </span>
                    )}
                  </h3>
                  <span className="text-xs text-slate-500 shrink-0">
                    {exp.startDate}
                    {exp.endDate || exp.current
                      ? ` - ${exp.current ? "Present" : exp.endDate}`
                      : ""}
                  </span>
                </div>
                {exp.location && (
                  <p className="text-[11px] text-slate-500 break-words">
                    {exp.location}
                  </p>
                )}
                {exp.description && (
                  <p className="text-xs text-slate-700 mt-1 whitespace-pre-line leading-relaxed break-words">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Education
          </h2>
          <div
            className={
              useTimeline
                ? "space-y-3.5 border-l-2 ml-1.5 pl-4"
                : "space-y-2.5"
            }
            style={useTimeline ? { borderColor: accent } : undefined}
          >
            {education.map((edu, idx) => (
              <div
                key={edu._id || idx}
                className="resume-item relative flex flex-wrap justify-between items-baseline gap-2 min-w-0"
              >
                {useTimeline && (
                  <span
                    className="h-2.5 w-2.5 rounded-full absolute -left-[21px] top-1.5"
                    style={{ backgroundColor: accent }}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold text-slate-900 break-words">
                    {edu.degree || "Degree"}
                    {edu.fieldOfStudy ? ` in ${edu.fieldOfStudy}` : ""}
                  </h3>
                  <p className="text-xs text-slate-600 break-words">
                    {edu.institution}
                    {edu.grade ? ` (${edu.grade})` : ""}
                  </p>
                </div>
                <span className="text-xs text-slate-500 shrink-0">
                  {edu.startDate}
                  {edu.endDate ? ` - ${edu.endDate}` : ""}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {projects.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Projects
          </h2>
          <div className="space-y-3">
            {projects.map((proj, idx) => (
              <div key={proj._id || idx} className="resume-item min-w-0">
                <div className="flex flex-wrap justify-between items-baseline gap-2 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 break-words min-w-0">
                    {proj.name || "Project"}
                  </h3>
                  {proj.techStack && (
                    <span className="text-xs text-slate-500 break-words">
                      {proj.techStack}
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p className="text-xs text-slate-700 mt-0.5 whitespace-pre-line leading-relaxed break-words">
                    {proj.description}
                  </p>
                )}
                {(proj.liveUrl || proj.repoUrl) && (
                  <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 mt-1">
                    {proj.liveUrl && (
                      <ExternalLink href={proj.liveUrl} label="Live Demo" />
                    )}
                    {proj.repoUrl && (
                      <ExternalLink href={proj.repoUrl} label="Repository" />
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {certifications.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Certifications
          </h2>
          <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
            {certifications.map((cert, idx) => (
              <li key={`${cert}-${idx}`} className="break-words">
                {cert}
              </li>
            ))}
          </ul>
        </section>
      )}

      {skills.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Skills
          </h2>
          {skillMode === "bullets" ? (
            <p className="text-xs text-slate-700 break-words">
              {skills.join(" • ")}
            </p>
          ) : skillMode === "comma" ? (
            <p className="text-xs text-slate-800 break-words">
              {skills.join(", ")}
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 min-w-0">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="bg-slate-100 text-slate-800 text-xs px-2.5 py-0.5 rounded-md border border-slate-200 break-words max-w-full print:bg-transparent print:border-slate-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </section>
      )}

      {languages.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Languages
          </h2>
          <p className="text-xs text-slate-700 break-words">
            {languages.join(", ")}
          </p>
        </section>
      )}

      {hobbies.length > 0 && (
        <section className="resume-section mt-5 min-w-0">
          <h2 className={headingClass} style={headingStyle}>
            Hobbies
          </h2>
          <p className="text-xs text-slate-700 break-words">
            {hobbies.join(", ")}
          </p>
        </section>
      )}
    </div>
  );
}

export default function ResumePreview({
  resume = {},
  template = "",
  accentColor = "",
}) {
  const activeTemplate = normalizeTemplate(
    template || resume?.template || "classic"
  );
  const accent = normalizeAccent(accentColor || resume?.accentColor);
  const personalInfo = resume?.personalInfo || {};
  const languages = Array.isArray(resume?.languages) ? resume.languages : [];
  const hobbies = Array.isArray(resume?.hobbies) ? resume.hobbies : [];

  const baseFrame =
    "resume-print-sheet w-full min-w-0 overflow-hidden bg-white text-slate-900 shadow-sm print:shadow-none print:border-none print:rounded-none print:[-webkit-print-color-adjust:exact]";

  const accentVarStyle = { "--resume-accent": accent };

  // 1. Photo Split
  if (activeTemplate === "photo-split") {
    const initial = (personalInfo.fullName || "U").charAt(0).toUpperCase();
    return (
      <div
        data-template="photo-split"
        style={accentVarStyle}
        className={`${baseFrame} font-sans border border-slate-200 rounded-xl p-5 sm:p-8`}
      >
        <header
          className="resume-header flex flex-col sm:flex-row items-start justify-between gap-4 border-b-2 pb-4"
          style={{ borderColor: accent }}
        >
          <div className="min-w-0 flex-1">
            <h1
              className="text-xl sm:text-2xl font-bold tracking-tight break-words"
              style={{ color: accent }}
            >
              {personalInfo.fullName || "Your Name"}
            </h1>
            {personalInfo.roleTitle && (
              <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-0.5 break-words">
                {personalInfo.roleTitle}
              </p>
            )}
            <ContactLinks personalInfo={personalInfo} />
          </div>
          {personalInfo.photoUrl ? (
            <img
              src={personalInfo.photoUrl}
              alt={personalInfo.fullName || "Profile"}
              className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-full object-cover border-2"
              style={{ borderColor: accent }}
            />
          ) : (
            <div
              className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-full text-white flex items-center justify-center text-xl sm:text-2xl font-bold"
              style={{ backgroundColor: accent }}
            >
              {initial}
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 print:grid-cols-12 gap-6 mt-5 min-w-0">
          <div className="md:col-span-7 print:col-span-7 min-w-0">
            <SectionsList
              resume={{
                ...resume,
                skills: [],
                certifications: [],
                languages: [],
                hobbies: [],
              }}
              accent={accent}
              headingClass="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
            />
          </div>
          <div className="md:col-span-5 print:col-span-5 md:border-l print:border-l border-slate-200 md:pl-5 print:pl-5 min-w-0">
            <SectionsList
              resume={{
                ...resume,
                personalInfo: { ...personalInfo, summary: "" },
                experience: [],
                education: [],
                projects: [],
                languages: [],
              }}
              accent={accent}
              headingClass="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
              skillMode="comma"
            />
            {languages.length > 0 && (
              <section className="resume-section mt-5 min-w-0">
                <h2
                  className="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
                  style={{ color: accent }}
                >
                  Languages
                </h2>
                <p className="text-xs text-slate-700 break-words">
                  {languages.join(", ")}
                </p>
              </section>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. Executive Banner
  if (activeTemplate === "banner-executive") {
    return (
      <div
        data-template="executive-banner"
        style={accentVarStyle}
        className={`${baseFrame} font-sans border border-slate-200 rounded-xl`}
      >
        <header
          className="resume-banner text-white px-5 sm:px-8 py-6 min-w-0"
          style={{ backgroundColor: accent }}
        >
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight break-words">
            {personalInfo.fullName || "Your Name"}
          </h1>
          {personalInfo.roleTitle && (
            <p className="text-xs sm:text-sm text-slate-100 mt-1 break-words">
              {personalInfo.roleTitle}
            </p>
          )}
          <ContactLinks personalInfo={personalInfo} light />
        </header>

        <div className="resume-body px-5 sm:px-8 pb-8 pt-2 min-w-0">
          <SectionsList
            resume={resume}
            accent={accent}
            headingClass="text-xs font-bold uppercase tracking-widest border-b-2 pb-1 mb-2"
            skillMode="bullets"
          />
        </div>
      </div>
    );
  }

  // 3. Sidebar Timeline
  if (activeTemplate === "sidebar-timeline") {
    const initial = (personalInfo.fullName || "U").charAt(0).toUpperCase();
    return (
      <div
        data-template="sidebar-timeline"
        style={accentVarStyle}
        className={`${baseFrame} font-sans border border-slate-200 rounded-xl`}
      >
        <div className="resume-grid-2col grid grid-cols-1 md:grid-cols-12 print:grid-cols-12">
          <aside
            className="resume-sidebar md:col-span-4 print:col-span-4 min-w-0 text-white p-5 sm:p-6 space-y-5"
            style={{ backgroundColor: accent }}
          >
            <div className="flex justify-center">
              {personalInfo.photoUrl ? (
                <img
                  src={personalInfo.photoUrl}
                  alt={personalInfo.fullName || "Profile"}
                  className="h-20 w-20 sm:h-24 sm:w-24 rounded-full object-cover border-2 border-white/70"
                />
              ) : (
                <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full bg-black/20 border-2 border-white/70 flex items-center justify-center text-2xl font-bold">
                  {initial}
                </div>
              )}
            </div>

            {personalInfo.summary && (
              <section className="resume-section min-w-0">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/90 border-b border-white/25 pb-1 mb-2">
                  About Me
                </h2>
                <p className="text-xs text-white/90 leading-relaxed break-words">
                  {personalInfo.summary}
                </p>
              </section>
            )}

            <section className="resume-section min-w-0">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/90 border-b border-white/25 pb-1 mb-2">
                Links &amp; Contact
              </h2>
              <ContactLinks personalInfo={personalInfo} light stacked />
            </section>

            {languages.length > 0 && (
              <section className="resume-section min-w-0">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/90 border-b border-white/25 pb-1 mb-2">
                  Languages
                </h2>
                <ul className="text-xs text-white/90 space-y-1">
                  {languages.map((lang, idx) => (
                    <li key={`${lang}-${idx}`} className="break-words">
                      {lang}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hobbies.length > 0 && (
              <section className="resume-section min-w-0">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-white/90 border-b border-white/25 pb-1 mb-2">
                  Hobbies
                </h2>
                <ul className="list-disc list-inside text-xs text-white/90 space-y-1">
                  {hobbies.map((hobby, idx) => (
                    <li key={`${hobby}-${idx}`} className="break-words">
                      {hobby}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          <main className="resume-main-col md:col-span-8 print:col-span-8 min-w-0 p-5 sm:p-8">
            <header className="resume-header border-b border-slate-200 pb-4 min-w-0">
              <h1
                className="text-xl sm:text-2xl font-bold uppercase tracking-tight break-words"
                style={{ color: accent }}
              >
                {personalInfo.fullName || "Your Name"}
              </h1>
              {personalInfo.roleTitle && (
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1 break-words">
                  {personalInfo.roleTitle}
                </p>
              )}
            </header>

            <SectionsList
              resume={{
                ...resume,
                personalInfo: { ...personalInfo, summary: "" },
                languages: [],
                hobbies: [],
              }}
              accent={accent}
              headingClass="text-xs font-bold uppercase tracking-widest border-b border-slate-200 pb-1 mb-2"
              useTimeline
            />
          </main>
        </div>
      </div>
    );
  }

  // 4. Classic ATS
  if (activeTemplate === "classic") {
    return (
      <div
        data-template="classic"
        style={accentVarStyle}
        className={`${baseFrame} font-serif border border-slate-300 rounded-none p-5 sm:p-9`}
      >
        <header
          className="resume-header text-center border-b-2 pb-4 min-w-0"
          style={{ borderColor: accent }}
        >
          <h1
            className="text-xl sm:text-2xl font-bold tracking-wide break-words"
            style={{ color: accent }}
          >
            {personalInfo.fullName || "Your Name"}
          </h1>
          {personalInfo.roleTitle && (
            <p className="text-xs text-slate-600 mt-1 break-words">
              {personalInfo.roleTitle}
            </p>
          )}
          <ContactLinks personalInfo={personalInfo} centered />
        </header>

        <SectionsList
          resume={resume}
          accent={accent}
          headingClass="text-xs font-bold uppercase tracking-widest border-b border-slate-300 pb-1 mb-2"
          skillMode="comma"
        />
      </div>
    );
  }

  // 5. Minimal ATS (default fallback)
  return (
    <div
      data-template="minimal"
      style={accentVarStyle}
      className={`${baseFrame} font-sans border border-slate-200 rounded-xl p-5 sm:p-8`}
    >
      <header className="resume-header border-b border-slate-200 pb-4 min-w-0">
        <h1
          className="text-xl sm:text-2xl font-normal tracking-tight break-words"
          style={{ color: accent }}
        >
          {personalInfo.fullName || "Your Name"}
        </h1>
        {personalInfo.roleTitle && (
          <p className="text-xs text-slate-500 mt-1 break-words">
            {personalInfo.roleTitle}
          </p>
        )}
        <ContactLinks personalInfo={personalInfo} />
      </header>

      <SectionsList
        resume={resume}
        accent={accent}
        headingClass="text-[11px] font-semibold uppercase tracking-widest mb-2"
        skillMode="bullets"
      />
    </div>
  );
}