// ============================================
// DataTable Component
// ============================================
import { el, debounce } from '../../utils/dom.js';

export function createDataTable({
    columns = [],
    data = [],
    pageSize = 8,
    searchable = true,
    onRowClick,
    actions,
    emptyMessage = 'No data found',
}) {
    let currentPage = 1;
    let sortColumn = null;
    let sortDir = 'asc';
    let searchTerm = '';
    let filteredData = [...data];

    function getDisplayData() {
        let d = [...data];
        // Search
        if (searchTerm) {
            const s = searchTerm.toLowerCase();
            d = d.filter(row => columns.some(col => String(row[col.key] || '').toLowerCase().includes(s)));
        }
        // Sort
        if (sortColumn) {
            d.sort((a, b) => {
                const va = a[sortColumn] || '';
                const vb = b[sortColumn] || '';
                const cmp = String(va).localeCompare(String(vb), undefined, { numeric: true });
                return sortDir === 'asc' ? cmp : -cmp;
            });
        }
        filteredData = d;
        return d;
    }

    function render() {
        const d = getDisplayData();
        const totalPages = Math.ceil(d.length / pageSize);
        const start = (currentPage - 1) * pageSize;
        const pageData = d.slice(start, start + pageSize);

        // Toolbar
        const toolbar = el('div', { className: 'data-table-toolbar' },
            el('div', { className: 'data-table-toolbar__left' },
                searchable ? el('div', { className: 'search-box' },
                    el('span', { className: 'search-box__icon' }, '🔍'),
                    el('input', {
                        className: 'search-box__input',
                        placeholder: 'Search...',
                        value: searchTerm,
                        onInput: debounce((e) => {
                            searchTerm = e.target.value;
                            currentPage = 1;
                            update();
                        }, 250),
                    })
                ) : ''
            ),
            el('div', { className: 'data-table-toolbar__right' },
                el('span', { style: { fontSize: '0.8rem', color: 'var(--text-tertiary)' } }, `${d.length} results`)
            )
        );

        // Table head
        const thead = el('thead', {},
            el('tr', {},
                ...columns.map(col => {
                    const isSorted = sortColumn === col.key;
                    const th = el('th', {
                        className: isSorted ? 'sorted' : '',
                        onClick: () => {
                            if (sortColumn === col.key) sortDir = sortDir === 'asc' ? 'desc' : 'asc';
                            else { sortColumn = col.key; sortDir = 'asc'; }
                            update();
                        },
                    },
                        col.label,
                        el('span', { className: 'sort-icon' }, isSorted ? (sortDir === 'asc' ? ' ↑' : ' ↓') : ' ↕')
                    );
                    return th;
                }),
                actions ? el('th', {}, 'Actions') : ''
            )
        );

        // Table body
        const tbody = el('tbody', {},
            ...pageData.length > 0
                ? pageData.map((row, idx) => {
                    const tr = el('tr', {
                        style: { animationDelay: `${idx * 0.04}s` },
                        className: 'animate-fade-in-up',
                        onClick: () => onRowClick && onRowClick(row),
                    },
                        ...columns.map(col => {
                            const cellContent = col.render ? col.render(row[col.key], row) : String(row[col.key] || '');
                            const td = el('td', {});
                            if (typeof cellContent === 'string') td.innerHTML = cellContent;
                            else td.appendChild(cellContent);
                            return td;
                        }),
                        actions ? el('td', {},
                            el('div', { style: { display: 'flex', gap: '4px' } },
                                ...actions.map(a => {
                                    const b = el('button', {
                                        className: `btn btn--sm ${a.variant || 'btn--ghost'}`,
                                        title: a.label,
                                        onClick: (e) => { e.stopPropagation(); a.handler(row); },
                                    }, a.icon || a.label);
                                    return b;
                                })
                            )
                        ) : ''
                    );
                    return tr;
                })
                : [el('tr', {}, el('td', {
                    colSpan: columns.length + (actions ? 1 : 0),
                    className: 'data-table__empty',
                }, emptyMessage))]
        );

        const table = el('table', { className: 'data-table' }, thead, tbody);

        // Pagination
        const paginationEl = el('div', { className: 'pagination' },
            el('span', {}, `Showing ${d.length > 0 ? start + 1 : 0}–${Math.min(start + pageSize, d.length)} of ${d.length}`),
            el('div', { className: 'pagination__pages' },
                el('button', {
                    className: 'pagination__btn',
                    disabled: currentPage <= 1,
                    onClick: () => { currentPage--; update(); },
                }, '‹'),
                ...Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const page = i + 1;
                    return el('button', {
                        className: `pagination__btn ${page === currentPage ? 'active' : ''}`,
                        onClick: () => { currentPage = page; update(); },
                    }, String(page));
                }),
                el('button', {
                    className: 'pagination__btn',
                    disabled: currentPage >= totalPages,
                    onClick: () => { currentPage++; update(); },
                }, '›')
            )
        );

        const wrapper = el('div', { className: 'data-table-wrapper' }, toolbar, table, paginationEl);
        return wrapper;
    }

    let wrapperElement = render();

    function update() {
        const newWrapper = render();
        wrapperElement.replaceWith(newWrapper);
        wrapperElement = newWrapper;
    }

    return {
        element: wrapperElement,
        setData(newData) { data = newData; currentPage = 1; update(); },
        refresh() { update(); },
    };
}
