import React, { useState, useEffect } from "react";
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
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import type { ReservationsTableProps, Cliente, Apartamento } from "../../models/models";
import clientsService from "../../services/clientsService";
import apartmentsService from "../../services/apartmentsService";
const ReservationsTable: React.FC<ReservationsTableProps> = ({
  reservations = [],
  onEdit,
  onDelete,
}) => {
  const [clients, setClients] = useState<Cliente[]>([]);
  const [apartments, setApartments] = useState<Apartamento[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  useEffect(() => {
    const loadData = async () => {
      setLoadingData(true);
      try {
        const [clientsData, apartmentsData] = await Promise.all([
          clientsService.getAll(0, 1000),
          apartmentsService.getAll(0, 1000)
        ]);
        setClients(clientsData);
        setApartments(apartmentsData);
      } catch (error) {
        console.error('Erro ao carregar dados:', error);
      } finally {
        setLoadingData(false);
      }
    };
    loadData();
  }, []);
  const getClientName = (clientId: string): React.ReactNode => {
    if (loadingData) return <CircularProgress size={16} />;
    const client = clients.find(c => c.id.toString() === clientId);
    return client ? client.nome : `Cliente ID: ${clientId}`;
  };
  const getApartmentNumber = (apartmentId: string): React.ReactNode => {
    if (loadingData) return <CircularProgress size={16} />;
    const apartment = apartments.find(a => a.id.toString() === apartmentId);
    return apartment ? `Apt ${apartment.numero}` : `Apartamento ID: ${apartmentId}`;
  };
  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };
  const getStatusColor = (status: string): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    switch (status) {
      case 'active':
        return 'success';
      case 'expired':
        return 'error';
      case 'cancelled':
        return 'default';
      case 'converted':
        return 'info';
      default:
        return 'default';
    }
  };
  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativa';
      case 'expired':
        return 'Expirada';
      case 'cancelled':
        return 'Cancelada';
      case 'converted':
        return 'Convertida';
      default:
        return status;
    }
  };
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="tabela de reservas">
        <TableHead>
          <TableRow>
            <TableCell>Cliente</TableCell>
            <TableCell>Apartamento</TableCell>
            <TableCell>Data da Reserva</TableCell>
            <TableCell>Status</TableCell>
            <TableCell align="right">Ações</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {reservations && reservations.length > 0 ? reservations.map((reservation) => (
            <TableRow key={reservation.id}>
              <TableCell component="th" scope="row">
                {getClientName(reservation.clientId)}
              </TableCell>
              <TableCell>
                {getApartmentNumber(reservation.apartmentId)}
              </TableCell>
              <TableCell>{formatDate(reservation.reservationDate)}</TableCell>
              <TableCell>
                <Chip
                  label={getStatusLabel(reservation.status)}
                  color={getStatusColor(reservation.status)}
                  size="small"
                />
              </TableCell>
              <TableCell align="right">
                <Box>
                  <IconButton
                    onClick={() => onEdit(reservation)}
                    aria-label="editar"
                    sx={{ mr: 1 }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => onDelete(reservation)}
                    aria-label="deletar"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={5} align="center">
                Nenhuma reserva encontrada
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
export default ReservationsTable;
