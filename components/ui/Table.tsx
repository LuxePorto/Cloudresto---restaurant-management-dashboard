import React from 'react';

export interface Column<T> {
  header: React.ReactNode;
  accessor: keyof T | ((item: T) => React.ReactNode);
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  actions?: (item: T) => React.ReactNode;
}

function Table<T extends { id: string }>({ columns, data, actions }: TableProps<T>) {
  const colSpan = columns.length + (actions ? 1 : 0);

  return (
    <div className="md:overflow-x-auto">
      <table className="w-full border-collapse">
        <thead className="hidden md:table-header-group bg-gray-50 dark:bg-gray-700">
          <tr className="md:table-row">
            {columns.map((col, index) => (
              <th
                key={index}
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider"
              >
                {col.header}
              </th>
            ))}
            {actions && <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>}
          </tr>
        </thead>
        <tbody className="space-y-4 md:space-y-0 md:border-t md:border-light-border md:dark:border-dark-border">
          {data.length > 0 ? (
            data.map((item) => (
              <tr 
                key={item.id} 
                className="block md:table-row bg-light-card dark:bg-dark-card shadow-md rounded-lg md:shadow-none md:rounded-none overflow-hidden md:border-b md:border-light-border md:dark:border-dark-border md:hover:bg-gray-50 md:dark:hover:bg-gray-800 transition-colors duration-200"
              >
                {columns.map((col, index) => (
                  <td 
                    key={index} 
                    className="block md:table-cell px-4 py-3 md:px-6 md:py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200 border-b border-light-border dark:border-dark-border md:border-none"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-500 dark:text-gray-400 md:hidden">{typeof col.header === 'string' ? col.header : 'Data'}</span>
                      <div className="text-right md:text-left">
                        {typeof col.accessor === 'function'
                          ? col.accessor(item)
                          : (item[col.accessor] as React.ReactNode)}
                      </div>
                    </div>
                  </td>
                ))}
                {actions && (
                  <td className="block md:table-cell px-4 py-3 md:px-6 md:py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center justify-between">
                       <span className="font-medium text-gray-500 dark:text-gray-400 md:hidden">Actions</span>
                       <div className="w-full md:w-auto flex justify-end">
                        {actions(item)}
                       </div>
                    </div>
                  </td>
                )}
              </tr>
            ))
          ) : (
            <tr className="block md:table-row">
              <td
                colSpan={colSpan}
                className="block md:table-cell text-center py-10 px-6 text-gray-500"
              >
                No results found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Table;