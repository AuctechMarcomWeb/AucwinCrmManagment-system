import React, { useState, useEffect, useRef, useCallback } from "react";
import { Modal } from "antd";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Building2,
  Upload,
  Lock,
  Mail,
  Eye,
  EyeOff,
  Calendar,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  fileUpload,
  postRequest,
  putRequest,
  patchRequest,
  getRequest,
} from "../../../Helpers";

/* ── Subdomain availability badge ── */
const SubdomainBadge = ({ status }) => {
  if (!status || status === "idle") return null;
  const cfg = {
    checking: {
      icon: <Loader2 size={11} className="animate-spin" />,
      text: "Checking...",
      cls: "text-blue-500",
    },
    available: {
      icon: <CheckCircle2 size={11} />,
      text: "Available",
      cls: "text-green-600",
    },
    taken: {
      icon: <XCircle size={11} />,
      text: "Already taken",
      cls: "text-red-500",
    },
  };
  const item = cfg[status];
  if (!item) return null;
  return (
    <p className={`flex items-center gap-1 mt-1 text-xs ${item.cls}`}>
      {item.icon} {item.text}
    </p>
  );
};

/* ── Form defaults ── */
const EMPTY_FORM = {
  company_name: "",
  subdomain: "",
  software: "crm",
  email: "",
  password: "",
  full_name: "",
  phone: "",
  address: "",
  website: "",
  logo: "",
  db_uri: "",
  useCustomDb: false,
  isActive: true,
  smtpHost: "",
  smtpPort: "587",
  smtpSecure: false,
  smtpUser: "",
  smtpPass: "",
  smtpFrom: "",
  useCustomSmtp: false,
  googleCalendarEnabled: false,
  googleClientId: "",
  googleClientSecret: "",
  googleRefreshToken: "",
};

const AppRegisterModal = ({ open, onClose, editData, refresh }) => {
  const isEdit = !!editData;
  const fileRef = useRef(null);
  const subdomainTimer = useRef(null);
  const emailTimer = useRef(null);

  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [logoPreview, setLogoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [subdomainStatus, setSubdomainStatus] = useState("idle");
  const [emailStatus, setEmailStatus] = useState("idle");
  const [emailStatusMessage, setEmailStatusMessage] = useState("");
  const [showGoogleClientSecret, setShowGoogleClientSecret] = useState(false);
  const [showGoogleRefreshToken, setShowGoogleRefreshToken] = useState(false);

  /* ── Prefill edit / reset new ── */
  useEffect(() => {
    if (editData) {
      console.log('📝 ============ MODAL OPENED (EDIT MODE) ============');
      console.log('📝 Full editData object:', JSON.stringify(editData, null, 2));
      console.log('📝 editData.google_calendar:', editData.google_calendar);
      console.log('📝 editData.google_calendar?.enabled:', editData.google_calendar?.enabled);
      
      // If google_calendar is missing, fetch full company data
      if (!editData.google_calendar && (editData._id || editData.id)) {
        console.log('⚠️ google_calendar missing, fetching full company data...');
        getRequest({ url: `platform/companies/${editData._id || editData.id}` })
          .then((res) => {
            const fullData = res?.data?.data;
            console.log('📥 Fetched full company data:', fullData);
            if (fullData?.google_calendar) {
              console.log('✅ Found google_calendar:', fullData.google_calendar);
              // Update editData reference with full data
              Object.assign(editData, fullData);
              // Update form with google_calendar data
              setForm(prev => ({
                ...prev,
                googleCalendarEnabled: fullData.google_calendar?.enabled || false,
                googleClientId: fullData.google_calendar?.client_id || "",
              }));
            }
          })
          .catch((err) => console.error('Failed to fetch full company:', err));
      }
      
      console.log('📝 =======================================');
      
      setForm({
        company_name: editData.name || "",
        subdomain: editData.subdomain || "",
        software: editData.software || "crm",
        email: editData.email || "",
        password: "",
        full_name: editData.full_name || "",
        phone: editData.phone || "",
        address: editData.address || "",
        website: editData.website || "",
        logo: editData.logo || "",
        db_uri: editData.dbUri || editData.db_uri || "",
        useCustomDb: !!(editData.dbUri || editData.db_uri),
        isActive: editData.isActive ?? editData.is_active ?? true,
        smtpHost: editData.smtp?.host || "",
        smtpPort: String(editData.smtp?.port || 587),
        smtpSecure: editData.smtp?.secure || false,
        smtpUser: editData.smtp?.user || "",
        smtpPass: "",
        smtpFrom: editData.smtp?.from || "",
        useCustomSmtp: !!editData.smtp?.host,
        googleCalendarEnabled: editData.google_calendar?.enabled || false,
        googleClientId: editData.google_calendar?.client_id || "",
        googleClientSecret: "",
        googleRefreshToken: "",
      });
      
      console.log('📝 Form state set - googleCalendarEnabled:', editData.google_calendar?.enabled || false);
      setLogoPreview(editData.logo || null);
    } else {
      // NEW REGISTRATION MODE - Reset everything
      console.log('🆕 ============ MODAL OPENED (NEW REGISTRATION) ============');
      setForm({ ...EMPTY_FORM });
      setLogoPreview(null);
    }
    setErrors({});
    setSubdomainStatus("idle");
    setEmailStatus("idle");
    setEmailStatusMessage("");
    setShowGoogleClientSecret(false);
    setShowGoogleRefreshToken(false);
  }, [editData, open]);

  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  /* ── Email availability check ── */
  const checkEmailAvailability = useCallback((value) => {
    clearTimeout(emailTimer.current);
    if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setEmailStatus("idle");
      setEmailStatusMessage("");
      return;
    }
    setEmailStatus("checking");
    setEmailStatusMessage("");
    emailTimer.current = setTimeout(async () => {
      try {
        const res = await postRequest({
          url: "platform/check-email",
          cred: { email: value },
        });
        const available = res?.data?.data?.available;
        if (available) {
          setEmailStatus("available");
          setEmailStatusMessage("Email is available");
        } else {
          const registeredTo =
            res?.data?.data?.registered_to?.company || "another company";
          setEmailStatus("taken");
          setEmailStatusMessage(`Already registered to ${registeredTo}`);
        }
      } catch (err) {
        const msg = err?.response?.data?.message || "";
        if (msg.toLowerCase().includes("already registered")) {
          setEmailStatus("taken");
          setEmailStatusMessage(msg);
        } else {
          setEmailStatus("idle");
          setEmailStatusMessage("");
        }
      }
    }, 600);
  }, []);

  /* ── Subdomain availability check ── */
  const checkSubdomain = useCallback(
    (value) => {
      clearTimeout(subdomainTimer.current);
      if (!value || value.length < 5) {
        setSubdomainStatus("idle");
        return;
      }
      setSubdomainStatus("checking");
      subdomainTimer.current = setTimeout(async () => {
        try {
          const res = await postRequest({
            url: "platform/check-subdomain",
            cred: { subdomain: value, software: form.software },
          });
          const available = res?.data?.data?.available;
          if (typeof available === "boolean") {
            setSubdomainStatus(available ? "available" : "taken");
            return;
          }
          const msg = (res?.data?.message || "").toLowerCase();
          setSubdomainStatus(
            msg.includes("available")
              ? "available"
              : msg.includes("taken")
                ? "taken"
                : "idle",
          );
        } catch (err) {
          const msg = (err?.response?.data?.message || "").toLowerCase();
          setSubdomainStatus(
            msg.includes("taken") || msg.includes("already") ? "taken" : "idle",
          );
        }
      }, 600);
    },
    [form.software],
  );

  /* ── Logo upload ── */
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload a valid image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Logo must be under 2 MB");
      return;
    }
    setLogoPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fileUpload({ url: "upload/uploadImage", cred: fd });
      const url = res?.data?.data?.imageUrl;
      if (!url) throw new Error("No URL");
      setLogoPreview(url);
      set("logo", url);
      toast.success("Logo uploaded");
    } catch {
      toast.error("Upload failed");
      setLogoPreview(form.logo || null);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  /* ── Validation ── */
  const validate = () => {
    const e = {};
    if (!form.company_name.trim()) e.company_name = "Company name is required";
    if (!isEdit) {
      if (!form.subdomain.trim()) e.subdomain = "Subdomain is required";
      else if (form.subdomain.length < 5) 
        e.subdomain = "Subdomain must be at least 5 characters";
      else if (!/^[a-z0-9-]+$/.test(form.subdomain))
        e.subdomain = "Only lowercase letters, numbers & hyphens";
      else if (subdomainStatus === "taken")
        e.subdomain = "This subdomain is already taken";
      if (!form.email.trim()) e.email = "Admin email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        e.email = "Enter a valid email";
      else if (emailStatus === "taken")
        e.email = emailStatusMessage || "This email is already registered";
      if (!form.password.trim()) e.password = "Admin password is required";
      else if (form.password.length < 8) e.password = "Minimum 8 characters";
    } else {
      // Edit mode validations
      if (
        form.email &&
        form.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
      )
        e.email = "Enter a valid email";
      if (
        form.website &&
        form.website.trim() &&
        !/^https?:\/\/.+/.test(form.website)
      )
        e.website = "Enter a valid URL (http:// or https://)";
    }
    if (!form.software) e.software = "Software type is required";
    return e;
  };

  /* ── Submit ── */
  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      toast.error("Please fix the errors");
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        const payload = {};
        if (form.company_name.trim()) payload.name = form.company_name.trim();
        if (typeof form.isActive === "boolean")
          payload.is_active = form.isActive;
        if (form.logo) payload.logo = form.logo;
        if (form.email.trim()) payload.email = form.email.trim();
        if (form.full_name.trim()) payload.full_name = form.full_name.trim();
        if (form.phone.trim()) payload.phone = form.phone.trim();
        if (form.address.trim()) payload.address = form.address.trim();
        if (form.website.trim()) payload.website = form.website.trim();
        // SMTP settings
        if (form.useCustomSmtp && form.smtpHost.trim()) {
          payload.smtp = {
            host: form.smtpHost.trim(),
            port: parseInt(form.smtpPort, 10) || 587,
            secure: form.smtpSecure,
            user: form.smtpUser.trim(),
            from: form.smtpFrom.trim(),
          };
          if (form.smtpPass.trim()) payload.smtp.pass = form.smtpPass.trim();
        } else if (form.useCustomSmtp === false) {
          payload.smtp = {
            host: "",
            port: 587,
            secure: false,
            user: "",
            pass: "",
            from: "",
          };
        }
        // Google Calendar settings
        if (form.googleCalendarEnabled && form.googleClientId.trim()) {
          payload.google_calendar = {
            enabled: true,
            client_id: form.googleClientId.trim(),
          };
          if (form.googleClientSecret.trim()) 
            payload.google_calendar.client_secret = form.googleClientSecret.trim();
          if (form.googleRefreshToken.trim()) 
            payload.google_calendar.refresh_token = form.googleRefreshToken.trim();
        } else if (form.googleCalendarEnabled === false) {
          payload.google_calendar = {
            enabled: false,
            client_id: "",
            client_secret: "",
            refresh_token: "",
          };
        }
        // Note: db_uri and subdomain are intentionally excluded from edit mode for security
        console.log('💾 Payload being sent to backend:', payload);
        console.log('💾 Google Calendar in payload:', payload.google_calendar);
        
        const response = await patchRequest({
          url: `platform/companies/${editData._id || editData.id}`,
          cred: payload,
        });
        console.log('✅ Backend response:', response);
        console.log('✅ Google Calendar in response:', response?.data?.data?.google_calendar);
        
        toast.success("Company updated successfully");
        refresh?.();
        onClose();
      } else {
        const payload = {
          company_name: form.company_name.trim(),
          subdomain: form.subdomain.trim(),
          software: form.software,
          email: form.email.trim(),
          password: form.password,
        };
        if (form.full_name.trim()) payload.full_name = form.full_name.trim();
        if (form.phone.trim()) payload.phone = form.phone.trim();
        if (form.address.trim()) payload.address = form.address.trim();
        if (form.website.trim()) payload.website = form.website.trim();
        if (form.logo) payload.logo = form.logo;
        if (form.useCustomDb && form.db_uri.trim())
          payload.db_uri = form.db_uri.trim();
        await postRequest({ url: "platform/companies", cred: payload });
        toast.success("Company registered successfully!");
      }
      refresh?.();
      onClose();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          (isEdit ? "Update failed" : "Registration failed"),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      key={editData?._id || editData?.id || 'new'}
      open={open}
      onCancel={onClose}
      title={
        <div className="flex items-center gap-2">
          <Building2 size={18} className="text-[#0c3b73]" />
          <span className="font-semibold text-gray-800">
            {isEdit ? "Edit Company" : "Register New Company"}
          </span>
        </div>
      }
      footer={null}
      width={580}
      destroyOnClose
    >
      <div className="space-y-4 py-2 max-h-[75vh] overflow-y-auto pr-1">
        {/* ── Logo ── */}
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden cursor-pointer hover:border-[#0c3b73] transition bg-gray-50 flex-shrink-0"
            onClick={() => fileRef.current?.click()}
          >
            {uploading ? (
              <Loader2 size={20} className="animate-spin text-gray-400" />
            ) : logoPreview ? (
              <img
                src={logoPreview}
                alt="logo"
                className="w-full h-full object-contain p-1"
              />
            ) : (
              <Upload size={20} className="text-gray-400" />
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700">
              Company Logo{" "}
              <span className="text-gray-400 font-normal">(optional)</span>
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Click to upload · PNG/JPG · max 2 MB
            </p>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </div>

        {/* ── Company Name ── */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Company Name <span className="text-red-500">*</span>
          </label>
          <input
            value={form.company_name}
            onChange={(e) => set("company_name", e.target.value)}
            placeholder="e.g. Acme Corp"
            className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] focus:border-[#0c3b73]"
          />
          {errors.company_name && (
            <p className="text-xs text-red-500 mt-1">{errors.company_name}</p>
          )}
        </div>

        {/* ── Subdomain ── */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Subdomain {!isEdit && <span className="text-red-500">*</span>}
            {isEdit && (
              <span className="text-gray-400 font-normal ml-1">
                (cannot change after creation)
              </span>
            )}
          </label>
          <input
            value={form.subdomain}
            disabled={isEdit}
            onChange={(e) => {
              const v = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "");
              set("subdomain", v);
              checkSubdomain(v);
            }}
            placeholder="e.g. amaze"
            className={`w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] focus:border-[#0c3b73] font-mono ${isEdit ? "bg-gray-50 cursor-not-allowed opacity-70" : ""}`}
          />
          {!isEdit && <SubdomainBadge status={subdomainStatus} />}
          {!isEdit && form.subdomain && form.subdomain.length > 0 && form.subdomain.length < 5 && (
            <p className="text-xs text-red-500 mt-1">Minimum 5 characters required</p>
          )}
          {errors.subdomain && (
            <p className="text-xs text-red-500 mt-1">{errors.subdomain}</p>
          )}
        </div>

        {/* ── Software ── */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">
            Software Type <span className="text-red-500">*</span>
            {isEdit && (
              <span className="text-gray-400 font-normal ml-1">
                (cannot change after creation)
              </span>
            )}
          </label>
          <div className="grid grid-cols-1 gap-2">
            {[
              {
                value: "crm",
                label: "CRM",
                desc: "Lead & Client management",
                color: "blue",
              },
            ].map(({ value, label, desc, color }) => (
              <div
                key={value}
                onClick={() => !isEdit && set("software", value)}
                className={`border-2 rounded-xl p-3 ${isEdit ? "cursor-default opacity-70" : "cursor-pointer"} transition-all ${
                  form.software === value
                    ? `border-[#0c3b73] bg-blue-50`
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-bold ${form.software === value ? "text-[#0c3b73]" : "text-gray-700"}`}
                  >
                    {label}
                  </span>
                  {form.software === value && (
                    <span className="ml-auto w-4 h-4 rounded-full bg-[#0c3b73] flex items-center justify-center">
                      <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                        <path
                          d="M1.5 4L3.5 6L6.5 2"
                          stroke="white"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">
            ℹ️ Currently only CRM software is available. HR and other modules
            coming soon.
          </p>
          {errors.software && (
            <p className="text-xs text-red-500 mt-1">{errors.software}</p>
          )}
        </div>

        {/* ── Database URI (Read Only in Edit Mode) ── */}
        {isEdit && form.db_uri && (
          <div className="border border-blue-100 rounded-xl p-3 bg-blue-50">
            <div className="flex items-center gap-2 mb-2">
              <svg
                className="w-4 h-4 text-[#0c3b73]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4"
                />
              </svg>
              <label className="text-xs font-semibold text-[#0c3b73]">
                Database URI
              </label>
              <span className="text-xs text-gray-500">(Read Only)</span>
            </div>
            <div className="bg-white border border-gray-200 rounded-lg p-2.5">
              <p className="text-xs font-mono text-gray-700 break-all leading-relaxed">
                {form.db_uri}
              </p>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              ⚠️ Changing database URI requires backend migration. Contact
              system administrator.
            </p>
          </div>
        )}

        {/* ── Show warning if no DB URI in edit mode ── */}
        {isEdit && !form.db_uri && (
          <div className="border border-amber-100 rounded-xl p-3 bg-amber-50">
            <div className="flex items-center gap-2 mb-1">
              <svg
                className="w-4 h-4 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="text-xs font-semibold text-amber-700">
                No Database URI configured
              </span>
            </div>
            <p className="text-xs text-gray-500">
              This workspace may not have a custom database configured or it's
              using a shared database.
            </p>
          </div>
        )}

        {/* ── Admin credentials (create only) ── */}
        {!isEdit && (
          <div className="border border-blue-100 rounded-xl p-3 bg-blue-50 space-y-3">
            <p className="text-xs font-semibold text-[#0c3b73] flex items-center gap-1.5">
              <Lock size={12} /> Admin Credentials
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Admin Name
                </label>
                <input
                  value={form.full_name}
                  onChange={(e) => set("full_name", e.target.value)}
                  placeholder="Full name"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Admin Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => {
                      const v = e.target.value;
                      set("email", v);
                      checkEmailAvailability(v);
                    }}
                    placeholder="admin@company.com"
                    autoComplete="off"
                    className="w-full h-9 px-3 pr-8 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                  />
                  {emailStatus === "checking" && (
                    <Loader2
                      size={14}
                      className="absolute right-2.5 top-2.5 animate-spin text-blue-500"
                    />
                  )}
                  {emailStatus === "available" && (
                    <CheckCircle2
                      size={14}
                      className="absolute right-2.5 top-2.5 text-green-600"
                    />
                  )}
                  {emailStatus === "taken" && (
                    <XCircle
                      size={14}
                      className="absolute right-2.5 top-2.5 text-red-500"
                    />
                  )}
                </div>
                {emailStatus !== "idle" && emailStatusMessage && (
                  <p
                    className={`text-xs mt-1 flex items-center gap-1 ${
                      emailStatus === "available"
                        ? "text-green-600"
                        : emailStatus === "taken"
                          ? "text-red-500"
                          : "text-blue-500"
                    }`}
                  >
                    {emailStatusMessage}
                  </p>
                )}
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                placeholder="Min 8 characters"
                autoComplete="new-password"
                className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
              />
              {errors.password && (
                <p className="text-xs text-red-500 mt-1">{errors.password}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Phone
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="Phone number"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Website
                </label>
                <input
                  value={form.website}
                  onChange={(e) => set("website", e.target.value)}
                  placeholder="https://example.com"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Address
              </label>
              <input
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                placeholder="Company address"
                className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
              />
            </div>
          </div>
        )}

        {/* ── Admin Details (edit mode) ── */}
        {isEdit && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Admin Name
                </label>
                <input
                  value={form.full_name}
                  onChange={(e) => set("full_name", e.target.value)}
                  placeholder="Full name"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Admin Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="admin@company.com"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
                {errors.email && (
                  <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Phone
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="Phone number"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Website
                </label>
                <input
                  value={form.website}
                  onChange={(e) => set("website", e.target.value)}
                  placeholder="https://example.com"
                  className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">
                Address
              </label>
              <input
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
                placeholder="Company address"
                className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
              />
            </div>
          </div>
        )}

        {/* ── SMTP Settings (edit only) ── */}
        {isEdit && (
          <div className="border border-blue-100 rounded-xl p-3 bg-blue-50 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#0c3b73] flex items-center gap-1.5">
                <Mail size={12} /> Email / SMTP Settings
              </p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={form.useCustomSmtp}
                  onChange={(e) => set("useCustomSmtp", e.target.checked)}
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-[#0c3b73] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0c3b73]" />
              </label>
            </div>

            {!form.useCustomSmtp && (
              <p className="text-xs text-gray-500">
                Using global platform SMTP from .env. Enable to use a separate
                email account for this company.
              </p>
            )}

            {form.useCustomSmtp && (
              <>
                {editData?.smtp?.has_pass && !form.smtpPass && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-2 text-xs text-green-700">
                    ✓ SMTP password is already set. Leave empty to keep it, or
                    enter a new one to change.
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      SMTP Host
                    </label>
                    <input
                      value={form.smtpHost}
                      onChange={(e) => set("smtpHost", e.target.value)}
                      placeholder="e.g. smtp.gmail.com"
                      className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      SMTP Port
                    </label>
                    <input
                      type="number"
                      value={form.smtpPort}
                      onChange={(e) => set("smtpPort", e.target.value)}
                      placeholder="587"
                      className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Username / Email
                    </label>
                    <input
                      value={form.smtpUser}
                      onChange={(e) => set("smtpUser", e.target.value)}
                      placeholder="your-email@gmail.com"
                      className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      value={form.smtpPass}
                      onChange={(e) => set("smtpPass", e.target.value)}
                      placeholder={
                        editData?.smtp?.has_pass
                          ? "••••••••  (leave empty to keep)"
                          : "App password"
                      }
                      className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">
                      From Email
                    </label>
                    <input
                      value={form.smtpFrom}
                      onChange={(e) => set("smtpFrom", e.target.value)}
                      placeholder="e.g. info@stanstead.com"
                      className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={form.smtpSecure}
                        onChange={(e) => set("smtpSecure", e.target.checked)}
                        className="w-4 h-4 accent-[#0c3b73]"
                      />
                      <span className="text-xs font-semibold text-gray-600">
                        SSL/TLS (port 465)
                      </span>
                    </label>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Google Calendar / Meet Settings (edit only) ── */}
        {isEdit && (
          <div className="border border-green-100 rounded-xl p-3 bg-green-50 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#0c3b73] flex items-center gap-1.5">
                <Calendar size={12} /> Google Calendar / Meet Settings
              </p>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={form.googleCalendarEnabled}
                  onChange={(e) => set("googleCalendarEnabled", e.target.checked)}
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-[#0c3b73] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0c3b73]" />
              </label>
            </div>

            {!form.googleCalendarEnabled && (
              <p className="text-xs text-gray-500">
                Enable this to auto-generate Google Meet links for meetings. Get credentials from Google Cloud Console.
              </p>
            )}

            {form.googleCalendarEnabled && (
              <>
                {(editData?.google_calendar?.has_client_secret || editData?.google_calendar?.has_refresh_token) && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-2 text-xs text-green-700">
                    ✓ Google Calendar credentials are already set. Leave empty to keep them, or enter new ones to change.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Client ID {!editData?.google_calendar?.client_id && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    value={form.googleClientId}
                    onChange={(e) => set("googleClientId", e.target.value)}
                    placeholder="123456789-abc.apps.googleusercontent.com"
                    className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73] font-mono"
                  />
                  {form.googleCalendarEnabled && !form.googleClientId.trim() && !editData?.google_calendar?.client_id && (
                    <p className="text-xs text-red-500 mt-1">Client ID is required when Google Meet is enabled</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Client Secret {!editData?.google_calendar?.has_client_secret && <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showGoogleClientSecret ? "text" : "password"}
                      value={form.googleClientSecret}
                      onChange={(e) => set("googleClientSecret", e.target.value)}
                      placeholder={
                        editData?.google_calendar?.has_client_secret
                          ? "••••••••  (leave empty to keep)"
                          : "GOCSPX-your_secret_here"
                      }
                      className="w-full h-9 px-3 pr-10 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73] font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGoogleClientSecret(!showGoogleClientSecret)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                    >
                      {showGoogleClientSecret ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {form.googleCalendarEnabled && !form.googleClientSecret.trim() && !editData?.google_calendar?.has_client_secret && (
                    <p className="text-xs text-red-500 mt-1">Client Secret is required when Google Meet is enabled</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Refresh Token {!editData?.google_calendar?.has_refresh_token && <span className="text-red-500">*</span>}
                  </label>
                  <div className="relative">
                    <input
                      type={showGoogleRefreshToken ? "text" : "password"}
                      value={form.googleRefreshToken}
                      onChange={(e) => set("googleRefreshToken", e.target.value)}
                      placeholder={
                        editData?.google_calendar?.has_refresh_token
                          ? "••••••••  (leave empty to keep)"
                          : "1//0gXXXXXXXXXXXXXXXX"
                      }
                      className="w-full h-9 px-3 pr-10 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-1 focus:ring-[#0c3b73] font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowGoogleRefreshToken(!showGoogleRefreshToken)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                    >
                      {showGoogleRefreshToken ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                  {form.googleCalendarEnabled && !form.googleRefreshToken.trim() && !editData?.google_calendar?.has_refresh_token && (
                    <p className="text-xs text-red-500 mt-1">Refresh Token is required when Google Meet is enabled</p>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2.5">
                  <p className="text-xs text-gray-600 flex items-start gap-1.5">
                    <span className="text-blue-500 flex-shrink-0">ℹ️</span>
                    <span>
                      Get credentials from{" "}
                      <a
                        href="https://console.cloud.google.com/apis/credentials"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#0c3b73] underline hover:text-blue-800"
                      >
                        Google Cloud Console
                      </a>
                    </span>
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── Active toggle (edit only) ── */}
        {isEdit && (
          <div>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => set("isActive", e.target.checked)}
                className="w-4 h-4 accent-[#0c3b73]"
              />
              <span className="text-xs font-semibold text-gray-600">
                Active
              </span>
            </label>
          </div>
        )}

        {/* ── Custom DB (create only) ── */}
        {!isEdit && (
          <div>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.useCustomDb}
                onChange={(e) => set("useCustomDb", e.target.checked)}
                className="w-4 h-4 accent-[#0c3b73]"
              />
              <span className="text-xs font-semibold text-gray-600">
                Use Custom Database URI
              </span>
              <span className="text-xs text-gray-400">(optional)</span>
            </label>
            {form.useCustomDb && (
              <input
                value={form.db_uri}
                onChange={(e) => set("db_uri", e.target.value)}
                placeholder="mongodb://..."
                className="mt-2 w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] font-mono"
              />
            )}
          </div>
        )}

        {/* ── Footer ── */}
        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading || uploading}
            className="px-5 py-2 rounded-lg bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {isEdit ? "Save Changes" : "Register Company"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AppRegisterModal;
