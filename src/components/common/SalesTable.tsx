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
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type { SalesTableProps, Cliente, Apartamento } from "../../models/models";
import clientsService from "../../services/clientsService";
import apartmentsService from "../../services/apartmentsService";
const SalesTable: React.FC<SalesTableProps> = ({
  sales = [],
  onDelete,
}) => {
  const [clients, setClients] = useState<Cliente[]>([]);
  const [apartments, setApartments] = useState<Apartamento[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [clientsData, apartmentsData] = await Promise.all([
          clientsService.getAll(),
          apartmentsService.getAll(),
        ]);
        setClients(clientsData);
        setApartments(apartmentsData);
      } catch (error) {
        console.error('Error loading data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);
  const getClientName = (clientId: string | number) => {
    const client = clients.find(c => c.id == clientId);
    return client ? client.nome : `ID: ${clientId}`;
  };
  const getApartmentNumber = (apartmentId: string | number) => {
    const apartment = apartments.find(a => a.id == apartmentId);
    return apartment ? `${apartment.numero}` : `ID: ${apartmentId}`;
  };
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };
  return (
    <TableContainer component={Paper}>
      <Table sx={{ minWidth: 650 }} aria-label="tabela de vendas">
        <TableHead>
          <TableRow>
            <TableCell>Cliente</TableCell>
            <TableCell>Apartamento</TableCell>
            <TableCell>Valor da Venda</TableCell>
            <TableCell>Forma de Pagamento</TableCell>
            <TableCell align="right">Ações</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={5} align="center">
                <CircularProgress size={24} />
              </TableCell>
            </TableRow>
          ) : sales && sales.length > 0 ? sales.map((sale) => (
            <TableRow key={sale.id}>
              <TableCell component="th" scope="row">
                {getClientName((sale.clientId || sale.cliente_id) as string | number)}
              </TableCell>
              <TableCell>
                {getApartmentNumber((sale.apartmentId || sale.apartamento_id) as string | number)}
              </TableCell>
              <TableCell>{formatCurrency(Number(sale.totalPrice ?? sale.valor_venda ?? 0))}</TableCell>
              <TableCell>{sale.paymentMethod || 'N/A'}</TableCell>
              <TableCell align="right">
                <Box>
                  <IconButton
                    onClick={() => onDelete(sale)}
                    aria-label="deletar"
                    color="error"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={5} align="center">
                Nenhuma venda encontrada
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
};
export default SalesTable;
