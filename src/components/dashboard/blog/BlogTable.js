import { FaEdit, FaTrash } from "react-icons/fa";

export default function BlogTable({ blogs, onEdit, onDelete }) {
  return (
    <div>
      {/* HP: daftar kartu */}
      <ul className="space-y-3 md:hidden">
        {blogs.map((b, i) => (
          <li key={b.id ?? i} className="flex gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
            {b.image && <img src={b.image} alt="" className="h-16 w-20 shrink-0 rounded-lg object-cover" />}
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold leading-snug text-gray-900">{b.title}</h3>
                <div className="-mr-1 -mt-1 flex shrink-0">
                  <button onClick={() => onEdit(b)} aria-label="Edit" className="p-1.5 text-blue-500">
                    <FaEdit />
                  </button>
                  <button onClick={() => onDelete(b)} aria-label="Hapus" className="p-1.5 text-red-500">
                    <FaTrash />
                  </button>
                </div>
              </div>
              <p className="mt-0.5 text-xs text-gray-400">
                {b.category} · {new Date(b.created_at).toLocaleDateString("id-ID")}
              </p>
              {b.excerpt && <p className="mt-1 line-clamp-2 text-sm text-gray-600">{b.excerpt}</p>}
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto md:block">
      <table className="w-full text-left border border-gray-200">
        <thead className="bg-gray-100 text-sm text-gray-600">
          <tr>
            <th className="p-3">Judul</th>
            <th className="p-3">Kategori</th>
            <th className="p-3">Excerpt</th>
            <th className="p-3">Tanggal</th>
            <th className="p-3">Gambar</th>
            <th className="p-3">Aksi</th>
          </tr>
        </thead>
        <tbody className="text-sm">
          {blogs.map((b, i) => (
            <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
              <td className="p-3">{b.title}</td>
              <td className="p-3">{b.category}</td>
              <td className="p-3 max-w-[250px] truncate">{b.excerpt}</td>
              <td className="p-3">
                {new Date(b.created_at).toLocaleDateString("id-ID")}
              </td>
              <td className="p-3">
                <img
                  src={b.image}
                  alt="thumb"
                  className="w-20 h-14 object-cover rounded border"
                />
              </td>
              <td className="p-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => onEdit(b)}
                    className="text-blue-500 hover:text-blue-700"
                    title="Edit"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => onDelete(b)}
                    className="text-red-500 hover:text-red-700"
                    title="Hapus"
                  >
                    <FaTrash />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
}
