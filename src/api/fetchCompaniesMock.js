const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default async function fetchCompaniesMock({
  q = "",
  location = "",
  industry = "",
  sortBy = "name",
  order = "asc",
  page = 1,
  limit = 6,
  latency = 300, // small artificial delay to show loading states
} = {}) {
  if (latency > 0) await delay(latency);

  const response = await fetch("/companies.json");
  if (!response?.ok) throw new Error("Failed to load companies data");

  const jsonData = await response.json();
  const allCompanies = jsonData?.companies ?? [];

  let filtered = [...allCompanies];

  const query = (q ?? "").trim().toLowerCase();
  if (query) {
    filtered = filtered.filter((company) => {
      const name = company?.name?.toLowerCase() ?? "";
      const ind = company?.industry?.toLowerCase() ?? "";
      const loc = company?.location?.toLowerCase() ?? "";
      return name.includes(query) || ind.includes(query) || loc.includes(query);
    });
  }

  if (location) {
    filtered = filtered.filter(
      (company) => (company?.location ?? "") === location
    );
  }

  if (industry) {
    filtered = filtered.filter(
      (company) => (company?.industry ?? "") === industry
    );
  }

  filtered.sort((a, b) => {
    const aVal = a?.[sortBy];
    const bVal = b?.[sortBy];

    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return order === "asc" ? -1 : 1;
    if (bVal == null) return order === "asc" ? 1 : -1;

    if (typeof aVal === "number" && typeof bVal === "number") {
      return order === "asc" ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal).toLowerCase();
    const bStr = String(bVal).toLowerCase();

    if (aStr < bStr) return order === "asc" ? -1 : 1;
    if (aStr > bStr) return order === "asc" ? 1 : -1;
    return 0;
  });

  const total = filtered.length;
  const currentPage = Math.max(1, page || 1);
  const pageSize = Math.max(1, limit || 6);

  const start = (currentPage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  return {
    items: paginated,
    total,
  };
}
