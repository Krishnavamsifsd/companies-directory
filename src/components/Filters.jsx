// src/components/Filters.jsx
import React, { useState, useMemo } from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import useMediaQuery from "@mui/material/useMediaQuery";
import FilterListIcon from "@mui/icons-material/FilterList";
import ClearIcon from "@mui/icons-material/Clear";
import CloseIcon from "@mui/icons-material/Close";
import Stack from "@mui/material/Stack";

/**
 * Full-width responsive filters:
 * - Desktop: CSS Grid row (search stretch + selects + RESET on right)
 * - Mobile: Filters button opens dialog, inline quick search shown beside it
 *
 * Props preserved from original component.
 */
export default function Filters({
  q,
  setQ,
  location,
  setLocation,
  industry,
  setIndustry,
  sortBy,
  setSortBy,
  order,
  setOrder,
  locationsList = [],
  industriesList = [],
}) {
  const isDesktop = useMediaQuery("(min-width:900px)");
  const [openMobile, setOpenMobile] = useState(false);

  // dialog temp state
  const [tempQ, setTempQ] = useState(q ?? "");
  const [tempLocation, setTempLocation] = useState(location ?? "");
  const [tempIndustry, setTempIndustry] = useState(industry ?? "");
  const [tempSortBy, setTempSortBy] = useState(sortBy ?? "name");
  const [tempOrder, setTempOrder] = useState(order ?? "asc");

  React.useEffect(() => setTempQ(q ?? ""), [q]);
  React.useEffect(() => setTempLocation(location ?? ""), [location]);
  React.useEffect(() => setTempIndustry(industry ?? ""), [industry]);
  React.useEffect(() => setTempSortBy(sortBy ?? "name"), [sortBy]);
  React.useEffect(() => setTempOrder(order ?? "asc"), [order]);

  const locOptions = useMemo(
    () => (Array.isArray(locationsList) ? locationsList : []),
    [locationsList]
  );
  const indOptions = useMemo(
    () => (Array.isArray(industriesList) ? industriesList : []),
    [industriesList]
  );

  const openDialog = () => setOpenMobile(true);
  const closeDialog = () => {
    setTempQ(q ?? "");
    setTempLocation(location ?? "");
    setTempIndustry(industry ?? "");
    setTempSortBy(sortBy ?? "name");
    setTempOrder(order ?? "asc");
    setOpenMobile(false);
  };
  const applyDialog = () => {
    setQ?.(tempQ);
    setLocation?.(tempLocation);
    setIndustry?.(tempIndustry);
    setSortBy?.(tempSortBy);
    setOrder?.(tempOrder);
    setOpenMobile(false);
  };

  const resetAll = () => {
    setQ?.("");
    setLocation?.("");
    setIndustry?.("");
    setSortBy?.("name");
    setOrder?.("asc");
    setTempQ("");
    setTempLocation("");
    setTempIndustry("");
    setTempSortBy("name");
    setTempOrder("asc");
  };

  // helper for display when select is empty
  const displayOrAll = (val, label = "All") => (val ? val : label);

  // ---------- Desktop full-width grid ----------
  const DesktopGrid = (
    <Box
      sx={{
        width: "100%",
        display: "grid",
        gridTemplateColumns: "1fr repeat(4, minmax(140px, 1fr)) auto",
        gap: 1,
        alignItems: "center",
      }}
    >
      <TextField
        fullWidth
        size="small"
        variant="outlined"
        label="Search"
        placeholder="Search name / industry / location"
        value={q ?? ""}
        onChange={(e) => setQ?.(e.target.value)}
        InputProps={{
          sx: { height: 44, width: "100%" }, // Increased width
          endAdornment: (
            <InputAdornment position="end">
              {q ? (
                <IconButton
                  size="small"
                  onClick={() => setQ?.("")}
                  aria-label="clear search"
                >
                  <ClearIcon fontSize="small" />
                </IconButton>
              ) : null}
            </InputAdornment>
          ),
        }}
      />

      {/* Location */}
      <FormControl size="small" fullWidth>
        <InputLabel id="filter-location-label">Location</InputLabel>
        <Select
          labelId="filter-location-label"
          label="Location"
          value={location ?? ""}
          onChange={(e) => setLocation?.(e.target.value)}
          renderValue={(v) => displayOrAll(v, "All")}
          sx={{ height: 44 }}
        >
          <MenuItem value="">All</MenuItem>
          {locOptions.map((loc) => (
            <MenuItem key={loc} value={loc}>
              {loc}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Industry */}
      <FormControl size="small" fullWidth>
        <InputLabel id="filter-industry-label">Industry</InputLabel>
        <Select
          labelId="filter-industry-label"
          label="Industry"
          value={industry ?? ""}
          onChange={(e) => setIndustry?.(e.target.value)}
          renderValue={(v) => displayOrAll(v, "All")}
          sx={{ height: 44 }}
        >
          <MenuItem value="">All</MenuItem>
          {indOptions.map((ind) => (
            <MenuItem key={ind} value={ind}>
              {ind}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      {/* Sort */}
      <FormControl size="small" fullWidth>
        <InputLabel id="filter-sortby-label">Sort</InputLabel>
        <Select
          labelId="filter-sortby-label"
          label="Sort"
          value={sortBy ?? "name"}
          onChange={(e) => setSortBy?.(e.target.value)}
          sx={{ height: 44 }}
        >
          <MenuItem value="name">Name</MenuItem>
          <MenuItem value="employees">Employees</MenuItem>
        </Select>
      </FormControl>

      {/* Order */}
      <FormControl size="small" fullWidth>
        <InputLabel id="filter-order-label">Order</InputLabel>
        <Select
          labelId="filter-order-label"
          label="Order"
          value={order ?? "asc"}
          onChange={(e) => setOrder?.(e.target.value)}
          sx={{ height: 44 }}
        >
          <MenuItem value="asc">Asc</MenuItem>
          <MenuItem value="desc">Desc</MenuItem>
        </Select>
      </FormControl>

  
    </Box>
  );

  // ---------- Mobile dialog content (same as before) ----------
  const MobileDialogContent = (
    <Box sx={{ width: { xs: "100%", sm: 420 }, px: 0 }}>
      <Stack spacing={1}>
        <TextField
          fullWidth
          size="small"
          label="Search"
          placeholder="Search name / industry / location"
          value={tempQ}
          onChange={(e) => setTempQ(e.target.value)}
          InputProps={{
            sx: { height: 44 },
            endAdornment: tempQ ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setTempQ("")}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />

        <FormControl fullWidth size="small">
          <InputLabel id="dialog-location-label">Location</InputLabel>
          <Select
            labelId="dialog-location-label"
            label="Location"
            value={tempLocation}
            onChange={(e) => setTempLocation(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {locOptions.map((loc) => (
              <MenuItem key={loc} value={loc}>
                {loc}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel id="dialog-industry-label">Industry</InputLabel>
          <Select
            labelId="dialog-industry-label"
            label="Industry"
            value={tempIndustry}
            onChange={(e) => setTempIndustry(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            {indOptions.map((ind) => (
              <MenuItem key={ind} value={ind}>
                {ind}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Stack direction="row" spacing={1}>
          <FormControl fullWidth size="small">
            <InputLabel id="dialog-sort-label">Sort</InputLabel>
            <Select
              labelId="dialog-sort-label"
              label="Sort"
              value={tempSortBy}
              onChange={(e) => setTempSortBy(e.target.value)}
            >
              <MenuItem value="name">Name</MenuItem>
              <MenuItem value="employees">Employees</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth size="small">
            <InputLabel id="dialog-order-label">Order</InputLabel>
            <Select
              labelId="dialog-order-label"
              label="Order"
              value={tempOrder}
              onChange={(e) => setTempOrder(e.target.value)}
            >
              <MenuItem value="asc">Asc</MenuItem>
              <MenuItem value="desc">Desc</MenuItem>
            </Select>
          </FormControl>
        </Stack>
      </Stack>
    </Box>
  );

  // ---------- Render ----------
  return (
    <Box sx={{ width: "100%" }}>
      {isDesktop ? (
        DesktopGrid
      ) : (
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            startIcon={<FilterListIcon />}
            variant="outlined"
            size="small"
            onClick={() => setOpenMobile(true)}
            sx={{ textTransform: "none" }}
          >
            Filters
          </Button>

          <TextField
            size="small"
            variant="outlined"
            placeholder="Search"
            value={q ?? ""}
            onChange={(e) => setQ?.(e.target.value)}
            sx={{ flex: 1, minWidth: 0 }}
            InputProps={{
              endAdornment: q ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setQ?.("")}>
                    <ClearIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Box>
      )}

      <Dialog open={openMobile} onClose={closeDialog} fullWidth maxWidth="xs">
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pr: 1,
          }}
        >
          Filters
          <IconButton size="small" onClick={closeDialog} aria-label="Close">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers>{MobileDialogContent}</DialogContent>

        <DialogActions sx={{ px: 2, pb: 2 }}>
          <Button
            onClick={() => {
              resetAll();
              setOpenMobile(false);
            }}
            color="inherit"
          >
            Reset
          </Button>
          <Box sx={{ flex: "1 1 0" }} />
          <Button onClick={closeDialog} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" onClick={applyDialog}>
            Apply
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

Filters.propTypes = {
  q: PropTypes.string,
  setQ: PropTypes.func,
  location: PropTypes.string,
  setLocation: PropTypes.func,
  industry: PropTypes.string,
  setIndustry: PropTypes.func,
  sortBy: PropTypes.string,
  setSortBy: PropTypes.func,
  order: PropTypes.string,
  setOrder: PropTypes.func,
  locationsList: PropTypes.array,
  industriesList: PropTypes.array,
};
