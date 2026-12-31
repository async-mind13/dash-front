export const pretty = k => k === "doj" ? "Date of joining" : k.replace(/([A-Z])/g, " $1").toLowerCase().replace(/^./, c => c.toUpperCase()).replace(/ctc/i, "CTC");
export const withDefaults = (step, v = {}, initial = {}) => ({
  ...({ 1: { name: initial.name, mobile: initial.mobile, email: initial.email, fatherName: initial.fatherName, nationality: "Indian" },
    2: { sameAsPresent: "Yes" }, 3: { qualifications: [{ level: "Graduation" }] }, 4: { hasCertifications: "No" },
    5: { type: "Fresher", companyCount: "1" } }[step] || {}), ...v });
const formats = {
  pan: [/^[A-Z]{5}\d{4}[A-Z]$/, "Use the format ABCDE1234F"], aadhaar: [/^\d{12}$/, "Enter all 12 digits"],
  mobile: [/^\+?\d{8,15}$/, "Enter a valid mobile number"], email: [/^\S+@\S+\.\S+$/, "Enter a valid email"],
  pinCode: [/^\d{6}$/, "Enter a 6-digit PIN code"], passingYear: [/^(19|20)\d{2}$/, "Enter a 4-digit year"] };
export function requiredKeys(step, all, initial) {
  const v = withDefaults(step, all[step], initial), exp = withDefaults(5, all[5]).type === "Experienced";
  const indian = withDefaults(1, all[1]).nationality === "Indian";
  switch (Number(step)) {
    case 1: return ["name", "dob", "gender", "nationality", "maritalStatus", "mobile", "email", "fatherName", "motherName", ...(indian ? ["pan", "aadhaar"] : []), ...(v.maritalStatus === "Married" ? ["spouseName"] : [])];
    case 2: return ["pinCode", "house", "locality", "city", "district", "state"];
    case 3: return v.qualifications.flatMap((_, i) => ["level", "degree", "university", "passingYear", "percentage"].map(k => `qualifications.${i}.${k}`));
    case 4: return v.hasCertifications === "Yes" ? ["courseName"] : [];
    case 5: return exp ? ["overallExperience", ...Array.from({ length: Math.min(Number(v.companyCount), 2) }, (_, i) => ["employer", "designation", "doj", "endDate", "grossPay"].map(k => `companies.${i}.${k}`)).flat()] : [];
    case 6: return exp ? ["name", "mobile"] : [];
    case 7: return exp ? ["responsibilities", "reasonForLeaving"] : [];
    case 8: return ["expectedAnnualCTC", "joiningDate"];
    case 11: return ["consentPrivacy", "consentCommunication", "declarationAccepted", "place", "date"];
    default: return [];
  }
}
export function validate(step, all, initial) {
  const v = withDefaults(step, all[step], initial), errors = {};
  for (const key of requiredKeys(step, all, initial)) {
    const value = key.split(".").reduce((o, p) => o?.[p], v), name = key.split(".").pop(), f = formats[name];
    if (!String(value || "").trim()) errors[key] = "This field is required";
    else if (f && !f[0].test(String(value).trim())) errors[key] = f[1];
  }
  return errors;
}
