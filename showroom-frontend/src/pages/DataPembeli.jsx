import DataPage from "../components/DataPage";
import { api } from "../api/client";

const columns = [
  { key: "nama_pembeli", label: "Nama", strong: true },
  { key: "email_pembeli", label: "Email" },
  { key: "alamat_pembeli", label: "Alamat" },
];

const fields = [
  { name: "nama_pembeli", label: "Nama", required: true },
  { name: "email_pembeli", label: "Email", type: "email", required: true, keyField: true },
  { name: "alamat_pembeli", label: "Alamat" },
];

export default function DataPembeli() {
  return (
    <DataPage
      heading={["Data", "pembeli"]} singular="pembeli" columns={columns} fields={fields}
      rowKey={(r) => r.email_pembeli}
      load={api.buyers} onSave={api.savePembeli} onDelete={api.deletePembeli}
    />
  );
}