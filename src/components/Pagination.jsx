import React, { useMemo } from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import LastPageIcon from "@mui/icons-material/LastPage";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

export default function Pagination({ page, setPage, total, limit }) {
  const totalPages = Math.max(1, Math.ceil((total ?? 0) / (limit || 1)));

  const visiblePages = useMemo(() => {
    const maxVisible = 5;
    let start = Math.max(1, page - Math.floor(maxVisible / 2));
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }
    const pages = [];
    for (let p = start; p <= end; p++) pages.push(p);
    return pages;
  }, [page, totalPages]);

  const goFirst = () => setPage(1);
  const goPrev = () => setPage((prev) => Math.max(1, prev - 1));
  const goNext = () => setPage((prev) => Math.min(totalPages, prev + 1));
  const goLast = () => setPage(totalPages);
  const goPage = (p) => setPage(Math.min(Math.max(1, p), totalPages));

  return (
    <Box
      component="nav"
      aria-label="Pagination"
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        flexWrap: "wrap",
        justifyContent: "space-between",
      }}
    >
      <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
        <IconButton
          onClick={goFirst}
          aria-label="Go to first page"
          size="small"
          disabled={page === 1}
        >
          <FirstPageIcon fontSize="small" />
        </IconButton>

        <IconButton
          onClick={goPrev}
          aria-label="Go to previous page"
          size="small"
          disabled={page === 1}
        >
          <ChevronLeftIcon fontSize="small" />
        </IconButton>

        {visiblePages?.map((p) => (
          <Button
            key={p}
            variant={p === page ? "contained" : "outlined"}
            color={p === page ? "primary" : "inherit"}
            onClick={() => goPage(p)}
            size="small"
            aria-current={p === page ? "page" : undefined}
          >
            {p}
          </Button>
        ))}

        <IconButton
          onClick={goNext}
          aria-label="Go to next page"
          size="small"
          disabled={page === totalPages}
        >
          <ChevronRightIcon fontSize="small" />
        </IconButton>

        <IconButton
          onClick={goLast}
          aria-label="Go to last page"
          size="small"
          disabled={page === totalPages}
        >
          <LastPageIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Typography variant="body2" color="text.secondary">
          Page {page} of {totalPages}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          • {total ?? 0} items
        </Typography>
      </Box>
    </Box>
  );
}

Pagination.propTypes = {
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  total: PropTypes.number.isRequired,
  limit: PropTypes.number.isRequired,
};
