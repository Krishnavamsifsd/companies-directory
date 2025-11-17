// src/components/CompanyCards.jsx
import React from "react";
import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Stack from "@mui/material/Stack";
import IconButton from "@mui/material/IconButton";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";



export default function CompanyCards({ companies = [] }) {
  if (!Array.isArray(companies) || companies.length === 0) {
    return (
      <Box sx={{ py: 3, textAlign: "center" }}>
        <Typography variant="body2" color="text.secondary">
          No companies to display.
        </Typography>
      </Box>
    );
  }

  const initialsFromName = (name) => {
    const parts = (name ?? "").trim().split(/\s+/);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {companies?.map((company, idx) => {
        const id = company?.id ?? `${company?.name ?? "company"}-${idx}`;
        const name = company?.name ?? "—";
        const industry = company?.industry ?? "—";
        const location = company?.location ?? "—";
        const employees = company?.employees != null ? String(company.employees) : "—";

        return (
          <Card
            key={id}
            variant="outlined"
            sx={{
              display: "flex",
              gap: 2,
              p: 1.5,
              borderRadius: 2,
              transition: "transform 180ms ease, box-shadow 180ms ease",
              "&:hover": {
                transform: "translateY(-4px)",
                boxShadow: 5,
              },
            }}
          >
            <Avatar
              sx={{
                width: 56,
                height: 56,
                bgcolor: "primary.main",
                fontWeight: 700,
                mt: 0.5,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
              }}
            >
              {initialsFromName(name)}
            </Avatar>

            {/* Content */}
            <CardContent sx={{ p: 0, flex: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  {name}
                </Typography>

                <IconButton size="small">
                  <MoreVertIcon fontSize="small" />
                </IconButton>
              </Box>

              <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                <Chip label={industry} size="small" variant="outlined" />
              </Stack>

              <Box
                sx={{
                  display: "flex",
                  gap: 3,
                  alignItems: "center",
                  flexWrap: "wrap",
                  mt: 1.5,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <LocationOnIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {location}
                  </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <PeopleIcon fontSize="small" color="action" />
                  <Typography variant="body2" color="text.secondary">
                    {employees} employees
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        );
      })}
    </Box>
  );
}

CompanyCards.propTypes = {
  companies: PropTypes.array,
};
