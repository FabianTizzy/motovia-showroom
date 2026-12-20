import { useEffect, useState } from "react";
import DataPage from "../components/DataPage";
import { api } from "../api/client";

const columns = [
  { key: "id_karyawan", label: "ID" },
  { key: "nama_kasir", label: "Nama kasir", strong: true },
  { key: "cabang_showroom", label: "Cabang" },
];

export default function DataKasir() {
  const [cabang, setCabang] = useState([]);
  useEffect(() => { api.branches().then(setCabang); }, []);

  const fields = [
    { name: "nama_kasir", label: "Nama kasir", required: true },
    { name: "cabang_showroom", label: "Cabang", type: "select", options: cabang, required: true },
    { name: "username", label: "Username login", required: true, createOnly: true },
    { name: "password", label: "Password", type: "password", required: true, createOnly: true },
  ];

  return (
    <DataPage
      heading={["Data", "kasir"]} singular="kasir" columns={columns} fields={fields}
      rowKey={(r) => r.id_karyawan}
      load={api.cashiers} onSave={api.saveKasir} onDelete={api.deleteKasir}
    />
  );
}