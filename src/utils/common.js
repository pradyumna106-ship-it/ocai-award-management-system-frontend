export const unwrap = (response, key) => {
  const payload = response?.data?.data ?? response?.data;
  return key ? (payload?.[key] ?? payload ?? []) : payload;
};

export const normalizeStatus = (value = "Pending") =>
  value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();

export const formatDate = (value) =>
  value ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value)) : "—";
