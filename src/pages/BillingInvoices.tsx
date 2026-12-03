import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Loader2, Eye, FileText, TrendingUp, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EnhancedTable } from '@/components/enhanced-table/EnhancedTable';
import { Toaster } from '@/components/ui/sonner';
import { BillingInvoicesFilterModal } from '@/components/BillingInvoicesFilterModal';
import axios from 'axios';
import { toast } from 'sonner';
import { getFullUrl, getAuthHeader, API_CONFIG } from "@/config/apiConfig";
import { useDynamicPermissions } from "@/hooks/useDynamicPermissions";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const ITEMS_PER_PAGE = 10;

interface BillingInvoice {
  id: number;
  bill_number: string;
  due_date: string;
  total_amount: number;
  status: string;
  note: string | null;
}

export default function BillingInvoices() {
  const navigate = useNavigate();
  const { shouldShow } = useDynamicPermissions();
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // Stats

  // Cleanup body overflow styles when component mounts
  useEffect(() => {
    document.body.style.overflow = 'unset';
    document.body.style.paddingRight = '0px';
    return () => {
      document.body.style.overflow = 'unset';
      document.body.style.paddingRight = '0px';
    };
  }, []);

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const token = API_CONFIG.TOKEN || "";
      const orgId = localStorage.getItem("org_id") || sessionStorage.getItem("org_id") || "71";
      const url = getFullUrl(`/admin/organization_invoices?organization_id=${orgId}&token=${token}`);
      const response = await axios.get(url, { headers: { Authorization: getAuthHeader() } });
      setInvoices(response.data?.bills ?? []);
      setCurrentPage(1);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  const isOverdue = (b: BillingInvoice) =>
    b.status?.toLowerCase() !== 'paid' && !!b.due_date && new Date(b.due_date) < new Date(new Date().toDateString());
  const totalInvoices = invoices.length;
  const paidInvoices = invoices.filter((b) => b.status?.toLowerCase() === 'paid').length;
  const overdueInvoices = invoices.filter(isOverdue).length;

  const monthOf = (d: string) => (d ? new Date(d).toLocaleString('en-US', { month: 'long' }) : '');
  const visibleInvoices = selectedMonth ? invoices.filter((b) => monthOf(b.due_date) === selectedMonth) : invoices;

  const handleDownload = async (item: BillingInvoice) => {
    setDownloadingId(item.id);
    try {
      const token = API_CONFIG.TOKEN || "";
      const res = await axios.get(getFullUrl(`/admin/organization_invoices/${item.id}?token=${token}`), {
        headers: { Authorization: getAuthHeader() },
      });
      const pdfUrl: string | undefined = res.data?.bill?.pdf_url;
      if (!pdfUrl) {
        toast.error('Invoice PDF is not available.');
        return;
      }
      const fileName = `invoice_${item.bill_number || item.id}.pdf`;
      try {
        const blob = (await axios.get(pdfUrl, { responseType: 'blob' })).data as Blob;
        const href = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = href;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(href);
      } catch {
        // Storage host may block cross-origin reads; open the file directly instead.
        window.open(pdfUrl, '_blank', 'noopener');
      }
    } catch (error) {
      console.error('Error downloading invoice:', error);
      toast.error('Failed to download invoice.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleViewInvoice = (id: number) => {
    navigate(`/loyalty/billing-invoices/${id}`);
  };

  const totalPages = Math.ceil(visibleInvoices.length / ITEMS_PER_PAGE) || 1;
  const paginatedInvoices = visibleInvoices.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPaginationItems = () => {
    if (!totalPages || totalPages <= 0) return null;
    const items = [];
    const showEllipsis = totalPages > 5;

    if (showEllipsis) {
      items.push(
        <PaginationItem key={1} className="cursor-pointer">
          <PaginationLink onClick={() => handlePageChange(1)} isActive={currentPage === 1}>
            1
          </PaginationLink>
        </PaginationItem>
      );

      if (currentPage > 4) {
        items.push(
          <PaginationItem key="ellipsis1">
            <PaginationEllipsis />
          </PaginationItem>
        );
      } else {
        for (let i = 2; i <= Math.min(3, totalPages - 1); i++) {
          items.push(
            <PaginationItem key={i} className="cursor-pointer">
              <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
                {i}
              </PaginationLink>
            </PaginationItem>
          );
        }
      }

      if (currentPage > 3 && currentPage < totalPages - 2) {
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          items.push(
            <PaginationItem key={i} className="cursor-pointer">
              <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
                {i}
              </PaginationLink>
            </PaginationItem>
          );
        }
      }

      if (currentPage < totalPages - 3) {
        items.push(
          <PaginationItem key="ellipsis2">
            <PaginationEllipsis />
          </PaginationItem>
        );
      } else {
        for (let i = Math.max(totalPages - 2, 2); i < totalPages; i++) {
          if (!items.find((item) => item.key === i.toString())) {
            items.push(
              <PaginationItem key={i} className="cursor-pointer">
                <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
                  {i}
                </PaginationLink>
              </PaginationItem>
            );
          }
        }
      }

      if (totalPages > 1) {
        items.push(
          <PaginationItem key={totalPages} className="cursor-pointer">
            <PaginationLink onClick={() => handlePageChange(totalPages)} isActive={currentPage === totalPages}>
              {totalPages}
            </PaginationLink>
          </PaginationItem>
        );
      }
    } else {
      for (let i = 1; i <= totalPages; i++) {
        items.push(
          <PaginationItem key={i} className="cursor-pointer">
            <PaginationLink onClick={() => handlePageChange(i)} isActive={currentPage === i}>
              {i}
            </PaginationLink>
          </PaginationItem>
        );
      }
    }

    return items;
  };

  const formatCurrency = (amount: number) => {
    return `₹${amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  };

  const columns = [
    // { key: 'action', label: 'Action', sortable: false },
    { key: 'due_date', label: 'Date Of Invoice', sortable: true },
    { key: 'bill_number', label: 'Invoice Number', sortable: true },
    { key: 'total_amount', label: 'Invoice Amount', sortable: true },
    { key: 'status', label: 'Invoice Status', sortable: true },
    { key: 'note', label: 'Notes', sortable: true },
    { key: 'download', label: 'Download', sortable: false },
  ];

  const renderCell = (item: BillingInvoice, columnKey: string) => {
    switch (columnKey) {
      case 'action':
        return (
          <div className="flex gap-1">
          {shouldShow("Billing Invoices", "show") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleViewInvoice(item.id)}
            title="View Invoice"
          >
            <Eye className="w-4 h-4 text-gray-700" />
          </Button>
          )}
          </div>
        );
      case 'download':
        return (
          <div className="flex justify-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDownload(item)}
            disabled={downloadingId === item.id}
            title="Download Invoice"
          >
            {downloadingId === item.id ? (
              <Loader2 className="w-4 h-4 animate-spin text-gray-700" />
            ) : (
              <Download className="w-4 h-4 text-gray-700" />
            )}
          </Button>
          </div>
        );
      case 'total_amount':
        return formatCurrency(item.total_amount);
      case 'status':
        return isOverdue(item) ? 'Overdue' : item.status || '-';
      default:
        return String(item[columnKey as keyof BillingInvoice] ?? "-");
    }
  };

  return (
    <div className="p-2 sm:p-4 lg:p-6">
      <Toaster position="top-right" richColors closeButton />

      {/* Header with Month Selector */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold text-[#1A1A1A]">BILLING PERIOD</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        {[
          {
            label: 'Total Invoice',
            value: totalInvoices,
            icon: FileText,
            bgColor: 'bg-[#F6F4EE]',
            iconBg: 'bg-[#C4B89D54]',
          },
          {
            label: 'Overdue',
            value: overdueInvoices,
            icon: AlertCircle,
            bgColor: 'bg-[#F6F4EE]',
            iconBg: 'bg-[#C4B89D54]',
          },
          {
            label: 'Paid',
            value: paidInvoices,
            icon: TrendingUp,
            bgColor: 'bg-[#F6F4EE]',
            iconBg: 'bg-[#C4B89D54]',
          },
        ].map((item, i) => {
          const IconComponent = item.icon;
          return (
            <div
              key={i}
              className={`${item.bgColor} p-6 rounded-lg shadow-[0px_1px_8px_rgba(45,45,45,0.05)] flex items-center gap-4`}
            >
              <div className={`w-14 h-14 ${item.iconBg} flex items-center justify-center rounded`}>
                <IconComponent className="w-6 h-6 text-[#C72030]" />
              </div>
              <div>
                <div className="text-2xl font-semibold text-[#1A1A1A]">
                  {item.value}
                </div>
                <div className="text-sm font-medium text-[#1A1A1A]">
                  {item.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Invoices Table */}
      <div className="">
        <EnhancedTable
          storageKey="billing-invoices-table-v2"
          data={paginatedInvoices}
          columns={columns}
          renderCell={renderCell}
          pagination={false}
          enableExport={true}
          exportFileName="billing-invoices"
          enableGlobalSearch={true}
          searchPlaceholder="Search invoices..."
          onFilterClick={() => setIsFilterModalOpen(true)}
          loading={loading}
          loadingMessage="Loading invoices..."
        />
        <div className="mt-6 flex justify-center">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => handlePageChange(currentPage - 1)}
                  className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
              {renderPaginationItems()}
              <PaginationItem>
                <PaginationNext
                  onClick={() => handlePageChange(currentPage + 1)}
                  className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      </div>

      <BillingInvoicesFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={(month) => setSelectedMonth(month)}
        selectedMonth={selectedMonth}
      />
    </div>
  );
}
