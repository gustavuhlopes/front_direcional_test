import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Box,
  Chip,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import type { ApartmentsTableProps } from "../../models/models";
const ApartmentsTable: React.FC<ApartmentsTableProps> = ({
  apartments = [],
  onEdit,
  onDelete,
}) => {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    switch (status) {
      case 'available':
        return 'success';
      case 'reserved':
        return 'warning';
      case 'sold':
        return 'error';
      case 'maintenance':
        return 'info';
      default:
        return 'default';
    }
  };
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available':
        return 'Disponível';
      case 'reserved':
        return 'Reservado';
      case 'sold':
        return 'Vendido';
      case 'maintenance':
        return 'Manutenção';
      default:
        return status;
    }
  };
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="tabela de apartamentos">
        <TableHead>
          <TableRow>
            <TableCell>Número</TableCell>
            <TableCell>Andar</TableCell>
            <TableCell>Quartos</TableCell>
            <TableCell>Área (m²)</TableCell>
            <TableCell>Preço</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Ações</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {apartments && apartments.length > 0 ? apartments.map((apartment) => (
            <TableRow key={apartment.id}>
              <TableCell component="th" scope="row">
                {apartment.number}
              </TableCell>
              <TableCell>{apartment.floor}º</TableCell>
              <TableCell>{apartment.bedrooms}</TableCell>
              <TableCell>{apartment.area} m²</TableCell>
              <TableCell>{formatCurrency(apartment.price)}</TableCell>
              <TableCell>
                <Chip
                  label={getStatusLabel(apartment.status)}
                  color={getStatusColor(apartment.status)}
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
                <Box>
                  <IconButton
                    onClick={() => onEdit(apartment)}
                    aria-label="editar"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => onDelete(apartment)}
                    aria-label="deletar"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={6} align="center">
                Nenhum apartamento encontrado
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
export default ApartmentsTable;
