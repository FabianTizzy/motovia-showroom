import DataPage from "../components/DataPage";
import { api } from "../api/client";

const rp = (n) => "Rp" + new Intl.NumberFormat("id-ID").format(n);

const columns = [
  { key: "merek", label: "Merek" },
  { key: "model", label: "Model", strong: true },
  { key: "harga_satuan", label: "Harga satuan", right: true, render: (r) => rp(r.harga_satuan) },
];

const fields = [
  { name: "merek", label: "Merek", required: true, keyField: true },
  { name: "model", label: "Model", required: true, keyField: true },
  { name: "harga_satuan", label: "Harga satuan (Rp)", type: "number", min: 1, required: true },
];

export default function DataMotor() {
  return (
    <DataPage
      heading={["Data", "motor"]} singular="motor" columns={columns} fields={fields}
      rowKey={(r) => `${r.merek}|${r.model}`}
      load={api.motors} onSave={api.saveMotor} onDelete={api.deleteMotor}
    />
  );
}