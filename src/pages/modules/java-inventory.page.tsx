import { Alert, Stack, Typography } from "@mui/material";
import { useState } from "react";
import useSWR from "swr";
import { useNavigate } from "react-router-dom";
import { ROUTE_PATH } from "@/router/route.path";
import { useJavaStockAdjustment } from "./use-java-stock-adjustment";
import { WrapperComponent } from "@/components/wrapper/wrapper.component";
import { DialogComponent } from "@/components/dialog";
import { NumberInput, SelectInput, TextAreaInput, TextInput } from "@/components/form";
import { DataTable, DataTableContentCard, DataTableFilterCard, DataTableToolbar, type DataTableColumn } from "@/components/data-table";
import { JAVA_OPERATIONS, javaStockLevels, type JavaStock } from "@/apis/java/java-operations.api";

const columns: DataTableColumn<JavaStock>[] = [
  { id: "code", label: "Mã SKU", renderCell: (row) => row.skuCode },
  { id: "name", label: "Tên", renderCell: (row) => row.name },
  { id: "warehouse", label: "Kho", renderCell: (row) => row.warehouseId },
  { id: "onHand", label: "Tồn thực tế", renderCell: (row) => row.onHand },
  { id: "reserved", label: "Đang giữ", renderCell: (row) => row.reserved },
  { id: "available", label: "Có thể bán", renderCell: (row) => row.available },
  { id: "status", label: "Trạng thái", renderCell: (row) => row.stockStatus },
];

const ADJUSTMENT_REASON_OPTIONS = JAVA_OPERATIONS.adjustmentReasons.map((value) => ({
  value,
  label: JAVA_OPERATIONS.reasonLabels[value],
}));

function Adjustment({ stock, onClose, onSaved }: { stock: JavaStock | null; onClose: () => void; onSaved: () => void }) {
  const form = useJavaStockAdjustment(stock, onSaved, onClose);
  const { quantity, setQuantity, reason, setReason, error, busy, save } = form;
  const canSave = quantity !== null && quantity !== 0;

  return (
    <DialogComponent
      open={Boolean(stock)}
      onClose={busy ? undefined : onClose}
      title={`Điều chỉnh tồn kho · ${stock?.skuCode ?? ""}`}
      buttonLeft={{ children: "Đóng", onClick: onClose, disabled: busy }}
      buttonRight={{ children: "Lưu điều chỉnh", onClick: () => void save(), disabled: busy || !canSave }}
    >
      <Stack gap={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <Typography>
          Tồn {stock?.onHand} · Đang giữ {stock?.reserved} · Có thể bán {stock?.available}
        </Typography>
        <NumberInput
          label="Số lượng tăng (+) / giảm (-)"
          value={quantity}
          onChange={setQuantity}
          disabled={busy}
          disableGrouping
          placeholder="VD: 5 hoặc -3"
          helperText="Nhập số dương để tăng tồn, số âm để giảm. Không phải tồn hiện tại."
        />
        <SelectInput
          label="Lý do"
          value={reason}
          onChange={(value) => setReason(String(value))}
          options={ADJUSTMENT_REASON_OPTIONS}
          disabled={busy}
        />
        <TextInput
          label="Số phiếu / mã tham chiếu"
          value={form.reference}
          onChange={form.setReference}
          disabled={busy}
          maxLength={JAVA_OPERATIONS.referenceMaxLength}
        />
        <TextAreaInput
          label="Ghi chú"
          value={form.note}
          onChange={form.setNote}
          disabled={busy}
          maxLength={JAVA_OPERATIONS.noteMaxLength}
          rows={3}
        />
      </Stack>
    </DialogComponent>
  );
}

export default function JavaInventoryPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState<JavaStock | null>(null);
  const { data: rows = [], error: loadError } = useSWR(["java-stock", search, revision], () => javaStockLevels(search));
  const error = loadError instanceof Error ? loadError.message : "";

  return (
    <WrapperComponent label="Tồn kho sản phẩm">
      <Stack gap={2}>
        {error ? <Alert severity="error">{error}</Alert> : null}
        <DataTableFilterCard>
          <DataTableToolbar
            embedded
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Tìm tên hoặc mã SKU..."
            actions={[{ key: "history", label: "Lịch sử tồn kho", onClick: () => navigate(ROUTE_PATH.INVENTORY_MOVEMENT_LIST) }]}
          />
        </DataTableFilterCard>
        <DataTableContentCard>
          <DataTable
            rows={rows}
            columns={columns}
            getRowId={(row) => row.skuId}
            onRowClick={setSelected}
            emptyTitle="Không có SKU"
            emptyDescription={error ? "Không thể tải tồn kho. Vui lòng thử lại." : "Thêm biến thể sản phẩm để bắt đầu quản lý tồn kho."}
          />
        </DataTableContentCard>
        <Adjustment
          key={selected?.skuId ?? "closed"}
          stock={selected}
          onClose={() => setSelected(null)}
          onSaved={() => setRevision((value) => value + 1)}
        />
      </Stack>
    </WrapperComponent>
  );
}
