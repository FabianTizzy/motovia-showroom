import DataPage from "../components/DataPage";
import { api } from "../api/client";

const columns = [
  { key: "id_supplier", label: "ID" },
  { key: "nama_supplier", label: "Nama supplier", strong: true },
  { key: "merek", label: "Merek" },
  { key: "no_telepon", label: "Telepon" },
  { key: "alamat_supplier", label: "Alamat" },
];

const fields = [
  { name: "nama_supplier", label: "Nama supplier", required: true },
  { name: "merek", label: "Merek", required: true, keyField: true },
  { name: "alamat_supplier", label: "Alamat" },
  { name: "no_telepon", label: "No. telepon" },
];

export default function DataSupplier() {
  return (
    <DataPage
      heading={["Data", "supplier"]} singular="supplier" columns={columns} fields={fields}
      rowKey={(r) => r.id_supplier}
      load={api.suppliers} onSave={api.saveSupplier} onDelete={api.deleteSupplier}
    />
  );
}