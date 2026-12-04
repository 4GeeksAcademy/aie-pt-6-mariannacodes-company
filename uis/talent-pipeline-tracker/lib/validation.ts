export interface CandidateFormValues {
  full_name: string;
  email: string;
  phone: string;
  position: string;
  experience_years: string;
  linkedin_url: string;
  cv_url: string;
}

export type CandidateFormErrors = Partial<
  Record<keyof CandidateFormValues, string>
>;

const isValidUrl = (value: string): boolean => /^https?:\/\//i.test(value);

export const validateCandidate = (
  values: CandidateFormValues,
): CandidateFormErrors => {
  const errors: CandidateFormErrors = {};
  if (values.full_name.trim().split(/\s+/).length < 2) {
    errors.full_name = "Introduce nombre y apellido.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = "Introduce un email válido (ej.: nombre@correo.com).";
  }
  if (
    !/^\+?[\d\s()-]+$/.test(values.phone.trim()) ||
    values.phone.replace(/\D/g, "").length < 7
  ) {
    errors.phone = "Introduce un teléfono válido (ej.: +57 300 123 4567).";
  }
  if (!values.position.trim()) {
    errors.position = "Indica el puesto.";
  }
  const experience = Number(values.experience_years);
  if (
    !values.experience_years.trim() ||
    !Number.isInteger(experience) ||
    experience < 0 ||
    experience > 60
  ) {
    errors.experience_years =
      "Indica los años de experiencia (número entre 0 y 60).";
  }
  if (values.linkedin_url.trim() && !isValidUrl(values.linkedin_url.trim())) {
    errors.linkedin_url =
      "Introduce una URL válida (debe empezar por https://).";
  }
  if (values.cv_url.trim() && !isValidUrl(values.cv_url.trim())) {
    errors.cv_url = "Introduce una URL válida (debe empezar por https://).";
  }
  return errors;
};
