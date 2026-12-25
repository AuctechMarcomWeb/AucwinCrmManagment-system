import React, { useState, useEffect, useRef, useCallback } from "react";
import { Modal } from "antd";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  Upload,
  Building2,
  User,
  MapPin,
  Settings,
  ChevronDown,
  Mail,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  fileUpload,
  getRequest,
  postRequest,
  putRequest,
} from "../../../Helpers";

/* ─────────────────────────────────────────────
   Empty form defaults
───────────────────────────────────────────── */
const EMPTY_CP = { name: "", designation: "", contactNo: "", email: "" };

const EMPTY_FORM = {
  schoolName: "",
  subdomain: "",
  logo: "",
  description: "",
  schoolEmail: "",
  schoolContact: "",
  schoolContactAlt: "",
  schoolCode: "",
  estNo: "",
  addressLine1: "",
  city: "",
  state: "",
  country: "India",
  pincode: "",
  razorpayKey: "",
  razorpaySecret: "",
  dbUri: "",
  useCustomDb: false,
  isActive: true,
  affiliationLine: "",
  affiliationNo: "",
  schoolMedium: "",
  msmeRegNo: "",
  isoRegNo: "",
  regInfo: "",
  registrationNo: "",
  nitiAayog: "",
  managedBy: "",
  contactPerson1: { ...EMPTY_CP },
  contactPerson2: { ...EMPTY_CP },
  smtpHost: "",
  smtpPort: "587",
  smtpSecure: false,
  smtpUser: "",
  smtpPass: "",
  smtpFrom: "",
  useCustomSmtp: false,
};

/* ─────────────────────────────────────────────
   Subdomain status badge
───────────────────────────────────────────── */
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
    <small
      className={`flex items-center gap-1 mt-1 ${item.cls}`}
      style={{ fontSize: 11 }}
    >
      {item.icon} {item.text}
    </small>
  );
};

/* ─────────────────────────────────────────────
   Tab button helper
───────────────────────────────────────────── */
const TabBtn = ({ active, onClick, icon: Icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={[
      "flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg border-b-2 transition-colors whitespace-nowrap",
      active
        ? "border-[#0c3b73] text-[#0c3b73] bg-blue-50"
        : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50",
    ].join(" ")}
  >
    <Icon size={15} /> {label}
  </button>
);

/* ─────────────────────────────────────────────
   Section header inside form
───────────────────────────────────────────── */
const SectionHead = ({ label }) => (
  <div className="col-span-2 mt-2 mb-1">
    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide border-b border-gray-100 pb-1">
      {label}
    </p>
  </div>
);

/* ─────────────────────────────────────────────
   Field wrapper
───────────────────────────────────────────── */
const Field = ({ label, required, children, error }) => (
  <div>
    <label className="text-xs font-medium text-gray-600 block mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {error && (
      <small className="text-red-500 text-[11px] mt-0.5 block">{error}</small>
    )}
  </div>
);

const inp =
  "w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] bg-white";

/* ─────────────────────────────────────────────
   Main Modal Component
───────────────────────────────────────────── */
const HomeCreateModal = ({ open, onClose, editData, refresh }) => {
  const isEdit = !!editData;
  const fileRef = useRef(null);
  const subdomainTimer = useRef(null);

  const [activeTab, setActiveTab] = useState("identity");
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    contactPerson1: { ...EMPTY_CP },
    contactPerson2: { ...EMPTY_CP },
  });
  const [logoPreview, setLogoPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [subdomainStatus, setSubdomainStatus] = useState("idle");

  /* ── Prefill on edit / reset on open ── */
  useEffect(() => {
    if (editData) {
      const cp1 = editData.contactPerson1 || {};
      const cp2 = editData.contactPerson2 || {};
      setForm({
        schoolName: editData.schoolName || editData.name || "",
        subdomain: editData.subdomain || "",
        logo: editData.logo || editData.schoolLogoUrl || "",
        description: editData.description || "",
        schoolEmail: editData.schoolEmail || "",
        schoolContact: editData.schoolContact || "",
        schoolContactAlt: editData.schoolContactAlt || "",
        schoolCode: editData.schoolCode || "",
        estNo: editData.estNo || "",
        addressLine1: editData.addressLine1 || "",
        city: editData.city || "",
        state: editData.state || "",
        country: editData.country || "India",
        pincode: editData.pincode || "",
        razorpayKey: editData.razorpayKey || "",
        razorpaySecret: editData.razorpaySecret || "",
        dbUri: editData.dbUri || "",
        useCustomDb: !!editData.dbUri,
        isActive: editData.isActive ?? true,
        affiliationLine: editData.affiliationLine || "",
        affiliationNo: editData.affiliationNo || "",
        schoolMedium: editData.schoolMedium || "",
        msmeRegNo: editData.msmeRegNo || "",
        isoRegNo: editData.isoRegNo || "",
        regInfo: editData.regInfo || "",
        registrationNo: editData.registrationNo || "",
        nitiAayog: editData.nitiAayog || "",
        managedBy: editData.managedBy || "",
        contactPerson1: {
          name: cp1.name || "",
          designation: cp1.designation || "",
          contactNo: cp1.contactNo || "",
          email: cp1.email || "",
        },
        contactPerson2: {
          name: cp2.name || "",
          designation: cp2.designation || "",
          contactNo: cp2.contactNo || "",
          email: cp2.email || "",
        },
        smtpHost: editData.smtp?.host || "",
        smtpPort: String(editData.smtp?.port || 587),
        smtpSecure: editData.smtp?.secure || false,
        smtpUser: editData.smtp?.user || "",
        smtpPass: "", // Never prefill password, only show has_pass indicator
        smtpFrom: editData.smtp?.from || "",
        useCustomSmtp: !!editData.smtp?.host,
      });
      setLogoPreview(editData.logo || editData.schoolLogoUrl || null);
    } else {
      setForm({
        ...EMPTY_FORM,
        contactPerson1: { ...EMPTY_CP },
        contactPerson2: { ...EMPTY_CP },
      });
      setLogoPreview(null);
    }
    setErrors({});
    setSubdomainStatus("idle");
    setActiveTab("identity");
  }, [editData, open]);

  /* ── Field helpers ── */
  const set = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };
  const setCP = (person, field, value) => {
    setForm((p) => ({ ...p, [person]: { ...p[person], [field]: value } }));
    setErrors((p) => ({ ...p, [`${person}_${field}`]: undefined }));
  };

  /* ── Subdomain check ── */
  const checkSubdomain = useCallback((value) => {
    clearTimeout(subdomainTimer.current);
    if (!value || value.length < 3) {
      setSubdomainStatus("idle");
      return;
    }
    setSubdomainStatus("checking");
    subdomainTimer.current = setTimeout(async () => {
      try {
        const res = await postRequest({
          url: "onboarding/check-subdomain",
          cred: { subdomain: value },
        });
        const available = res?.data?.data?.available;
        if (typeof available === "boolean") {
          setSubdomainStatus(available ? "available" : "taken");
          return;
        }
        const msg = (res?.data?.message || "").toLowerCase();
        if (msg.includes("available")) setSubdomainStatus("available");
        else if (msg.includes("taken") || msg.includes("already"))
          setSubdomainStatus("taken");
        else setSubdomainStatus("idle");
      } catch (err) {
        const msg = (err?.response?.data?.message || "").toLowerCase();
        if (msg.includes("taken") || msg.includes("already"))
          setSubdomainStatus("taken");
        else setSubdomainStatus("idle");
      }
    }, 600);
  }, []);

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
      const res = await fileUpload({
        url: "upload/uploadImage",
        cred: fd,
        isFormData: true,
      });
      const url = res?.data?.data?.imageUrl;
      if (!url) throw new Error("No URL returned");
      setLogoPreview(url);
      set("logo", url);
      toast.success("Logo uploaded");
    } catch {
      toast.error("Logo upload failed");
      setLogoPreview(form.logo || null);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  /* ── Compose flat address ── */
  const composeAddress = (f) =>
    [f.addressLine1, f.city, f.state, f.country, f.pincode]
      .filter(Boolean)
      .join(", ");

  /* ── Validation ── */
  const validate = () => {
    const e = {};
    if (!form.schoolName.trim()) e.schoolName = "Required";
    if (!isEdit && !form.subdomain.trim()) e.subdomain = "Required";
    if (!isEdit && form.subdomain && !/^[a-z0-9-]+$/.test(form.subdomain))
      e.subdomain = "Only lowercase letters, numbers & hyphens";
    if (!isEdit && subdomainStatus === "taken")
      e.subdomain = "This subdomain is already taken";
    if (!form.schoolEmail.trim()) e.schoolEmail = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.schoolEmail))
      e.schoolEmail = "Enter valid email";
    if (!form.schoolContact.trim()) e.schoolContact = "Required";
    else if (!/^\d{10}$/.test(form.schoolContact))
      e.schoolContact = "Enter valid 10-digit number";
    if (form.schoolContactAlt && !/^\d{10}$/.test(form.schoolContactAlt))
      e.schoolContactAlt = "Enter valid 10-digit number";
    if (!form.schoolCode.trim()) e.schoolCode = "Required";
    if (!form.estNo.trim()) e.estNo = "Required";
    if (!form.addressLine1.trim()) e.addressLine1 = "Required";
    if (!form.city.trim()) e.city = "Required";
    if (!form.state.trim()) e.state = "Required";
    if (!form.country.trim()) e.country = "Required";
    if (!form.pincode.trim()) e.pincode = "Required";
    if (!form.razorpayKey.trim()) e.razorpayKey = "Required";
    if (!form.razorpaySecret.trim()) e.razorpaySecret = "Required";
    const cp1 = form.contactPerson1;
    if (cp1.contactNo && !/^\d{10}$/.test(cp1.contactNo))
      e.contactPerson1_contactNo = "Enter valid 10-digit number";
    if (cp1.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cp1.email))
      e.contactPerson1_email = "Enter valid email";
    const cp2 = form.contactPerson2;
    if (cp2.contactNo && !/^\d{10}$/.test(cp2.contactNo))
      e.contactPerson2_contactNo = "Enter valid 10-digit number";
    if (cp2.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cp2.email))
      e.contactPerson2_email = "Enter valid email";
    return e;
  };

  /* ── Build payload ── */
  const buildPayload = () => {
    const t = (v) => (typeof v === "string" ? v.trim() : v);
    const payload = { schoolName: t(form.schoolName) };
    const optional = [
      "logo",
      "description",
      "schoolEmail",
      "schoolContact",
      "schoolContactAlt",
      "schoolCode",
      "estNo",
      "razorpayKey",
      "razorpaySecret",
      "affiliationLine",
      "affiliationNo",
      "schoolMedium",
      "msmeRegNo",
      "isoRegNo",
      "regInfo",
      "registrationNo",
      "nitiAayog",
      "managedBy",
      "addressLine1",
      "city",
      "state",
      "country",
      "pincode",
    ];
    optional.forEach((k) => {
      if (t(form[k])) payload[k] = t(form[k]);
    });
    const addr = composeAddress(form);
    if (addr) payload.schoolAddress = addr;
    if (form.useCustomDb && form.dbUri.trim())
      payload.dbUri = form.dbUri.trim();
    if (isEdit) payload.isActive = form.isActive;
    if (!isEdit) payload.subdomain = t(form.subdomain);
    else if (t(form.subdomain)) payload.subdomain = t(form.subdomain);
    const buildCP = (cp) => {
      const o = {};
      if (cp.name.trim()) o.name = cp.name.trim();
      if (cp.designation.trim()) o.designation = cp.designation.trim();
      if (cp.contactNo.trim()) o.contactNo = cp.contactNo.trim();
      if (cp.email.trim()) o.email = cp.email.trim();
      return Object.keys(o).length ? o : null;
    };
    const cp1 = buildCP(form.contactPerson1);
    if (cp1) payload.contactPerson1 = cp1;
    const cp2 = buildCP(form.contactPerson2);
    if (cp2) payload.contactPerson2 = cp2;

    // SMTP settings
    if (form.useCustomSmtp && form.smtpHost.trim()) {
      payload.smtp = {
        host: form.smtpHost.trim(),
        port: parseInt(form.smtpPort, 10) || 587,
        secure: form.smtpSecure,
        user: form.smtpUser.trim(),
        from: form.smtpFrom.trim(),
      };
      // Only send password if user entered a new one
      if (form.smtpPass.trim()) {
        payload.smtp.pass = form.smtpPass.trim();
      }
    } else if (form.useCustomSmtp === false) {
      // Clear SMTP if toggled off
      payload.smtp = {
        host: "",
        port: 587,
        secure: false,
        user: "",
        pass: "",
        from: "",
      };
    }

    return payload;
  };

  /* ── Submit ── */
  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      toast.error("Please fix the errors before submitting");
      // Auto-navigate to first tab with error
      const tab1Keys = [
        "schoolName",
        "subdomain",
        "logo",
        "description",
        "schoolEmail",
        "schoolContact",
        "schoolContactAlt",
        "schoolCode",
        "estNo",
      ];
      const tab2Keys = ["addressLine1", "city", "state", "country", "pincode"];
      const tab3Keys = [
        "razorpayKey",
        "razorpaySecret",
        "affiliationLine",
        "affiliationNo",
        "schoolMedium",
        "msmeRegNo",
        "isoRegNo",
        "regInfo",
        "registrationNo",
        "nitiAayog",
        "managedBy",
        "contactPerson1_name",
        "contactPerson1_contactNo",
        "contactPerson1_email",
        "contactPerson2_name",
        "contactPerson2_contactNo",
        "contactPerson2_email",
      ];
      if (tab1Keys.some((k) => e[k])) setActiveTab("identity");
      else if (tab2Keys.some((k) => e[k])) setActiveTab("address");
      else if (tab3Keys.some((k) => e[k])) setActiveTab("settings");
      return;
    }

    setLoading(true);
    try {
      const payload = buildPayload();
      if (isEdit) {
        await putRequest({
          url: `platform/companies/${editData._id}`,
          cred: payload,
        });
        toast.success("Company updated successfully");
      } else {
        await postRequest({ url: "platform/companies", cred: payload });
        toast.success(
          "Company registered successfully! Credentials sent via email.",
        );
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

  /* ── Tab content ── */
  const renderIdentity = () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      {/* Logo */}
      <div className="col-span-2">
        <label className="text-xs font-medium text-gray-600 block mb-1">
          School Logo
        </label>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-50 flex-shrink-0">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="logo"
                className="w-full h-full object-contain p-1"
              />
            ) : uploading ? (
              <Loader2 size={20} className="animate-spin text-gray-400" />
            ) : (
              <Building2 size={24} className="text-gray-300" />
            )}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileUpload}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 transition disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <Upload size={12} />
              )}
              {uploading ? "Uploading..." : "Upload Logo"}
            </button>
            <p className="text-[11px] text-gray-400 mt-1">
              PNG, JPG up to 2 MB
            </p>
          </div>
        </div>
      </div>

      {/* School Name */}
      <Field label="School Name" required error={errors.schoolName}>
        <input
          className={inp}
          value={form.schoolName}
          placeholder="e.g. Delhi Public School"
          onChange={(e) => set("schoolName", e.target.value)}
        />
      </Field>

      {/* Subdomain */}
      <Field
        label={isEdit ? "Subdomain" : "Subdomain"}
        required={!isEdit}
        error={errors.subdomain}
      >
        <div className="relative">
          <input
            className={inp}
            value={form.subdomain}
            placeholder="e.g. delhi-public"
            disabled={isEdit}
            onChange={(e) => {
              const v = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
              set("subdomain", v);
              if (!isEdit) checkSubdomain(v);
            }}
          />
        </div>
        {!isEdit && <SubdomainBadge status={subdomainStatus} />}
      </Field>

      {/* Email */}
      <Field label="School Email" required error={errors.schoolEmail}>
        <input
          className={inp}
          type="email"
          value={form.schoolEmail}
          placeholder="school@email.com"
          onChange={(e) => set("schoolEmail", e.target.value)}
        />
      </Field>

      {/* Contact */}
      <Field label="Primary Contact" required error={errors.schoolContact}>
        <input
          className={inp}
          type="tel"
          value={form.schoolContact}
          placeholder="10-digit number"
          onChange={(e) =>
            set("schoolContact", e.target.value.replace(/\D/g, "").slice(0, 10))
          }
        />
      </Field>

      {/* Alt Contact */}
      <Field label="Alternate Contact" error={errors.schoolContactAlt}>
        <input
          className={inp}
          type="tel"
          value={form.schoolContactAlt}
          placeholder="10-digit number (optional)"
          onChange={(e) =>
            set(
              "schoolContactAlt",
              e.target.value.replace(/\D/g, "").slice(0, 10),
            )
          }
        />
      </Field>

      {/* School Code */}
      <Field label="School Code" required error={errors.schoolCode}>
        <input
          className={inp}
          value={form.schoolCode}
          placeholder="e.g. DPS001"
          onChange={(e) => set("schoolCode", e.target.value)}
        />
      </Field>

      {/* Est. No */}
      <Field label="Establishment No." required error={errors.estNo}>
        <input
          className={inp}
          value={form.estNo}
          placeholder="e.g. EST/2001/001"
          onChange={(e) => set("estNo", e.target.value)}
        />
      </Field>

      {/* Medium */}
      <Field label="School Medium" error={errors.schoolMedium}>
        <input
          className={inp}
          value={form.schoolMedium}
          placeholder="e.g. English / Hindi"
          onChange={(e) => set("schoolMedium", e.target.value)}
        />
      </Field>

      {/* Description */}
      <div className="col-span-2">
        <Field label="Description" error={errors.description}>
          <textarea
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] resize-none bg-white"
            value={form.description}
            placeholder="Brief description of the school..."
            onChange={(e) => set("description", e.target.value)}
          />
        </Field>
      </div>

      {/* Active toggle (edit only) */}
      {isEdit && (
        <div className="col-span-2 flex items-center gap-3 pt-1">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={form.isActive}
              onChange={(e) => set("isActive", e.target.checked)}
            />
            <div className="w-10 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-[#0c3b73] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0c3b73]" />
          </label>
          <span className="text-sm text-gray-600">School Active</span>
        </div>
      )}
    </div>
  );

  const renderAddress = () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      <div className="col-span-2">
        <Field label="Address Line 1" required error={errors.addressLine1}>
          <input
            className={inp}
            value={form.addressLine1}
            placeholder="Street / locality"
            onChange={(e) => set("addressLine1", e.target.value)}
          />
        </Field>
      </div>

      <Field label="City" required error={errors.city}>
        <input
          className={inp}
          value={form.city}
          placeholder="City"
          onChange={(e) => set("city", e.target.value)}
        />
      </Field>

      <Field label="State" required error={errors.state}>
        <input
          className={inp}
          value={form.state}
          placeholder="State"
          onChange={(e) => set("state", e.target.value)}
        />
      </Field>

      <Field label="Country" required error={errors.country}>
        <input
          className={inp}
          value={form.country}
          placeholder="Country"
          onChange={(e) => set("country", e.target.value)}
        />
      </Field>

      <Field label="Pincode" required error={errors.pincode}>
        <input
          className={inp}
          value={form.pincode}
          placeholder="e.g. 110001"
          onChange={(e) =>
            set("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))
          }
        />
      </Field>
    </div>
  );

  const renderSettings = () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      <SectionHead label="Payment Gateway (Razorpay)" />

      <Field label="Razorpay Key ID" required error={errors.razorpayKey}>
        <input
          className={inp}
          value={form.razorpayKey}
          placeholder="rzp_live_..."
          onChange={(e) => set("razorpayKey", e.target.value)}
        />
      </Field>

      <Field label="Razorpay Secret" required error={errors.razorpaySecret}>
        <input
          className={inp}
          type="password"
          value={form.razorpaySecret}
          placeholder="••••••••"
          onChange={(e) => set("razorpaySecret", e.target.value)}
        />
      </Field>

      <SectionHead label="Database" />

      <div className="col-span-2 flex items-center gap-3">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={form.useCustomDb}
            onChange={(e) => set("useCustomDb", e.target.checked)}
          />
          <div className="w-10 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-[#0c3b73] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0c3b73]" />
        </label>
        <span className="text-sm text-gray-600">Use Custom Database URI</span>
      </div>

      {form.useCustomDb && (
        <div className="col-span-2">
          <Field label="Custom DB URI" error={errors.dbUri}>
            <input
              className={inp}
              value={form.dbUri}
              placeholder="mongodb://..."
              onChange={(e) => set("dbUri", e.target.value)}
            />
          </Field>
        </div>
      )}

      <SectionHead label="Registration & Affiliation" />

      <Field label="Affiliation Line" error={errors.affiliationLine}>
        <input
          className={inp}
          value={form.affiliationLine}
          placeholder="e.g. CBSE Affiliated"
          onChange={(e) => set("affiliationLine", e.target.value)}
        />
      </Field>

      <Field label="Affiliation No." error={errors.affiliationNo}>
        <input
          className={inp}
          value={form.affiliationNo}
          placeholder="Affiliation number"
          onChange={(e) => set("affiliationNo", e.target.value)}
        />
      </Field>

      <Field label="Registration No." error={errors.registrationNo}>
        <input
          className={inp}
          value={form.registrationNo}
          placeholder="Registration number"
          onChange={(e) => set("registrationNo", e.target.value)}
        />
      </Field>

      <Field label="MSME Reg. No." error={errors.msmeRegNo}>
        <input
          className={inp}
          value={form.msmeRegNo}
          placeholder="MSME number"
          onChange={(e) => set("msmeRegNo", e.target.value)}
        />
      </Field>

      <Field label="ISO Reg. No." error={errors.isoRegNo}>
        <input
          className={inp}
          value={form.isoRegNo}
          placeholder="ISO number"
          onChange={(e) => set("isoRegNo", e.target.value)}
        />
      </Field>

      <Field label="Niti Aayog No." error={errors.nitiAayog}>
        <input
          className={inp}
          value={form.nitiAayog}
          placeholder="Niti Aayog number"
          onChange={(e) => set("nitiAayog", e.target.value)}
        />
      </Field>

      <Field label="Managed By" error={errors.managedBy}>
        <input
          className={inp}
          value={form.managedBy}
          placeholder="e.g. School Trust Name"
          onChange={(e) => set("managedBy", e.target.value)}
        />
      </Field>

      <div className="col-span-2">
        <Field label="Reg. Info" error={errors.regInfo}>
          <input
            className={inp}
            value={form.regInfo}
            placeholder="Additional registration info"
            onChange={(e) => set("regInfo", e.target.value)}
          />
        </Field>
      </div>

      <SectionHead label="Contact Person 1" />

      <Field label="Name" error={errors.contactPerson1_name}>
        <input
          className={inp}
          value={form.contactPerson1.name}
          placeholder="Full name"
          onChange={(e) => setCP("contactPerson1", "name", e.target.value)}
        />
      </Field>

      <Field label="Designation" error={errors.contactPerson1_designation}>
        <input
          className={inp}
          value={form.contactPerson1.designation}
          placeholder="e.g. Principal"
          onChange={(e) =>
            setCP("contactPerson1", "designation", e.target.value)
          }
        />
      </Field>

      <Field label="Contact No." error={errors.contactPerson1_contactNo}>
        <input
          className={inp}
          type="tel"
          value={form.contactPerson1.contactNo}
          placeholder="10-digit"
          onChange={(e) =>
            setCP(
              "contactPerson1",
              "contactNo",
              e.target.value.replace(/\D/g, "").slice(0, 10),
            )
          }
        />
      </Field>

      <Field label="Email" error={errors.contactPerson1_email}>
        <input
          className={inp}
          type="email"
          value={form.contactPerson1.email}
          placeholder="Email"
          onChange={(e) => setCP("contactPerson1", "email", e.target.value)}
        />
      </Field>

      <SectionHead label="Contact Person 2 (Optional)" />

      <Field label="Name" error={errors.contactPerson2_name}>
        <input
          className={inp}
          value={form.contactPerson2.name}
          placeholder="Full name"
          onChange={(e) => setCP("contactPerson2", "name", e.target.value)}
        />
      </Field>

      <Field label="Designation" error={errors.contactPerson2_designation}>
        <input
          className={inp}
          value={form.contactPerson2.designation}
          placeholder="e.g. Director"
          onChange={(e) =>
            setCP("contactPerson2", "designation", e.target.value)
          }
        />
      </Field>

      <Field label="Contact No." error={errors.contactPerson2_contactNo}>
        <input
          className={inp}
          type="tel"
          value={form.contactPerson2.contactNo}
          placeholder="10-digit"
          onChange={(e) =>
            setCP(
              "contactPerson2",
              "contactNo",
              e.target.value.replace(/\D/g, "").slice(0, 10),
            )
          }
        />
      </Field>

      <Field label="Email" error={errors.contactPerson2_email}>
        <input
          className={inp}
          type="email"
          value={form.contactPerson2.email}
          placeholder="Email"
          onChange={(e) => setCP("contactPerson2", "email", e.target.value)}
        />
      </Field>
    </div>
  );

  const renderSmtp = () => (
    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
      <div className="col-span-2 flex items-center gap-3">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={form.useCustomSmtp}
            onChange={(e) => set("useCustomSmtp", e.target.checked)}
          />
          <div className="w-10 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-[#0c3b73] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0c3b73]" />
        </label>
        <span className="text-sm text-gray-600">
          Use Custom SMTP for this Company
        </span>
      </div>

      {!form.useCustomSmtp && (
        <div className="col-span-2">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-700">
            This company will use the <strong>global platform SMTP</strong> from
            your .env file for all emails. Enable custom SMTP to use a separate
            email account for this company.
          </div>
        </div>
      )}

      {form.useCustomSmtp && (
        <>
          {editData?.smtp?.has_pass && !form.smtpPass && (
            <div className="col-span-2">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-xs text-green-700">
                SMTP password is already configured. Leave the password field
                empty to keep the existing one, or enter a new password to
                change it.
              </div>
            </div>
          )}

          <Field label="SMTP Host" error={errors.smtpHost}>
            <input
              className={inp}
              value={form.smtpHost}
              placeholder="e.g. smtp.gmail.com"
              onChange={(e) => set("smtpHost", e.target.value)}
            />
          </Field>

          <Field label="SMTP Port" error={errors.smtpPort}>
            <input
              className={inp}
              type="number"
              value={form.smtpPort}
              placeholder="587"
              onChange={(e) => set("smtpPort", e.target.value)}
            />
          </Field>

          <Field label="SMTP Username / Email" error={errors.smtpUser}>
            <input
              className={inp}
              value={form.smtpUser}
              placeholder="your-email@gmail.com"
              onChange={(e) => set("smtpUser", e.target.value)}
            />
          </Field>

          <Field label="SMTP Password" error={errors.smtpPass}>
            <input
              className={inp}
              type="password"
              value={form.smtpPass}
              placeholder={
                editData?.smtp?.has_pass
                  ? "••••••••  (leave empty to keep)"
                  : "App password"
              }
              onChange={(e) => set("smtpPass", e.target.value)}
            />
          </Field>

          <Field label="From Email" error={errors.smtpFrom}>
            <input
              className={inp}
              value={form.smtpFrom}
              placeholder="e.g. Stanstead Immigration <info@stanstead.com>"
              onChange={(e) => set("smtpFrom", e.target.value)}
            />
          </Field>

          <div className="flex items-center gap-3">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={form.smtpSecure}
                onChange={(e) => set("smtpSecure", e.target.checked)}
              />
              <div className="w-10 h-5 bg-gray-300 peer-focus:ring-2 peer-focus:ring-[#0c3b73] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#0c3b73]" />
            </label>
            <span className="text-sm text-gray-600">SSL/TLS (port 465)</span>
          </div>
        </>
      )}
    </div>
  );

  /* ── Tabs config ── */
  const TABS = [
    { id: "identity", label: "Identity", icon: Building2 },
    { id: "address", label: "Address", icon: MapPin },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "smtp", label: "Email / SMTP", icon: Mail },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={760}
      centered
      destroyOnClose
      title={
        <div className="flex items-center gap-2">
          <Building2 size={18} className="text-[#0c3b73]" />
          <span className="font-semibold text-gray-800">
            {isEdit ? "Edit School" : "Register New School"}
          </span>
        </div>
      }
    >
      {/* Tab bar */}
      <div className="flex gap-1 border-b border-gray-200 mb-4 -mx-1 overflow-x-auto">
        {TABS.map((t) => (
          <TabBtn
            key={t.id}
            active={activeTab === t.id}
            onClick={() => setActiveTab(t.id)}
            icon={t.icon}
            label={t.label}
          />
        ))}
      </div>

      {/* Tab content */}
      <div className="max-h-[60vh] overflow-y-auto pr-1">
        {activeTab === "identity" && renderIdentity()}
        {activeTab === "address" && renderAddress()}
        {activeTab === "settings" && renderSettings()}
        {activeTab === "smtp" && renderSmtp()}
      </div>

      {/* Footer */}
      <div className="flex justify-between items-center mt-5 pt-4 border-t border-gray-100">
        {/* Tab navigation arrows */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              const idx = TABS.findIndex((t) => t.id === activeTab);
              if (idx > 0) setActiveTab(TABS[idx - 1].id);
            }}
            disabled={activeTab === TABS[0].id}
            className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition"
          >
            ← Previous
          </button>
          <button
            type="button"
            onClick={() => {
              const idx = TABS.findIndex((t) => t.id === activeTab);
              if (idx < TABS.length - 1) setActiveTab(TABS[idx + 1].id);
            }}
            disabled={activeTab === TABS[TABS.length - 1].id}
            className="px-3 py-1.5 text-xs border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 transition"
          >
            Next →
          </button>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="px-6 py-2 text-sm bg-[#0c3b73] hover:bg-[#0a2f5c] text-white rounded-lg flex items-center gap-2 disabled:opacity-60 transition"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            {loading
              ? isEdit
                ? "Updating..."
                : "Registering..."
              : isEdit
                ? "Update School"
                : "Register School"}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default HomeCreateModal;
