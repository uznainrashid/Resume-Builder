"use client";

export default function PersonalInfoSection({
  personalInfo,
  fieldErrors,
  onChange,
  onPhoneBlur,
}) {
  return (
    <section className="space-y-3 border-t pt-4">
      <h2 className="text-sm font-bold text-gray-900">Personal Info</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <input
            type="text"
            placeholder="Full Name *"
            value={personalInfo.fullName || ""}
            onChange={(e) => onChange("fullName", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              fieldErrors["personalInfo.fullName"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {fieldErrors["personalInfo.fullName"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["personalInfo.fullName"]}
            </p>
          )}
        </div>

        <input
          type="text"
          placeholder="Role / Headline (e.g. Full-Stack Developer)"
          value={personalInfo.roleTitle || ""}
          onChange={(e) => onChange("roleTitle", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />

        <div>
          <input
            type="email"
            placeholder="Email *"
            value={personalInfo.email || ""}
            onChange={(e) => onChange("email", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              fieldErrors["personalInfo.email"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {fieldErrors["personalInfo.email"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["personalInfo.email"]}
            </p>
          )}
        </div>

        <div>
          <input
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="Phone Number *"
            value={personalInfo.phone || ""}
            onChange={(e) => onChange("phone", e.target.value)}
            onBlur={onPhoneBlur}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              fieldErrors["personalInfo.phone"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {fieldErrors["personalInfo.phone"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["personalInfo.phone"]}
            </p>
          )}
        </div>

        <input
          type="text"
          placeholder="Location (e.g. City, Country)"
          value={personalInfo.location || ""}
          onChange={(e) => onChange("location", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />

        <div>
          <input
            type="text"
            placeholder="LinkedIn URL"
            value={personalInfo.linkedin || ""}
            onChange={(e) => onChange("linkedin", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              fieldErrors["personalInfo.linkedin"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {fieldErrors["personalInfo.linkedin"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["personalInfo.linkedin"]}
            </p>
          )}
        </div>

        <div>
          <input
            type="text"
            placeholder="GitHub URL"
            value={personalInfo.github || ""}
            onChange={(e) => onChange("github", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              fieldErrors["personalInfo.github"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {fieldErrors["personalInfo.github"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["personalInfo.github"]}
            </p>
          )}
        </div>

        <div>
          <input
            type="text"
            placeholder="Portfolio URL"
            value={personalInfo.portfolio || ""}
            onChange={(e) => onChange("portfolio", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2 text-sm ${
              fieldErrors["personalInfo.portfolio"]
                ? "border-red-500"
                : "border-gray-300"
            }`}
          />
          {fieldErrors["personalInfo.portfolio"] && (
            <p className="mt-1 text-xs text-red-600">
              {fieldErrors["personalInfo.portfolio"]}
            </p>
          )}
        </div>
      </div>

      <textarea
        rows={3}
        placeholder="Professional Summary..."
        value={personalInfo.summary || ""}
        onChange={(e) => onChange("summary", e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
      />
    </section>
  );
}