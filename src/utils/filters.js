export let filters = [];

export const sortOptions = {
  newest: { field: 'createdAt', order: 'desc' },
  oldest: { field: 'createdAt', order: 'asc' },
  popular: { field: 'views', order: 'desc' },
  'title-asc': { field: 'title', order: 'asc' },
  'title-desc': { field: 'title', order: 'desc' },
};

export function parseFilters() {
  if (filters.length === 0) return '';

  let string = '';
  filters.forEach(element => {
    string += `filters[${element.name}]`; //filters[category][author][id][$eq]=2
    element.params.forEach(param => {
      string += `[${param}]`;
    });
    string += `[${element.operation}]=${element.value}&`;
  });
  return string.substring(0, string.length - 1);
}

//name = category
//params = ["author","id"]
//operation = "$eq"

export function buildQueryUrl(baseUrl = '/', sortBy = '', searchTerm = '') {
  let queryParams = [];

  const filterString = parseFilters();
  if (filterString) {
    queryParams.push(filterString);
  }

  if (sortBy) {
    queryParams.push(`sort=${sortOptions[sortBy].field}:${sortOptions[sortBy].order}`);
  }

  if (searchTerm) {
    queryParams.push(`search=${encodeURIComponent(searchTerm)}`);
  }

  if (queryParams.length === 0) return baseUrl;

  return `${baseUrl}?${queryParams.join('&')}`;
}

export function addFilter(filter) {
  filters = [...filters, filter];
}

export function removeFilter(filterName) {
  filters = filters.filter(f => f.name !== filterName);
}

export function clearFilters() {
  filters = [];
}

export function getFilters() {
  return [...filters];
}

export function createArticleFilter(name, params, operation, value) {
  return {
    name,
    params: Array.isArray(params) ? params : [params],
    operation,
    value,
  };
}
