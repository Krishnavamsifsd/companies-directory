// src/pages/CompaniesPage.jsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import Container from "@mui/material/Container";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";
import Skeleton from "@mui/material/Skeleton";
import Divider from "@mui/material/Divider";
import Snackbar from "@mui/material/Snackbar";
import MuiAlert from "@mui/material/Alert";

import Filters from "../components/Filters";
import CompanyTable from "../components/CompanyTable";
import CompanyCards from "../components/CompanyCards";
import Pagination from "../components/Pagination";

import fetchCompaniesMock from "../api/fetchCompaniesMock";
import useDebounce from "../hooks/useDebounce";

function readQueryParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    q: params.get("q") ?? "",
    location: params.get("location") ?? "",
    industry: params.get("industry") ?? "",
    sort: params.get("sort") ?? "name",
    order: params.get("order") ?? "asc",
    page: (() => {
      const p = parseInt(params.get("page") ?? "", 10);
      return Number.isFinite(p) && p > 0 ? p : 1;
    })(),
  };
}

function writeQueryParams({
  q,
  location,
  industry,
  sort,
  order,
  page,
  includePage = false,
}) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (location) params.set("location", location);
  if (industry) params.set("industry", industry);
  if (sort) params.set("sort", sort);
  if (order) params.set("order", order);
  if (includePage && page && page > 1) params.set("page", String(page));
  const newPath = params.toString()
    ? `${window.location.pathname}?${params.toString()}`
    : window.location.pathname;
  window.history.replaceState(null, "", newPath);
}

export default function CompaniesPage() {
  const initial = readQueryParams();

  const [searchQuery, setSearchQuery] = useState(initial?.q);
  const [selectedLocation, setSelectedLocation] = useState(initial?.location);
  const [selectedIndustry, setSelectedIndustry] = useState(initial?.industry);
  const [sortField, setSortField] = useState(initial?.sort);
  const [sortOrder, setSortOrder] = useState(initial?.order);

  const pageSize = 6;
  const [currentPage, setCurrentPage] = useState(initial.page);

  const [companies, setCompanies] = useState([]);
  const [totalItems, setTotalItems] = useState(0);

  const [isInitialLoading, setIsInitialLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  const [availableLocations, setAvailableLocations] = useState([]);
  const [availableIndustries, setAvailableIndustries] = useState([]);

  const [showNoDataSnack, setShowNoDataSnack] = useState(false);

  const isDesktop = useMediaQuery("(min-width:900px)");

  const debouncedSearch = useDebounce(searchQuery, 300);

  const [hasMore, setHasMore] = useState(true);
  const sentinelRef = useRef(null);
  const loadingRef = useRef(false); 

  // keep track of last written URL params to avoid unnecessary writes
  const lastWrittenParams = useRef({
    q: initial.q,
    location: initial.location,
    industry: initial.industry,
    sort: initial.sort,
    order: initial.order,
    page: initial.page,
  });

  // desktopFetch replaces the items, mobileFetch can append
  const fetchPage = useCallback(
    async ({ page = 1, append = false, latency = 180 } = {}) => {
      // prevent concurrent loads
      if (loadingRef.current) return;
      loadingRef.current = true;
      if (append) setIsLoadingMore(true);
      else setIsInitialLoading(true);

      setErrorMessage(null);

      try {
        const res = await fetchCompaniesMock({
          q: debouncedSearch,
          location: selectedLocation,
          industry: selectedIndustry,
          sortBy: sortField,
          order: sortOrder,
          page,
          limit: pageSize,
          latency,
        });

        const fetched = res?.items ?? [];
        const total = res?.total ?? 0;

        if (append) {
          setCompanies((prev) => {
            const existingIds = new Set(prev.map((i) => i?.id));
            const newItems = fetched.filter((it) => !existingIds.has(it?.id));
            return [...prev, ...newItems];
          });
        } else {
          setCompanies(fetched);
        }

        setTotalItems(total);
        const totalLoaded =
          (append ? companies?.length ?? 0 : 0) + fetched.length;
        setHasMore(totalLoaded < total);

        if (!append && (fetched?.length ?? 0) === 0) {
          setShowNoDataSnack(true);
        }

        if (
          (availableLocations?.length ?? 0) === 0 ||
          (availableIndustries?.length ?? 0) === 0
        ) {
          try {
            const allRes = await fetchCompaniesMock({
              page: 1,
              limit: 1000,
              latency: 0,
            });
            const allItems = allRes?.items ?? [];
            setAvailableLocations(
              Array.from(new Set(allItems.map((c) => c.location)))
                .filter(Boolean)
                .sort()
            );
            setAvailableIndustries(
              Array.from(new Set(allItems.map((c) => c.industry)))
                .filter(Boolean)
                .sort()
            );
          } catch {
            // ignore
          }
        }
      } catch (err) {
        setErrorMessage(err?.message ?? "Failed to load companies");
      } finally {
        loadingRef.current = false;
        if (append) setIsLoadingMore(false);
        else setIsInitialLoading(false);
      }
    },
    [
      debouncedSearch,
      selectedLocation,
      selectedIndustry,
      sortField,
      sortOrder,
      companies?.length,
      availableLocations?.length,
      availableIndustries?.length,
    ]
  );


  useEffect(() => {
    if (isDesktop) {
      fetchPage({ page: currentPage, append: false });
      writeQueryParams({
        q: searchQuery || "",
        location: selectedLocation || "",
        industry: selectedIndustry || "",
        sort: sortField || "name",
        order: sortOrder || "asc",
        page: currentPage || 1,
        includePage: true,
      });
    } else {
      setCompanies([]);
      setHasMore(true);
      fetchPage({ page: 1, append: false });
      writeQueryParams({
        q: searchQuery || "",
        location: selectedLocation || "",
        industry: selectedIndustry || "",
        sort: sortField || "name",
        order: sortOrder || "asc",
        includePage: false,
      });
    }
  }, [isDesktop]);

  // When filter/sort changes: reset page behavior depending on mode
  useEffect(() => {
    if (isDesktop) {
      setCurrentPage(1);
      fetchPage({ page: 1, append: false });
    } else {
      setCompanies([]);
      setHasMore(true);
      fetchPage({ page: 1, append: false });
    }
    writeQueryParams({
      q: searchQuery || "",
      location: selectedLocation || "",
      industry: selectedIndustry || "",
      sort: sortField || "name",
      order: sortOrder || "asc",
      page: isDesktop ? currentPage || 1 : undefined,
      includePage: Boolean(isDesktop),
    });
  }, [
    debouncedSearch,
    selectedLocation,
    selectedIndustry,
    sortField,
    sortOrder,
  ]);

  useEffect(() => {
    if (!isDesktop) return;
    fetchPage({ page: currentPage, append: false });
    writeQueryParams({
      q: searchQuery || "",
      location: selectedLocation || "",
      industry: selectedIndustry || "",
      sort: sortField || "name",
      order: sortOrder || "asc",
      page: currentPage || 1,
      includePage: true,
    });
  }, [currentPage, isDesktop]);

  useEffect(() => {
    if (isDesktop) return; // only for mobile infinite scroll
    const el = sentinelRef.current;
    if (!el) return;
    if (!hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !loadingRef.current && hasMore) {
            // load next mobile page (append)
            const nextPage =
              (Math.max(1, Math.floor((companies?.length ?? 0) / pageSize)) ||
                1) + 1;
            fetchPage({ page: nextPage, append: true });
          }
        });
      },
      { root: null, rootMargin: "200px", threshold: 0.1 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [isDesktop, hasMore, companies?.length, fetchPage]);

  const handleSortFieldChange = (field) => {
    if (sortField === field)
      setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
    else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedLocation("");
    setSelectedIndustry("");
    setSortField("name");
    setSortOrder("asc");
    if (isDesktop) {
      setCurrentPage(1);
      writeQueryParams({
        q: "",
        location: "",
        industry: "",
        sort: "name",
        order: "asc",
        page: 1,
        includePage: true,
      });
    } else {
      setCompanies([]);
      setHasMore(true);
      writeQueryParams({
        q: "",
        location: "",
        industry: "",
        sort: "name",
        order: "asc",
        includePage: false,
      });
    }
  };

  const retryInitial = () => {
    if (isDesktop) fetchPage({ page: currentPage, append: false, latency: 0 });
    else fetchPage({ page: 1, append: false, latency: 0 });
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="lg" sx={{ maxWidth: 1100 }}>
        <Paper elevation={3} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
          <Box sx={{ mb: 1.5 }}>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              Companies Directory
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {isDesktop
                ? "Desktop: paginated view"
                : "Mobile: infinite scroll (scroll to load more)"}
            </Typography>
          </Box>

          {/* filters */}
          <Box sx={{ mt: 2 }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                justifyContent: "space-between",
                flexWrap: "wrap",
              }}
            >
              <Box sx={{ flex: "1 1 0" }}>
                <Filters
                  q={searchQuery}
                  setQ={setSearchQuery}
                  location={selectedLocation}
                  setLocation={setSelectedLocation}
                  industry={selectedIndustry}
                  setIndustry={setSelectedIndustry}
                  sortBy={sortField}
                  setSortBy={setSortField}
                  order={sortOrder}
                  setOrder={setSortOrder}
                  locationsList={availableLocations}
                  industriesList={availableIndustries}
                  compact
                />
              </Box>

              <Box sx={{ ml: 2 }}>
                <Button
                  variant="text"
                  onClick={handleResetFilters}
                  sx={{ textTransform: "none" }}
                >
                  RESET
                </Button>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* content */}
          {isInitialLoading ? (
            <Box>
              <Skeleton
                variant="rectangular"
                height={48}
                sx={{ borderRadius: 1, mb: 1 }}
              />
              <Skeleton
                variant="rectangular"
                height={48}
                sx={{ borderRadius: 1, mb: 1 }}
              />
              <Skeleton
                variant="rectangular"
                height={48}
                sx={{ borderRadius: 1 }}
              />
            </Box>
          ) : errorMessage ? (
            <Alert
              severity="error"
              action={<Button onClick={retryInitial}>Retry</Button>}
            >
              {errorMessage}
            </Alert>
          ) : (
            <>
              {isDesktop ? (
                <>
                  <CompanyTable
                    companies={companies ?? []}
                    onSortChange={handleSortFieldChange}
                    sortBy={sortField}
                    order={sortOrder}
                  />
                  <Box sx={{ mt: 2 }}>
                    <Pagination
                      page={currentPage}
                      setPage={setCurrentPage}
                      total={totalItems ?? 0}
                      limit={pageSize}
                    />
                  </Box>
                </>
              ) : (
                <>
                  <CompanyCards companies={companies ?? []} />
                  <Box ref={sentinelRef} sx={{ height: 1, mt: 2 }} />
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      mt: 1,
                    }}
                  >
                    {isLoadingMore && <CircularProgress size={20} />}
                    {!isLoadingMore &&
                      !hasMore &&
                      (companies?.length ?? 0) > 0 && (
                        <Typography variant="body2" color="text.secondary">
                          You've reached the end
                        </Typography>
                      )}
                  </Box>
                </>
              )}
            </>
          )}
        </Paper>
      </Container>

      {/* no-data snackbar */}
      <Snackbar
        open={showNoDataSnack}
        autoHideDuration={2200}
        onClose={() => setShowNoDataSnack(false)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <MuiAlert
          elevation={6}
          variant="filled"
          severity="warning"
          onClose={() => setShowNoDataSnack(false)}
          sx={{ width: "100%" }}
        >
          No companies found for the selected filters.
        </MuiAlert>
      </Snackbar>
    </Box>
  );
}
