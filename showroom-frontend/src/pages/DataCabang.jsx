import DataPage from "../components/DataPage";
import { api } from "../api/client";

const columns = [
  { key: "cabang_showroom", label: "Cabang", strong: true },
  { key: "alamat_showroom", label: "Alamat" },
];

const fields = [
  { name: "cabang_showroom", label: "Nama cabang", required: true, keyField: true },
  { name: "alamat_showroom", label: "Alamat", required: true },
];

export default function DataCabang() {
  return (
    <DataPage
      heading={["Data", "cabang"]} singular="cabang" columns={columns} fields={fields}
      rowKey={(r) => r.cabang_showroom}
      load={api.cabangList} onSave={api.saveCabang} onDelete={api.deleteCabang}
    />
  );
}