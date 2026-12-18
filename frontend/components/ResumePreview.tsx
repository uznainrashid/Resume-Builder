"use client";

export default function ResumePreview({ resume, template = "modern" }) {
  const { personalInfo, experience, education, projects, skills } = resume;

  const isClassic = template === "classic";
  const isMinimal = template === "minimal";

  const containerStyle = isClassic
    ? "font-serif text-gray-900 bg-white border border-gray-300 rounded-none p-9"
    : isMinimal
    ? "font-sans text-gray-800 bg-white border border-gray-200 rounded-xl p-8"
    : "font-sans text-gray-900 bg-white border border-gray-200 rounded-xl p-8";

  const headerStyle = isClassic
    ? "text-center border-b-2 border-gray-800 pb-4"
    : isMinimal
    ? "border-b border-gray-200 pb-4"
    : "border-l-4 border-gray-900 pl-4 pb-2";

  const sectionHeadingStyle = isClassic
    ? "text-xs font-bold uppercase tracking-widest text-gray-900 border-b border-gray-300 pb-1 mb-2"
    : isMinimal
    ? "text-[11px] font-semibold uppercase tracking-widest text-gray-400 mb-2"
    : "text-xs font-bold uppercase tracking-wider text-gray-700 mb-2";

  const contactWrapStyle = isClassic
    ? "flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-gray-700 mt-2"
    : "flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-600 mt-2";

  return (
    <div
      className={`${containerStyle} shadow-sm print:shadow-none print:border-none print:p-0`}
    >
      {/* Header */}
      <header className={headerStyle}>
        <h1
          className={
            isClassic
              ? "text-2xl font-bold tracking-wide text-gray-900"
              : isMinimal
              ? "text-2xl font-normal tracking-tight text-gray-900"
              : "text-2xl font-bold text-gray-900"
          }
        >
          {personalInfo.fullName || "Your Name"}
        </h1>

        <div className={contactWrapStyle}>
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.phone}</span>}
          {personalInfo.location && <span>{personalInfo.location}</span>}
          {personalInfo.linkedin && <span>{personalInfo.linkedin}</span>}
          {personalInfo.github && <span>{personalInfo.github}</span>}
        </div>
      </header>

      {/* Summary */}
      {personalInfo.summary && (
        <section className="mt-5">
          <h2 className={sectionHeadingStyle}>Summary</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            {personalInfo.summary}
          </p>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="mt-5">
          <h2 className={sectionHeadingStyle}>Experience</h2>
          <div className="space-y-3.5">
            {experience.map((exp, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {exp.position || "Role"}
                    {exp.company && (
                      <span className="font-normal text-gray-600">
                        {" "}
                        — {exp.company}
                      </span>
                    )}
                  </h3>
                  <span className="text-xs text-gray-500">
                    {exp.startDate}
                    {exp.endDate ? ` - ${exp.endDate}` : ""}
                  </span>
                </div>
                {exp.description && (
                  <p className="text-xs text-gray-700 mt-1 whitespace-pre-line leading-relaxed">
                    {exp.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education */}
      {education.length > 0 && (
        <section className="mt-5">
          <h2 className={sectionHeadingStyle}>Education</h2>
          <div className="space-y-2.5">
            {education.map((edu, idx) => (
              <div
                key={idx}
                className="flex flex-wrap justify-between items-baseline gap-2"
              >
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    {edu.degree || "Degree"}
                  </h3>
                  <p className="text-xs text-gray-600">
                    {edu.institution}
                    {edu.grade ? ` (${edu.grade})` : ""}
                  </p>
                </div>
                <span className="text-xs text-gray-500">{edu.startDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects */}
      {projects.length > 0 && (
        <section className="mt-5">
          <h2 className={sectionHeadingStyle}>Projects</h2>
          <div className="space-y-3">
            {projects.map((proj, idx) => (
              <div key={idx}>
                <div className="flex flex-wrap justify-between items-baseline gap-2">
                  <h3 className="text-sm font-semibold text-gray-900">
                    {proj.name || "Project"}
                  </h3>
                  {proj.techStack && (
                    <span className="text-xs text-gray-500">
                      {proj.techStack}
                    </span>
                  )}
                </div>
                {proj.description && (
                  <p className="text-xs text-gray-700 mt-0.5 leading-relaxed">
                    {proj.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <section className="mt-5">
          <h2 className={sectionHeadingStyle}>Skills</h2>
          {isMinimal ? (
            <p className="text-xs text-gray-700">{skills.join(" • ")}</p>
          ) : isClassic ? (
            <p className="text-xs text-gray-800">{skills.join(", ")}</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="bg-gray-100 text-gray-800 text-xs px-2.5 py-0.5 rounded-md border border-gray-200 print:bg-transparent print:border-gray-300"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}