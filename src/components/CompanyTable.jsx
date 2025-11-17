// src/components/CompanyTable.jsx
import React from "react";
import PropTypes from "prop-types";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import TableSortLabel from "@mui/material/TableSortLabel";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";


export default function CompanyTable({
  companies = [],
  onSortChange = null,
  sortBy = "name",
  order = "asc"
}) {
  const handleSort = (field) => {
    if (typeof onSortChange === "function") onSortChange(field);
  };

  const renderHeaderCell = (label, field, numeric = false) => {
    const active = sortBy === field;
    return (
      <TableCell
        sortDirection={active ? order : false}
        align={numeric ? "right" : "left"}
        sx={{ fontWeight: 600 }}
      >
        {onSortChange ? (
          <TableSortLabel
            active={active}
            direction={active ? order : "asc"}
            onClick={() => handleSort(field)}
            aria-label={`Sort by ${label}`}
          >
            <Typography variant="body2" component="span">
              {label}
            </Typography>
          </TableSortLabel>
        ) : (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {label}
          </Typography>
        )}
      </TableCell>
    );
  };

  return (
    <TableContainer component={Paper} variant="outlined">
      <Box sx={{ overflowX: "auto" }}>
        <Table aria-label="Companies table" size="medium">
          <TableHead>
            <TableRow>
              {renderHeaderCell("Name", "name", false)}
              {renderHeaderCell("Industry", "industry", false)}
              {renderHeaderCell("Location", "location", false)}
              {renderHeaderCell("Employees", "employees", true)}
            </TableRow>
          </TableHead>

          <TableBody>
            {companies?.length > 0 ? (
              companies?.map((company) => (
                <TableRow key={company?.id ?? company?.name} hover>
                  <TableCell component="th" scope="row">
                    <Typography variant="body2">{company?.name ?? "-"}</Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">{company?.industry ?? "-"}</Typography>
                  </TableCell>

                  <TableCell>
                    <Typography variant="body2">{company?.location ?? "-"}</Typography>
                  </TableCell>

                  <TableCell align="right">
                    <Typography variant="body2">
                      {company?.employees != null ? company.employees : "-"}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography variant="body2" color="text.secondary">
                    No companies to display.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Box>
    </TableContainer>
  );
}

CompanyTable.propTypes = {
  companies: PropTypes.array,
  onSortChange: PropTypes.func,
  sortBy: PropTypes.string,
  order: PropTypes.oneOf(["asc", "desc"])
};
