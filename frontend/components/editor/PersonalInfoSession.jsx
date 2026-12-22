"use client";

export default function PersonalInfoSection({
  personalInfo,
  fieldErrors = {},
  onChange,
  onPhoneBlur,
  template = "",
  uploadingPhoto = false,
  removingPhoto = false,
  photoError = "",
  onPhotoUpload,
  onRemovePhoto,
}) {
  const info = personalInfo || {};
  const busy = uploadingPhoto || removingPhoto;
  const normalizedTemplate = String(template || "").toLowerCase();
  const isAts =
    normalizedTemplate.includes("classic") ||
    normalizedTemplate.includes("minimal");

  const initial = String(info.fullName || "U")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <section className="space-y-3 border-t pt-4">
      <h2 className="text-sm font-bold text-gray-900">Personal Info</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <input
            type="text"
            placeholder="Full Name *"
            value={info.fullName || ""}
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
          value={info.roleTitle || ""}
          onChange={(e) => onChange("roleTitle", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />

        <div>
          <input
            type="email"
            placeholder="Email *"
            value={info.email || ""}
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
            value={info.phone || ""}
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
          value={info.location || ""}
          onChange={(e) => onChange("location", e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
        />

        <div>
          <input
            type="text"
            placeholder="LinkedIn URL"
            value={info.linkedin || ""}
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
            value={info.github || ""}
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
            value={info.portfolio || ""}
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

      {/* Optional Cloudinary Profile Photo */}
      <div className="rounded-lg border border-gray-200 bg-gray-50/70 p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {info.photoUrl ? (
              <img
                src={info.photoUrl}
                alt="Profile avatar"
                className="h-12 w-12 rounded-full border border-gray-300 object-cover"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-900 text-sm font-semibold text-white">
                {initial}
              </div>
            )}

            <div>
              <p className="text-sm font-medium text-gray-900">
                Profile Photo (Optional)
              </p>
              <p className="text-xs text-gray-500">
                {isAts
                  ? "Uploaded to Cloudinary, but hidden in Classic/Minimal ATS exports."
                  : "Uploaded to Cloudinary for Photo Split & Sidebar Timeline."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              className={`cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50 ${
                busy ? "pointer-events-none opacity-60" : ""
              }`}
            >
              {uploadingPhoto ? "Uploading..." : "Upload Photo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onPhotoUpload}
                disabled={busy}
                className="hidden"
              />
            </label>

            {info.photoUrl && onRemovePhoto && (
              <button
                type="button"
                onClick={onRemovePhoto}
                disabled={busy}
                className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-60"
              >
                {removingPhoto ? "Removing..." : "Remove"}
              </button>
            )}
          </div>
        </div>

        {(photoError || fieldErrors["personalInfo.photoUrl"]) && (
          <p className="mt-2 text-xs text-red-600">
            {photoError || fieldErrors["personalInfo.photoUrl"]}
          </p>
        )}
      </div>

      <textarea
        rows={3}
        placeholder="Professional Summary..."
        value={info.summary || ""}
        onChange={(e) => onChange("summary", e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
      />
    </section>
  );
}